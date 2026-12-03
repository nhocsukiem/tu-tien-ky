from pathlib import Path
import io,runpy,sys
from http.server import ThreadingHTTPServer
from PIL import Image
ThreadingHTTPServer.request_queue_size=128
from playwright.sync_api import sync_playwright
qa=runpy.run_path(str(Path(__file__).with_name("dan-dao-browser.py")))
dest=Path(__file__).resolve().parent / "results" / "local" / "art-review" / "dd230"
dest.mkdir(parents=True, exist_ok=True)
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
            page.locator("#fxok").click()
            batch=qa["SHARED"]
            batch["results"].__globals__["ART"]=dest
            batch["results"](page,"mixed")
            page.clock.install()
            for outcome,draws in [("ash",[.99,.99]),("burst",[.99,0]),("pill",[.01,.03])]:
                batch["setup"](page,effects=True)
                page.evaluate("draws=>{Math.random=()=>draws.shift()??.5}",draws)

                page.clock.pause_at(page.evaluate("new Date(Date.now()+1000).toISOString()"))
                batch["alchemy"](page,1)
                stage=page.locator(".forge")
                assert stage.get_attribute("data-ending")==outcome
                inventory=page.evaluate("[S.m,S.herb,S.alch,S.pill]")
                frames=[]
                for ms in range(0,4000,160):
                    stage.evaluate("(e,t)=>e.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=t})",ms)
                    frames.append(Image.open(io.BytesIO(stage.screenshot())).convert("RGB").resize((600,350),Image.Resampling.LANCZOS))
                frames[0].save(dest/f"{outcome}.webp",save_all=True,append_images=frames[1:],duration=160,loop=0,quality=72)
                page.locator("#fxskip").click()
                assert page.evaluate("[S.m,S.herb,S.alch,S.pill]")==inventory
                page.locator("#fxok").click()
                page.clock.resume()
        page.close()
