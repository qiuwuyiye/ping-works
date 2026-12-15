"""Optional smoke test: run against the built site on localhost (Playwright + Chrome)."""
from pathlib import Path
from playwright.sync_api import sync_playwright

origin = "http://127.0.0.1:8787"
errors = []
with sync_playwright() as engine:
    browser = engine.chromium.launch(channel="chrome")
    for width in (1280, 390, 320):
        page = browser.new_page(viewport={"width": width, "height": 900})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
        page.on("request", lambda r: errors.append(r.url) if not r.url.startswith(origin + "/") else None)

        def check_layout():
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, page.url)
            assert page.evaluate("Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)")

        page.goto(origin)
        check_layout()
        if width == 1280:
            page.screenshot(path=".preview/home.png", full_page=True)
        page.click("#info")
        assert page.is_visible("dialog")
        page.keyboard.press("Escape")
        page.click("#theme")
        assert page.is_visible("html.dark")
        page.click("#theme")
        page.click('[data-view="list"]')
        check_layout()
        page.click('[data-view="grid"]')
        page.click('a[href="/sushi/"]')
        for city in ("hangzhou", "huangzhou", "huizhou"):
            page.click(f'[data-page="{city}"]')
            assert page.is_visible(f"#{city}")
            check_layout()
        page.click(".brand")
        page.click('a[href="/paper/"]')
        for paper in ("transformer", "lora"):
            page.click(f'[data-page="{paper}"]')
            page.click(f"#{paper} [data-save]")
            check_layout()
        assert page.locator("#queue button").count() == 2
        page.locator("#queue button").first.click()
        page.click("#transformer [data-save]")
        assert page.locator("#queue button").count() == 1
        page.reload()
        assert not page.locator("#queue button").count()
        page.close()
        print(f"{width}px OK", flush=True)
    browser.close()
assert not errors, errors
for path in Path("dist").rglob("*"):
    if path.is_file():
        assert path.stat().st_size < 25_000_000
        assert not any(value in path.read_bytes() for value in
                       (b"paper-diary-v1", b"cursor-agent", b"/api/guide", b"127.0.0.1", b"/Users/"))
