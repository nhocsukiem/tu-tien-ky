from pathlib import Path
import runpy,sys
from playwright.sync_api import sync_playwright
qa=runpy.run_path(str(Path(__file__).with_name("dan-dao-browser.py")))
dest=Path("art-review/dd230")
with qa["SHARED"]["serving"]() as url,sync_playwright() as pw,pw.chromium.launch() as browser:
    for theme,width,height in [("light",375,812),("dark",1536,864)]:
        page=browser.new_page(viewport={"width":width,"height":height},color_scheme=theme)
        page.add_init_script(f"localStorage.setItem('tutien_theme','{theme}')")
        page.goto(url)
        qa["SHARED"]["start"](page)
        qa["fixture"](page)
        qa["open_dan_dao"](page)
        page.screenshot(path=dest/f"{sys.argv[1]}-{theme}.png")
        if sys.argv[1]=="after" and theme=="dark":
            page.evaluate("()=>{$('reduceFx').checked=false;applyMotionSetting()}")
            panel=page.locator("#ddPanel")
            panel.locator("#bAlchDetox").click()
            page.locator("#cfy").click()
            stage=page.locator(".cine.forge")
            for label,ms in [("feed",400),("seal",1800),("release",3650)]:
                stage.evaluate("(el,ms)=>el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=ms})",ms)
                stage.screenshot(path=dest/f"forge-{label}.png",timeout=3000)
            page.locator("#fxskip").click()
        page.close()

