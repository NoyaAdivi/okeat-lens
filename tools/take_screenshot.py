"""
Takes fresh light mode screenshots of the Okeat Lens home page for the README.

Output (replaces the old files):
  docs/images/screenshot-en.png   English, light mode, 3840x2160
  docs/images/screenshot-he.png   Hebrew,  light mode, 3840x2160

Run from the okeat-lens folder:
  python tools/take_screenshot.py
First time only:
  pip install playwright
  python -m playwright install chromium
"""
import pathlib
from playwright.sync_api import sync_playwright

URL = "https://noyaadivi.github.io/okeat-lens/"
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "images"

# Force light mode before the page loads (the site reads this key on startup)
LIGHT = "try { localStorage.setItem('noya-kit:theme', JSON.stringify('light')); } catch (e) {}"


def shoot(browser, lang: str) -> None:
    ctx = browser.new_context(
        viewport={"width": 2000, "height": 1125},  # same layout as the old screenshot
        device_scale_factor=1.92,                  # 2000x1125 * 1.92 = 3840x2160
        color_scheme="light",
        locale="en-US" if lang == "en" else "he-IL",
    )
    ctx.add_init_script(LIGHT)
    page = ctx.new_page()
    page.goto(f"{URL}?lang={lang}", wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.evaluate("document.documentElement.setAttribute('data-theme', 'light')")
    # The "Recognition engine" settings box is a closed panel that only looks unfinished in a still image
    page.add_style_tag(content=".card.settings { display: none !important; }")
    page.wait_for_timeout(2500)  # let the entrance animations finish
    target = OUT / f"screenshot-{lang}.png"
    page.screenshot(path=str(target))
    print(f"Saved {target}")
    ctx.close()


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for lang in ("en", "he"):
            shoot(browser, lang)
        browser.close()
    print("Done. Open the two PNG files and check they look right before you commit.")


if __name__ == "__main__":
    main()
