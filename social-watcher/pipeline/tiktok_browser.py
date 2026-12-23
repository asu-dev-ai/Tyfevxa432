"""UK browser profile for the TikTok uploader (browser automation).

Everything the browser reports is fixed to London, UK, so the identity is
consistent whether the proxy is on or off:

  - timezone: Europe/London (timestamp bhi London ka)
  - locale / language: en-GB
  - geolocation: London (51.5074, -0.1278)
  - region/country/city: London, UK — city/region come from the IP, so the
    UK proxy supplies those at upload time; without the proxy the VM IP
    (New York, US) would show instead.
  - platform/device: a real-looking Windows desktop Chrome, full Chromium
    (not the headless-shell build, whose UA literally says HeadlessChrome).
  - the obvious automation flags are masked (navigator.webdriver, the
    AutomationControlled blink feature).

The proxy is passed per launch (only for the upload) and never stored in
this file. Proxy credentials live in the environment / secure storage.
"""

import json
import os

# --- fixed UK identity -------------------------------------------------
UK_TIMEZONE = "Europe/London"
UK_LOCALE = "en-GB"
UK_GEOLOCATION = {"latitude": 51.5074, "longitude": -0.1278}  # London
UK_VIEWPORT = {"width": 1920, "height": 1080}
# Real desktop Chrome UA matching the installed Chromium major version.
UK_USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/159.0.0.0 Safari/537.36"
)

LAUNCH_ARGS = [
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--disable-blink-features=AutomationControlled",
]

# Mask the automation flag before any page script runs.
STEALTH_INIT_SCRIPT = """
Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
// UA says Windows, so platform must say Windows too (it reports the OS
// otherwise, which would mismatch the UA).
Object.defineProperty(navigator, 'platform', { get: () => 'Win32' });
window.chrome = window.chrome || { runtime: {} };
Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3] });
"""


def parse_proxy(proxy_url):
    """'http://user:pass@host:port' -> Playwright proxy dict (or None)."""
    if not proxy_url:
        return None
    return {"server": proxy_url}


def launch_uk_browser(playwright, proxy_url=None):
    """Launch full Chromium headless with the fixed UK profile.

    Returns (browser, context, page). The proxy, when given, applies only
    to this browser instance — close it and the proxy is off.
    """
    browser = playwright.chromium.launch(headless=True, args=LAUNCH_ARGS,
                                         proxy=parse_proxy(proxy_url))
    context = browser.new_context(
        user_agent=UK_USER_AGENT,
        locale=UK_LOCALE,
        timezone_id=UK_TIMEZONE,
        geolocation=UK_GEOLOCATION,
        permissions=["geolocation"],
        viewport=UK_VIEWPORT,
        device_scale_factor=1,
        is_mobile=False,
        has_touch=False,
        color_scheme="light",
    )
    context.add_init_script(STEALTH_INIT_SCRIPT)
    page = context.new_page()
    return browser, context, page


def fingerprint(page):
    """Read back what a site would see from this browser."""
    return page.evaluate("""() => ({
        userAgent: navigator.userAgent,
        platform: navigator.platform,
        language: navigator.language,
        languages: navigator.languages,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        timezoneOffsetMinutes: new Date().getTimezoneOffset(),
        localTime: new Date().toString(),
        webdriver: navigator.webdriver,
        hardwareConcurrency: navigator.hardwareConcurrency,
        deviceMemory: navigator.deviceMemory,
        maxTouchPoints: navigator.maxTouchPoints,
        screen: screen.width + 'x' + screen.height,
        viewport: innerWidth + 'x' + innerHeight,
        devicePixelRatio: devicePixelRatio,
        cookieEnabled: navigator.cookieEnabled
    })""")


if __name__ == "__main__":
    from playwright.sync_api import sync_playwright

    proxy = os.environ.get("UPLOAD_PROXY", "") or None
    with sync_playwright() as p:
        browser, _ctx, page = launch_uk_browser(p, proxy)
        page.goto("about:blank")
        print(json.dumps(fingerprint(page), indent=2))
        print("proxy:", "ON (" + proxy.split("@")[-1] + ")" if proxy else "OFF")
        browser.close()
