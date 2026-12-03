"""Kiểm tra tra cứu, tiêu điểm và xác nhận ở mức zoom thật của Chromium."""
import runpy
import tempfile
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

suite = runpy.run_path(str(Path(__file__).with_name("responsive-v221.py")))
qa = runpy.run_path(str(Path(__file__).with_name("dan-dao-browser.py")))
with tempfile.TemporaryDirectory() as tmp, suite["shared"]["serving"]() as url, sync_playwright() as pw:
    root = Path(tmp)
    extension = suite["zoom_extension"](root)
    with pw.chromium.launch_persistent_context(root/"profile", channel="chromium",
            args=[f"--load-extension={extension}", f"--disable-extensions-except={extension}"]) as ctx:
        page = ctx.pages[0]
        worker = (ctx.service_workers or [ctx.wait_for_event("serviceworker")])[0]
        page.goto(url)
        suite["shared"]["start"](page)
        qa["fixture"](page)
        for theme in suite["THEMES"]:
            for width,height in [(1536,864),(768,1024),(375,812)]:
                for zoom in suite["ZOOMS"]:
                    suite["set_view"](page,worker,width,height,zoom,theme)
                    page.locator("#ddOpen").click()
                    shell=page.locator(".dd-shell")
                    assert shell.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                    page.locator("#ddFormula").select_option("qi")
                    expect(page.locator("#ddGrades")).to_contain_text("Cực phẩm")
                    page.locator("#ddCraft").click()
                    expect(page.locator("#cf")).to_be_visible()
                    page.locator("#cfn").click()
                    page.locator("#ddClose").click()
                    expect(page.locator("#ddOpen")).to_be_focused()
                print(theme,width,"6 mức zoom đạt",flush=True)
