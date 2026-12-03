"""Targeted visual state checks for the three real alchemy outcomes."""
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent.parent
SHARED = runpy.run_path(str(Path(__file__).with_name("batch221-browser.py")))
OUT = ROOT / "dev" / "results" / "local" / "alchemy-upgrade" / "after"
OUT.mkdir(parents=True, exist_ok=True)


def prepare(page):
    page.goto(URL)
    SHARED["start"](page)
    page.evaluate("""() => {
      stopAuto(); S.realm=0; S.life=1000; S.m=192; S.evT=1e8; S.pT=1e8;
      addHerb(10,0); $('reduceFx').checked=false; render();
    }""")


with sync_playwright() as playwright:
    with playwright.chromium.launch() as browser:
        with SHARED["serving"]() as URL:
            for outcome, values, ending in (
                ("success", [0.01, 0.01], "pill"),
                ("failure", [0.99, 0.99], "ash"),
                ("explosion", [0.99, 0.01], "burst"),
            ):
                page = browser.new_page(viewport={"width": 1280, "height": 800})
                prepare(page)
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.evaluate("""values => {
                  const original=Math.random; let i=0;
                  Math.random=()=>values[Math.min(i++,values.length-1)];
                  alchemy('qi',1); Math.random=original;
                }""", values)
                forge = page.locator(".cine.forge")
                forge.wait_for()
                assert forge.get_attribute("data-ending") == ending
                assert forge.locator(".cin-ring").count() == 2
                assert forge.locator(".cin-runes").count() == 1
                page.screenshot(path=OUT / f"outcome-{outcome}-forge.png")
                page.locator("#fxskip").click()
                assert page.locator("#fxres").is_visible()
                result = page.locator("#fxim").get_attribute("src") or ""
                assert ("jade-cauldron-explosion.gif" in result) == (outcome == "explosion")
                assert page.evaluate("S.alch") == 1
                page.wait_for_timeout(750)
                page.screenshot(path=OUT / f"outcome-{outcome}-result.png")
                page.close()
            page = browser.new_page()
            prepare(page)
            page.evaluate("""() => {
              $('reduceFx').checked=true;
              Math.random=()=>.01; alchemy('qi',1);
            }""")
            assert page.locator(".cine.forge").count() == 0
            assert page.evaluate("S.alch") == 1
            page.locator("#ddOpen").click()
            assert page.locator("#ddRoomMotion").is_hidden()
            assert page.locator(".dd-room-poster").is_visible()
            page.close()
    print("PASS success, failure, explosion, reduced motion")
