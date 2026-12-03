"""Targeted v2.2.1 browser checks. Run with Python, Playwright and installed Chromium."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "dev" / "results" / "local" / "art-review" / "v221-batch"


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


@contextmanager
def serving():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=ROOT)) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def start(page):
    page.locator("#nameIn").fill("Lâm Thanh")
    page.locator("#rAuto").click()
    expect(page.locator("#rGo")).to_be_enabled()
    page.locator("#rGo").click()
    expect(page.locator("#roll")).to_be_hidden()
    assert page.evaluate("!S.rolling && S.rolled && S.name==='Lâm Thanh'")


def setup(page, effects=False):
    page.evaluate("""effects=>{
      stopAuto(); Object.assign(S,{paused:true,realm:0,life:1000,m:192,evT:1e8,pT:1e8,
        herb:30,hqs:0,stone:2,alch:0,pill:0});
      delete S.pillGrades;
      delete S.garden; LinhDuoc.restore(S);
      $('reduceFx').checked=!effects;
      applyMotionSetting();
      Math.random=()=>.78;
      render();
    }""", effects)


def explore(page, count):
    page.locator("#expeditionCount").select_option(str(count))
    page.locator("#bExp").click()


def alchemy(page, count):
    page.locator("#alchemyBatch").select_option(str(count))
    page.locator("#bAlch").click()
    page.locator("#cfy").click()


def phase(page, expected):
    expect(page.locator("#batchDialog")).to_have_attribute("data-phase", expected)


def report_screenshot(page, filename, controls):
    for selector in controls:
        bounds = page.locator(selector).bounding_box()
        assert bounds and bounds["x"] >= 0 and bounds["y"] >= 0, (filename, selector, bounds)
        assert bounds["x"] + bounds["width"] <= page.viewport_size["width"] + 1
        assert bounds["y"] + bounds["height"] <= page.viewport_size["height"] + 1
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    page.screenshot(path=ART / f"{filename}.png", animations="disabled")


def counts(page, width):
    assert page.evaluate("Math.abs($('expeditionCount').offsetHeight-$('alchemyBatch').offsetHeight)<=1")
    if width <= 859:
        assert page.evaluate("$('expeditionCount').offsetHeight>=44")
    for count in (1, 5, 10):
        setup(page)
        explore(page, count)
        assert page.evaluate("S.m") == 192 + count * 3
        if count > 1:
            phase(page, "finished")
            expect(page.locator("#batchLog li")).to_have_count(count)
            if count == 10:
                assert page.evaluate("""()=>{
                    const log=$('batchLog');
                    return log.scrollTop>0 && Math.abs(log.scrollHeight-log.clientHeight-log.scrollTop)<2;
                }""")
            page.locator("#batchEnd").click()
        else:
            expect(page.locator("#batchDialog")).to_be_hidden()

        setup(page)
        page.evaluate("Math.random=()=>.05")
        alchemy(page, count)
        assert page.evaluate("[S.m,S.herb,S.alch,S.pill]") == [192 + count * 2, 30 - count * 3, count, count * 2]
        if count > 1:
            phase(page, "finished")
            expect(page.locator("#batchLog li").last).to_contain_text("Thượng phẩm")
            page.locator("#batchEnd").click()
        else:
            expect(page.locator("#activityToast")).to_contain_text("1/1 lần thành công")


def encounter(page, label):
    setup(page, effects=True)
    page.evaluate("""()=>{
      S.realm=1;
      S.evT=10;
      const draws=[.78,.17,.8,.78,.17,.8,.78,.17,.8,0];
      Math.random=()=>draws.shift()??0;
      render();
    }""")
    explore(page, 10)
    expect(page.locator("#batchDialog")).to_be_visible()
    phase(page, "running")
    if label == "dark-375":
        page.wait_for_function("activeBatch.done>=1")
        report_screenshot(page, f"{label}-running", ("#batchMeter", "#batchEnd"))
    expect(page.locator("#evBatch")).to_contain_text("4/10 lượt")
    expect(page.locator("#batchDialog")).to_be_hidden()
    assert page.evaluate("""()=>{
      beginBatch('qi',5);
      return activeBatch.kind==='explore' && activeBatch.phase==='encounter' && activeBatch.done===4 && auto===null;
    }""")
    button = page.locator("#evO button:enabled").first
    report_screenshot(page, f"{label}-encounter", ("#evBatch", "#evO button:enabled >> nth=0"))
    title = page.locator("#evT").inner_text()
    page.evaluate("Math.random=()=>.2")
    button.click()
    phase(page, "paused")
    expect(page.locator("#batchLog li").last).to_contain_text(title)
    expect(page.locator("#batchLog .batch-encounter-result")).to_contain_text("tu vi")
    expect(page.locator("#batchNext")).to_have_text("Tiếp tục 6 lượt")
    expect(page.locator("#batchNext")).to_be_focused()
    report_screenshot(page, f"{label}-paused", ("#batchNext", "#batchEnd"))
    page.evaluate("Math.random=()=>.78; S.evT=1e8")
    page.locator("#batchNext").click()
    phase(page, "finished")
    expect(page.locator("#batchLog li")).to_have_count(10)
    assert page.evaluate("auto===null && activeBatch.done===10")
    page.locator("#batchEnd").click()
    assert page.evaluate("S.paused && auto===null")


def results(page, label):
    setup(page)
    page.evaluate("""()=>{
      const draws=[.05,.05,.99,.9,.05,.01,.05,.5,.99,.9,.05,.1,.05,.07,.99,.9,.05,.5,.05,.1];
      Math.random=()=>draws.shift()??.78;
    }""")
    alchemy(page, 10)
    phase(page, "finished")
    expect(page.locator("#batchWin")).to_have_text("7 lần · 70%")
    expect(page.locator("#batchLoss")).to_have_text("3 lần · 30%")
    expect(page.locator("#batchTotals")).to_contain_text("30 gốc")
    expect(page.locator("#batchTotals")).to_contain_text("20 tháng")
    assert page.evaluate("[S.m,S.herb,S.alch,S.pill]") == [212, 0, 10, 11]
    report_screenshot(page, f"{label}-alchemy", ("#batchOutcomes", "#batchEnd"))
    page.locator("#batchEnd").click()


def stops(page):
    setup(page)
    page.evaluate("S.paused=false; startAuto(); Math.random=()=>.57")
    explore(page, 5)
    phase(page, "paused")
    assert page.evaluate("activeBatch.done===1 && auto===null")
    page.keyboard.press("Escape")
    phase(page, "finished")
    expect(page.locator("#batchStatus")).to_contain_text("kết thúc sớm")
    page.keyboard.press("Escape")
    expect(page.locator("#batchDialog")).to_be_hidden()
    assert page.evaluate("S.paused && auto===null && load().paused")

    setup(page)
    page.evaluate("S.herb=12; Math.random=()=>.05")
    page.locator("#alchemyBatch").select_option("10")
    page.locator("#bAlch").click()
    expect(page.locator("#cft")).to_contain_text("Số lần: 4")
    page.locator("#cfy").click()
    phase(page, "finished")
    expect(page.locator("#batchProgress")).to_contain_text("4/4 lần")
    page.locator("#batchEnd").click()

    setup(page, effects=True)
    page.evaluate("Math.random=()=>.05")
    alchemy(page, 5)
    page.wait_for_function("activeBatch.done===1")
    page.evaluate("S.herb=2")
    phase(page, "finished")
    expect(page.locator("#batchStatus")).to_contain_text("Không đủ linh thảo")
    assert page.evaluate("[S.alch,S.herb]") == [1, 2]
    page.locator("#batchEnd").click()

    setup(page)
    page.evaluate("""()=>{
      $('cfy').addEventListener('click',()=>{
        const rolls=[.99,.1];
        Math.random=()=>rolls.shift()??.8;
      },{capture:true,once:true});
    }""")
    alchemy(page, 5)
    expect(page.locator("#batchStatus")).to_contain_text("Nổ lò")
    assert page.evaluate("[S.alch,S.hurt,S.herb]") == [1, 1, 27]
    page.locator("#batchEnd").click()

    setup(page)
    page.evaluate("S.m=S.life*12-4; Math.random=()=>.05")
    alchemy(page, 5)
    expect(page.locator("#batchStatus")).to_contain_text("Không đủ thọ nguyên")
    assert page.evaluate("!S.dead && S.alch===1 && S.herb===27")
    page.locator("#batchEnd").click()


def reload_batch(page):
    setup(page, effects=True)
    explore(page, 10)
    page.wait_for_function("activeBatch.done>=1")
    page.reload()
    expect(page.locator("#continueGame")).to_be_visible()
    page.locator("#continueGame").click()
    assert page.evaluate("!activeBatch && S.m===load().m && S.m>=195 && S.m<222 && auto===null")
    setup(page)
    explore(page, 5)
    phase(page, "finished")
    expect(page.locator("#batchLog li")).to_have_count(5)
    page.locator("#batchEnd").click()


def death(page):
    setup(page)
    page.evaluate("S.m=S.life*12-7; S.stone=0; Math.random=()=>.57")
    explore(page, 10)
    expect(page.locator("#fx")).to_be_visible()
    assert page.evaluate("S.dead && !activeBatch && !auto && load().dead")


def run(browser, url, theme, width):
    label = f"{theme}-{width}"
    with browser.new_context(viewport={"width": width, "height": 812}, color_scheme=theme) as ctx:
        ctx.add_init_script(f"localStorage.setItem('tutien_theme','{theme}')")
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
        page.goto(url)
        start(page)
        checks = (
            ("×1/×5/×10, cuộn và vùng chạm", lambda: counts(page, width)),
            ("cơ duyên, khóa lô, tiếp tục", lambda: encounter(page, label)),
            ("tổng kết 7 thành công / 3 thất bại", lambda: results(page, label)),
            ("kết thúc, thiếu thảo, nổ lò, thọ nguyên", lambda: stops(page)),
            ("lưu từng lượt và tải lại", lambda: reload_batch(page)),
            ("tử vong kết thúc lô", lambda: death(page)),
        )
        for name, check in checks:
            check()
            assert not errors, errors
            print(f"[PASS] {label} · {name}", flush=True)


def main():
    ART.mkdir(parents=True, exist_ok=True)
    with serving() as url, sync_playwright() as playwright:
        with playwright.chromium.launch() as browser:
            print(f"Chromium {browser.version}", flush=True)
            for theme in ("light", "dark"):
                for width in (1024, 375):
                    run(browser, url, theme, width)


if __name__ == "__main__":
    main()
