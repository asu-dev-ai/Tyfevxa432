#!/usr/bin/env python3
"""Public views/likes/comments watcher. No browser, no login, no agent tokens.
Uses yt-dlp against public pages only. Facebook/Instagram public pages are
login-walled for yt-dlp; those targets are recorded as unavailable and retried
only every `unavailable_retry_mins`, never bypassed.
Local only: never push this (watcher-related) to GitHub.
"""
import argparse, concurrent.futures, fcntl, json, os, subprocess, sys, time
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parent
YTDLP = Path.home() / "workspace/tools/yt-dlp"

def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

def fetch_url(url, flat, limit, timeout):
    cmd = [str(YTDLP), "--no-warnings", "--skip-download",
           "--playlist-end", str(limit), "-J"]
    if flat:
        cmd.insert(2, "--flat-playlist")
    cmd.append(url)
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    if p.returncode != 0 or not p.stdout.strip():
        err = (p.stderr or "").strip().splitlines()
        raise RuntimeError(err[-1][:300] if err else f"exit {p.returncode}")
    return json.loads(p.stdout)

def entry_out(e, platform):
    vid = e.get("id")
    url = e.get("webpage_url") or e.get("url")
    if platform == "youtube" and vid:
        url = f"https://www.youtube.com/watch?v={vid}"
    return {
        "id": vid,
        "title": (e.get("title") or e.get("description") or "")[:160],
        "url": url,
        "views": e.get("view_count"),
        "likes": e.get("like_count"),
        "comments": e.get("comment_count"),
        "shares": e.get("repost_count"),
        "duration_secs": e.get("duration"),
        "timestamp": e.get("timestamp"),
    }

def fetch_target(t, cfg, prev):
    started = time.time()
    # Backoff: previously-unavailable targets retry rarely, carry old status.
    if prev and prev.get("status") == "unavailable":
        last = prev.get("last_attempt_epoch") or 0
        if time.time() - last < cfg["unavailable_retry_mins"] * 60:
            out = dict(prev); out["checked_at"] = now_iso(); out["skipped_backoff"] = True
            return out
    limit = cfg["youtube_entries_per_tab"] if t["platform"] == "youtube" else cfg["entries_per_target"]
    videos, errors = [], []
    for url in t["urls"]:
        try:
            d = fetch_url(url, t.get("flat", True), limit, cfg["timeout_secs"])
            for e in (d.get("entries") or []):
                if e:
                    videos.append(entry_out(e, t["platform"]))
        except Exception as ex:  # timeout, login wall, unsupported URL, etc.
            errors.append(f"{url}: {ex}"[:320])
    # Dedupe by id, keep first (newest tab first for YouTube shorts+videos).
    seen, uniq = set(), []
    for v in videos:
        if v["id"] and v["id"] not in seen:
            seen.add(v["id"]); uniq.append(v)
    totals = {k: sum(v[k] for v in uniq if isinstance(v.get(k), (int, float)))
              for k in ("views", "likes", "comments")}
    return {
        "id": t["id"], "platform": t["platform"], "name": t["name"], "handle": t["handle"],
        "status": "ok" if uniq else "unavailable",
        "checked_at": now_iso(), "last_attempt_epoch": int(time.time()),
        "elapsed_secs": round(time.time() - started, 1),
        "videos": uniq, "totals_recent": totals,
        "errors": errors,
    }

def add_deltas(results, prev_by_id):
    for r in results:
        prev = prev_by_id.get(r["id"]) or {}
        prev_vids = {v["id"]: v for v in prev.get("videos", [])}
        for v in r.get("videos", []):
            p = prev_vids.get(v["id"]) or {}
            v["delta_views"] = (v["views"] - p["views"]) if isinstance(v.get("views"), int) and isinstance(p.get("views"), int) else None
            v["delta_likes"] = (v["likes"] - p["likes"]) if isinstance(v.get("likes"), int) and isinstance(p.get("likes"), int) else None
            v["delta_comments"] = (v["comments"] - p["comments"]) if isinstance(v.get("comments"), int) and isinstance(p.get("comments"), int) else None
        pt = prev.get("totals_recent") or {}
        r["delta_totals_recent"] = {
            k: (r["totals_recent"][k] - pt[k]) if k in pt else None
            for k in ("views", "likes", "comments")}

def write_md(path, snap):
    lines = [f"# Public stats — {snap['checked_at']} (UTC)", "",
             "Public data only (no browser/login). Country/qualified views are Studio-only, not here.", ""]
    for r in snap["targets"]:
        lines.append(f"## {r['name']} {r['handle']} — {r['status']}")
        if r["status"] != "ok":
            lines.append(f"Unavailable publicly: {'; '.join(r.get('errors') or ['no public data'])[:300]}")
            lines.append("")
            continue
        t, d = r["totals_recent"], r.get("delta_totals_recent") or {}
        lines.append(f"Recent {len(r['videos'])} videos: views {t['views']} (Δ{d.get('views')}), "
                     f"likes {t['likes']} (Δ{d.get('likes')}), comments {t['comments']} (Δ{d.get('comments')})")
        for v in r["videos"]:
            lines.append(f"- {v['views']} views / {v['likes']} likes / {v['comments']} comments "
                         f"(Δviews {v.get('delta_views')}) — {v['title'][:90]}")
        lines.append("")
    path.write_text("\n".join(lines))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--output-dir", default=str(BASE))
    ap.add_argument("--config", default=str(BASE / "config.json"))
    args = ap.parse_args()
    out = Path(args.output_dir); out.mkdir(parents=True, exist_ok=True)
    cfg = json.loads(Path(args.config).read_text())

    lock = open(out / ".lock", "w")
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        print("already running, skipping"); return 0

    prev_by_id = {}
    latest = out / "latest.json"
    if latest.exists():
        try:
            prev_by_id = {r["id"]: r for r in json.loads(latest.read_text()).get("targets", [])}
        except Exception:
            prev_by_id = {}

    started = time.time()
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        results = list(ex.map(lambda t: fetch_target(t, cfg, prev_by_id.get(t["id"])), cfg["targets"]))
    add_deltas(results, prev_by_id)
    snap = {"checked_at": now_iso(), "elapsed_secs": round(time.time() - started, 1),
            "source": "yt-dlp public pages, no browser/login", "targets": results}

    tmp = out / "latest.json.tmp"
    tmp.write_text(json.dumps(snap, indent=1, ensure_ascii=False)); tmp.replace(latest)
    write_md(out / "latest.md", snap)

    # Compact history: one summary line per run, trimmed to last 2000 (~2.7 days at 2-min).
    hist = out / "history.jsonl"
    summary = {"checked_at": snap["checked_at"], "targets": {
        r["id"]: {"status": r["status"], **r.get("totals_recent", {}),
                  "top_video_id": (r["videos"][0]["id"] if r.get("videos") else None),
                  "top_views": (r["videos"][0]["views"] if r.get("videos") else None)}
        for r in results}}
    with open(hist, "a") as f:
        f.write(json.dumps(summary, ensure_ascii=False) + "\n")
    lines = hist.read_text().splitlines()
    if len(lines) > 2000:
        hist.write_text("\n".join(lines[-2000:]) + "\n")

    for r in results:
        print(f"{r['id']}: {r['status']} videos={len(r.get('videos', []))} "
              f"totals={r.get('totals_recent')} delta={r.get('delta_totals_recent')}")
    print(f"done in {snap['elapsed_secs']}s -> {latest}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
