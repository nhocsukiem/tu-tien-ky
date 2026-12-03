"""Capture isolated Alchemy UI and animation evidence without touching player saves."""
import base64
import runpy
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "dev" / "results" / "local" / "alchemy-upgrade"
SHARED = runpy.run_path(str(Path(__file__).with_name("batch221-browser.py")))


def poster(browser):
    source = ROOT / "img/cinema/jade-cauldron-awakening.gif"
    page = browser.new_page()
    data = "data:image/gif;base64," + base64.b64encode(source.read_bytes()).decode()
    encoded = page.evaluate("""async source => {
      const image = new Image();
      image.src = source;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', .82).split(',')[1];
    }""", data)
    target = ROOT / "img/cinema/jade-cauldron-poster.webp"
    target.write_bytes(base64.b64decode(encoded))
    print(f"poster {target.stat().st_size} bytes")
    page.close()


def capture(browser, url, label):
    dest = OUT / label
    dest.mkdir(parents=True, exist_ok=True)
    for theme, width, height in (("dark", 1440, 900), ("light", 390, 844)):
        context = browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme)
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        SHARED["start"](page)
        page.locator("#ddOpen").click()
        page.locator("#ddFormula").select_option("detox")
        page.locator("#ddPanel").screenshot(path=dest / f"panel-{theme}-{width}.png")
        page.locator("#ddClose").click()
        page.evaluate("""fire2 => {
          stopAuto(); S.realm=0; S.life=1000; S.m=192; S.evT=1e8; S.pT=1e8;
          addHerb(3,0); if(fire2)S.alch=18;
          $('reduceFx').checked=false; render();
          Math.random=()=>.01; alchemy('qi',1);
        }""", label == "fire2")
        page.locator(".cine.forge").wait_for()
        for name, delay in (("feed", 650), ("seal", 1000), ("release", 1200)):
            page.wait_for_timeout(delay)
            if page.locator(".cine.forge").count():
                page.screenshot(path=dest / f"forge-{theme}-{width}-{name}.png")
        assert not errors, errors
        context.close()
    print(f"captured {label}")


def isolate(browser, url):
    page = browser.new_page(viewport={"width": 1200, "height": 800})
    page.goto(url)
    SHARED["start"](page)
    page.evaluate("""() => {
      stopAuto(); S.realm=0; S.life=1000; S.m=192; S.evT=1e8; S.pT=1e8;
      addHerb(3,0); $('reduceFx').checked=false; render();
      Math.random=()=>.01; alchemy('qi',1);
    }""")
    page.wait_for_timeout(1900)
    for label, allowed in (("body", ".cin-furnace"), ("lid", ".cin-lid"), ("background", ".no-layer")):
        page.locator(".cin-camera").evaluate("""(el,allowed) => {
          for(const child of el.children)
            child.style.display=child.matches(allowed)?'':'none';
        }""", allowed)
        target = OUT / f"isolated-{label}.png"
        page.screenshot(path=target)
        print(f"captured {target}")
    page.close()


with sync_playwright() as playwright:
    with playwright.chromium.launch() as browser:
        if sys.argv[1] == "poster":
            poster(browser)
        else:
            with SHARED["serving"]() as url:
                if sys.argv[1] == "isolate":
                    isolate(browser, url)
                else:
                    capture(browser, url, sys.argv[1])
