"""Check the current Đan Đạo panel in 20 theme, viewport, and recipe states."""
import runpy
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

shared = runpy.run_path(str(Path(__file__).with_name("batch221-browser.py")))


def check(page, theme, width, height, recipe):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(f"HTTP {response.status}: {response.url}") if response.status >= 400 else None)
    page.set_viewport_size({"width": width, "height": height})
    page.emulate_media(color_scheme=theme)
    page.reload()
    shared["start"](page)
    page.locator("#ddOpen").click()
    panel = page.get_by_role("dialog", name="Đan Đạo")
    expect(panel).to_be_visible()
    panel.locator("#ddFormula").select_option(recipe)
    expect(panel.locator("#ddForecast")).not_to_be_empty()
    expect(panel.locator("#ddEligibility")).not_to_be_empty()
    expect(panel.locator("#ddRequirements li")).not_to_have_count(0)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
    assert page.evaluate("""()=>{
      const shell=document.querySelector('.dd-shell').getBoundingClientRect();
      return shell.left>=-1 && shell.right<=innerWidth+1 && shell.top>=-1 && shell.bottom<=innerHeight+1;
    }""")
    assert not errors, errors


def main():
    passed = 0
    with shared["serving"]() as url, sync_playwright() as playwright:
        with playwright.chromium.launch() as browser:
            print("Chromium " + browser.version)
            for theme in ("dark", "light"):
                for width, height in ((1536, 864), (375, 812)):
                    for recipe in ("qi", "heal", "bd", "detox", "essence"):
                        with browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme) as context:
                            page = context.new_page()
                            page.goto(url)
                            check(page, theme, width, height, recipe)
                            passed += 1
    print(f"PASS {passed}/20 Đan Đạo UI states")


if __name__ == "__main__":
    main()
