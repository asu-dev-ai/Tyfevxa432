#!/usr/bin/env python3
"""Generic social-profile video probe: maintain a real RSS 2.0 feed per source.

One probe per source type, one feed file per source (feeds/<source>.xml),
all read by the single Social Watcher loop. The watcher passes
--platform / --source-name / --profile-url / --feed for each feed-backed
channel; the probe refreshes that source's feed, and the watcher reads the
latest item from it.

Why a browser probe for Facebook/Instagram: yt-dlp cannot LIST a Facebook
profile's videos (profile, /videos and /reels/ all return "Unsupported URL")
and cannot list an Instagram profile either ("Unable to extract data").
A plain HTTP fetch returns Facebook's generic error page (the VM's
datacenter egress IP is blocked for logged-out requests). The profile/Reels
tab DOES render its video grid in a plain headless browser without login.
Downloading a KNOWN individual video URL with yt-dlp works for all three
platforms, so the probe only needs the browser for DISCOVERY, and yt-dlp
for per-item metadata (title / publish time).

TikTok is different: yt-dlp CAN list a TikTok profile's videos
(tiktok.com/@user works as a flat playlist), so a TikTok source needs no
feed at all — it uses the watcher's existing generic yt-dlp probe branch.
The tiktok entry below exists only so the probe still works if a TikTok
source ever needs the browser path (e.g. if yt-dlp listing breaks).

Network plumbing (NOT stealth): the VM's egress is a MITM proxy (Hatch
Sandbox Egress CA). Headless Chromium cannot talk to it directly, so this
script runs a tiny local CONNECT forwarder (localhost, no auth) that re-issues
the CONNECT to the egress proxy exactly like curl does, and launches Chromium
with --ignore-certificate-errors so it accepts the proxy's MITM certificate.
No webdriver masking, no user-agent spoofing — plain headless Chromium with
its default fingerprint.

Usage:
    social_feed_probe.py --feed feeds/<source>.xml --platform facebook \
        --source-name "Example Channel" --profile-url <reels-tab-url>
    social_feed_probe.py --feed <feed> --read-feed   # watcher read mode
Exit 0 on success (feed written atomically). Exit 1 on failure; the existing
feed file is left untouched so the watcher can keep using the cached copy.
Only the newest few NEW video IDs get a yt-dlp metadata fetch per run (title /
publish time); older items keep their stored values.
"""
import argparse
import base64
import os
import re
import socket
import subprocess
import sys
import threading
import time
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import format_datetime
from urllib.parse import urlparse

PLATFORMS = {
    "facebook": {
        "label": "Facebook Reels",
        "selector": "a[href*='/reel/']",
        "id_re": re.compile(r"/reel/(\d+)"),
        "default_profile": "https://www.facebook.com/example.channel/reels/",
    },
    "instagram": {
        "label": "Instagram Reels",
        "selector": "a[href*='/reel/'], a[href*='/p/']",
        "id_re": re.compile(r"/(?:reel|p)/([A-Za-z0-9_-]+)"),
        "default_profile": None,   # --profile-url required (e.g. instagram.com/<user>/)
    },
    "tiktok": {
        # Only a fallback: yt-dlp lists TikTok profiles directly, so a TikTok
        # source normally needs no feed. Kept for the day yt-dlp listing breaks.
        "label": "TikTok Videos",
        "selector": "a[href*='/video/']",
        "id_re": re.compile(r"/video/(\d+)"),
        "default_profile": None,   # --profile-url required (e.g. tiktok.com/@user)
    },
}
MAX_META_FETCHES = 3          # newest new videos enriched per run
META_TIMEOUT = 20             # seconds per yt-dlp metadata call


# ---------------------------------------------------------------- CONNECT forwarder
class ConnectForwarder:
    """Localhost CONNECT proxy. Chromium -> 127.0.0.1:PORT -> egress proxy.

    The egress proxy requires its (rotating, per-process) credentials, which
    are read from this process's environment — the watcher hook runs as a
    fresh process every poll, so the credentials are always current.
    """

    def __init__(self):
        proxy_url = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy") or ""
        pu = urlparse(proxy_url)
        self.upstream = (pu.hostname, pu.port or 3128) if pu.hostname else None
        self.auth = ""
        if pu.username:
            self.auth = "Proxy-Authorization: Basic " + base64.b64encode(
                f"{pu.username}:{pu.password or ''}".encode()).decode() + "\r\n"
        self.port = None
        self._srv = None
        self._stop = threading.Event()

    def start(self):
        if not self.upstream:
            return None  # no egress proxy configured: direct connection
        self._srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self._srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        self._srv.bind(("127.0.0.1", 0))
        self._srv.listen(64)
        self.port = self._srv.getsockname()[1]
        threading.Thread(target=self._serve, daemon=True).start()
        return self.port

    def _serve(self):
        while not self._stop.is_set():
            try:
                self._srv.settimeout(1.0)
                conn, _ = self._srv.accept()
            except socket.timeout:
                continue
            except OSError:
                break
            threading.Thread(target=self._handle, args=(conn,), daemon=True).start()

    def _handle(self, client):
        try:
            req = b""
            client.settimeout(15)
            while b"\r\n\r\n" not in req and len(req) < 8192:
                chunk = client.recv(4096)
                if not chunk:
                    client.close()
                    return
                req += chunk
            first = req.split(b"\r\n")[0].decode("utf-8", "replace").split(" ")
            if len(first) < 2 or first[0] != "CONNECT":
                client.sendall(b"HTTP/1.1 400 Bad Request\r\n\r\n")
                client.close()
                return
            target = first[1]
            up = socket.create_connection(self.upstream, timeout=15)
            up.sendall(
                f"CONNECT {target} HTTP/1.1\r\nHost: {target}\r\n"
                f"{self.auth}Proxy-Connection: Keep-Alive\r\n\r\n".encode())
            resp = b""
            up.settimeout(15)
            while b"\r\n\r\n" not in resp and len(resp) < 4096:
                chunk = up.recv(4096)
                if not chunk:
                    break
                resp += chunk
            if b"200" not in resp.split(b"\r\n")[0]:
                client.sendall(b"HTTP/1.1 502 Bad Gateway\r\n\r\n")
                client.close()
                up.close()
                return
            client.sendall(b"HTTP/1.1 200 Connection Established\r\n\r\n")
            client.settimeout(None)
            up.settimeout(None)
            t1 = threading.Thread(target=self._splice, args=(client, up), daemon=True)
            t2 = threading.Thread(target=self._splice, args=(up, client), daemon=True)
            t1.start()
            t2.start()
            t1.join()
            t2.join()
        except Exception:
            pass
        finally:
            try:
                client.close()
            except Exception:
                pass

    @staticmethod
    def _splice(a, b):
        try:
            while True:
                data = a.recv(65536)
                if not data:
                    break
                b.sendall(data)
        except Exception:
            pass
        finally:
            try:
                b.shutdown(socket.SHUT_WR)
            except Exception:
                pass

    def stop(self):
        self._stop.set()
        if self._srv:
            try:
                self._srv.close()
            except Exception:
                pass


# ---------------------------------------------------------------- feed helpers
def read_feed(path, id_re):
    """Return list of dicts (newest first) from an existing feed file."""
    items = []
    if not path or not os.path.exists(path):
        return items
    try:
        root = ET.parse(path).getroot()
        for it in root.iter("item"):
            link = (it.findtext("link") or "").strip()
            m = id_re.search(link)
            if not m:
                continue
            items.append({
                "id": m.group(1),
                "link": link,
                "title": (it.findtext("title") or "").strip(),
                "pubDate": (it.findtext("pubDate") or "").strip(),
                "description": (it.findtext("description") or "").strip(),
                "duration": (it.findtext("duration") or "").strip(),
            })
    except Exception:
        return []
    return items


def fetch_meta(video_url):
    """yt-dlp metadata for ONE known video URL. Returns dict or None."""
    ytdlp = os.path.expanduser("~/workspace/tools/yt-dlp")
    try:
        out = subprocess.run(
            [ytdlp, "--no-warnings", "--socket-timeout", "15",
             "--print", "%(title)s\t%(timestamp)s\t%(duration)s",
             video_url],
            capture_output=True, text=True, timeout=META_TIMEOUT)
        line = (out.stdout or "").strip().splitlines()
        if not line:
            return None
        parts = line[0].split("\t")
        if len(parts) < 3:
            return None
        title, ts, dur = parts[0].strip(), parts[1].strip(), parts[2].strip()
        pub = ""
        if ts.isdigit():
            pub = format_datetime(datetime.fromtimestamp(int(ts), tz=timezone.utc))
        if dur == "NA":
            dur = ""  # e.g. Instagram reels report no duration
        return {"title": title, "pubDate": pub, "duration": dur}
    except Exception:
        return None


def write_feed(path, profile_url, items, source_name, label):
    rss = ET.Element("rss", {"version": "2.0"})
    ch = ET.SubElement(rss, "channel")
    ET.SubElement(ch, "title").text = f"{source_name} — {label}"
    ET.SubElement(ch, "link").text = profile_url
    ET.SubElement(ch, "description").text = (
        f"Latest videos from {source_name} ({label}), auto-probed for the "
        "Social Watcher.")
    ET.SubElement(ch, "language").text = "en"
    ET.SubElement(ch, "lastBuildDate").text = format_datetime(
        datetime.now(timezone.utc))
    ET.SubElement(ch, "generator").text = "social_feed_probe.py"
    for it in items:
        el = ET.SubElement(ch, "item")
        fallback = f"{source_name} video {it['id']}" if source_name else f"video {it['id']}"
        ET.SubElement(el, "title").text = it.get("title") or fallback
        ET.SubElement(el, "link").text = it["link"]
        guid = ET.SubElement(el, "guid", {"isPermaLink": "true"})
        guid.text = it["link"]
        if it.get("pubDate"):
            ET.SubElement(el, "pubDate").text = it["pubDate"]
        if it.get("description"):
            ET.SubElement(el, "description").text = it["description"]
        if it.get("duration"):
            ET.SubElement(el, "duration").text = it["duration"]
    tmp = path + ".tmp"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    ET.ElementTree(rss).write(tmp, encoding="utf-8", xml_declaration=True)
    os.replace(tmp, path)


# ---------------------------------------------------------------- browser probe
def probe_video_ids(profile_url, fwd_port, cfg):
    """Open the profile/Reels tab in plain headless Chromium; return ordered
    (video_id, href) pairs, newest first as rendered on the page."""
    from playwright.sync_api import sync_playwright

    selector = cfg["selector"]
    proxy = {"server": f"http://127.0.0.1:{fwd_port}"} if fwd_port else None
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True, proxy=proxy, args=["--ignore-certificate-errors"])
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        try:
            page.goto(profile_url, wait_until="domcontentloaded", timeout=60000)
            # wait until at least one video link renders (or time out)
            try:
                page.wait_for_selector(selector, timeout=25000)
            except Exception:
                pass
            page.mouse.wheel(0, 1500)
            page.wait_for_timeout(4000)
            links = page.eval_on_selector_all(
                selector,
                "els => [...new Set(els.map(e => e.href))]")
            out = []
            seen = set()
            for href in links:
                m = cfg["id_re"].search(href or "")
                if m and m.group(1) not in seen:
                    seen.add(m.group(1))
                    out.append((m.group(1), href))
            return out
        finally:
            browser.close()


def read_feed_cmd(path, id_re):
    """Print latest item + all IDs for the watcher. Line 1: link, title,
    pubDate (ISO 8601), duration — fields separated by \x1f. Line 2: all
    item IDs space-separated. Exit 1 if the feed is missing/empty."""
    items = read_feed(path, id_re)
    if not items:
        print("social_feed_probe: feed missing or empty", file=sys.stderr)
        return 1
    from email.utils import parsedate_to_datetime
    first = items[0]
    pub_iso = ""
    if first.get("pubDate"):
        try:
            pub_iso = parsedate_to_datetime(first["pubDate"]).astimezone(
                timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        except Exception:
            pub_iso = ""
    sep = "\x1f"
    print(sep.join([first.get("link", ""), first.get("title", ""),
                    pub_iso, first.get("duration", "")]))
    print(" ".join(it["id"] for it in items))
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--feed", required=True)
    ap.add_argument("--platform", choices=list(PLATFORMS), default="facebook")
    ap.add_argument("--source-name", default="",
                    help="human name for the source (feed title)")
    ap.add_argument("--profile-url", default=None)
    ap.add_argument("--max-items", type=int, default=10)
    ap.add_argument("--read-feed", action="store_true",
                    help="only read the feed (no browser probe): print latest "
                         "item fields + all IDs, for the watcher")
    args = ap.parse_args()
    cfg = PLATFORMS[args.platform]

    if args.read_feed:
        return read_feed_cmd(os.path.expanduser(args.feed), cfg["id_re"])

    profile_url = args.profile_url or cfg["default_profile"]
    if not profile_url:
        print(f"social_feed_probe: --profile-url is required for platform "
              f"{args.platform}", file=sys.stderr)
        return 1
    source_name = args.source_name or ""

    feed_path = os.path.expanduser(args.feed)
    old_items = read_feed(feed_path, cfg["id_re"])
    old_by_id = {it["id"]: it for it in old_items}

    fwd = ConnectForwarder()
    port = fwd.start()
    try:
        found = probe_video_ids(profile_url, port, cfg)
    finally:
        fwd.stop()
    if not found:
        print("social_feed_probe: no video links found on the profile tab "
              "(login wall or page did not load)", file=sys.stderr)
        return 1

    merged = []
    meta_budget = MAX_META_FETCHES
    for rid, href in found[: args.max_items]:
        link = (href or "").split("?")[0] or f"{profile_url.rstrip('/')}/{rid}"
        old = old_by_id.get(rid)
        if old and old.get("pubDate"):
            merged.append(old)  # already enriched
            continue
        # new video, or known video still carrying a fallback title: enrich it
        item = dict(old) if old else {"id": rid, "link": link, "title": "",
                                      "pubDate": "", "description": "", "duration": ""}
        item["link"] = link
        if meta_budget > 0:
            meta_budget -= 1
            meta = fetch_meta(link)
            if meta:
                item.update({k: v for k, v in meta.items() if v})
                item["description"] = item.get("title", "")
        if not item["title"]:
            item["title"] = (f"{source_name} video {rid}" if source_name
                             else f"video {rid}")
        merged.append(item)
    # keep older known items that fell off the tab, up to max-items
    seen = {it["id"] for it in merged}
    for it in old_items:
        if len(merged) >= args.max_items:
            break
        if it["id"] not in seen:
            merged.append(it)
            seen.add(it["id"])

    # The watcher is a latest-only pipeline: it acts on the FIRST feed item
    # only and marks the rest handled. The tab's grid order is NOT reliably
    # chronological (Instagram puts PINNED reels first regardless of date), so
    # sort by known publish date, newest first; undated items keep grid order
    # after the dated ones (they get enriched over the next few runs).
    from email.utils import parsedate_to_datetime

    def _sort_key(it):
        try:
            return (0, -parsedate_to_datetime(it["pubDate"]).timestamp())
        except Exception:
            return (1, 0)

    merged.sort(key=_sort_key)

    write_feed(feed_path, profile_url, merged, source_name, cfg["label"])
    print(f"social_feed_probe: {len(merged)} items -> {feed_path} "
          f"(latest: {merged[0]['id'] if merged else 'none'})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
