"""Kiểm thử Đan Đạo bằng Python, Playwright và Chromium."""
import runpy
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

SHARED = runpy.run_path(str(Path(__file__).with_name("batch221-browser.py")))


def open_dan_dao(page):
    page.locator("#ddOpen").click()
    panel = page.get_by_role("dialog", name="Đan Đạo")
    expect(panel).to_be_visible()
    expect(panel.locator("#ddClose")).to_be_focused()
    box = panel.locator(".dd-shell").bounding_box()
    assert box and box["x"] >= 0 and box["y"] >= 0
    assert box["x"] + box["width"] <= page.viewport_size["width"] + 1
    assert box["y"] + box["height"] <= page.viewport_size["height"] + 1
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    return panel


def fixture(page):
    page.evaluate("""()=>{
      stopAuto();Object.assign(S,{paused:true,realm:2,life:500,m:192,qi:0,alch:18,
        evT:1e8,pT:1e8,herb:15,hqs:0,tl:false,pill:0});
      LinhDuoc.stock(S,'thanh-nguyen',100,1,false,5);
      S.danDao={v:1,month:S.m,toxicity:65,resistance:{qi:35}};
      $('reduceFx').checked=true;applyMotionSetting();
      Math.random=()=>.05;
      render();save();
    }""")


def assert_no_errors(errors):
    assert not errors, errors


def run(browser, url, theme, width, height):
    with browser.new_context(viewport={"width": width, "height": height}, color_scheme=theme) as context:
        context.add_init_script(f"localStorage.setItem('tutien_theme','{theme}');localStorage.setItem('tutien_reduce_fx','1')")
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append((msg.text, msg.location)) if msg.type == "error" else None)
        page.on("requestfailed", lambda req: errors.append((req.url, req.failure)) if req.failure != "net::ERR_ABORTED" else None)
        page.goto(url)
        SHARED["start"](page)
        expect(page.locator("#verBadge")).to_have_text("v2.3.1")
        assert page.evaluate("document.documentElement.dataset.theme") == theme

        panel = open_dan_dao(page)
        panel.locator("#ddFormula").select_option("detox")
        expect(panel.locator("#ddRequirements")).to_contain_text("Chưa khám phá đan phương")
        panel.locator("#ddFormula").select_option("essence")
        expect(panel.locator("#ddCraft")).to_be_enabled()
        panel.locator("#ddCraft").click()
        expect(page.locator("#cfy")).to_be_disabled()
        page.locator("#cfn").click()
        expect(panel.locator("#ddRest")).to_be_disabled()
        page.keyboard.press("Escape")
        expect(panel).to_be_hidden()
        expect(page.locator("#ddOpen")).to_be_focused()

        panel = open_dan_dao(page)
        page.evaluate("Object.assign(S,{realm:3,herb:4,hqs:0,m:192,alch:18}); render()")
        panel.locator("#ddFormula").select_option("bd")
        expect(panel.locator("#ddEligibility")).to_have_text("Chưa đủ nguyên liệu luyện đan")
        expect(panel.locator("#ddHerbCount")).to_have_text("4 / 9 gốc")
        expect(panel.locator("#ddHerbProgress")).to_have_js_property("value", 4)
        expect(panel.locator("#ddHerbProgress")).to_have_js_property("max", 9)
        expect(panel.locator("#ddHerbMissing")).to_have_text("Còn thiếu 5 gốc linh thảo.")
        panel.locator("#ddCraft").click()
        expect(page.locator("#cfTitle")).to_contain_text("Xem trước luyện đan")
        expect(page.locator("#cfy")).to_be_disabled()
        expect(page.locator("#cft")).to_contain_text("Thiếu 5 linh thảo")
        page.locator("#cfn").click()
        assert page.evaluate("[S.herb,S.m,S.alch]") == [4, 192, 18]
        fixture(page)
        expect(panel.locator("#ddRank")).to_contain_text("Đan Sư")
        expect(panel.locator("#ddToxicity")).to_contain_text("65/100")
        panel.locator("#ddFormula").select_option("essence")
        expect(panel.locator("#ddRequirements")).to_contain_text("Băng Tâm Thảo")
        panel.locator("#ddFormula").select_option("detox")
        panel.locator("#ddCount").select_option("5")
        panel.locator("#ddCraft").click()
        expect(page.locator("#cfy")).to_be_enabled()
        expect(page.locator("#cft")).to_contain_text("Số lần: 5")
        expect(page.locator("#cft")).to_contain_text("Thanh Nguyên Thảo")
        expect(page.locator("#cft")).to_contain_text("Nổ lò")
        expect(page.locator("#cft")).to_contain_text("Cực phẩm")
        page.locator("#cfn").click()
        expect(panel).to_be_visible()
        assert page.evaluate("[S.herb,S.m,S.alch]") == [20, 192, 18]
        panel.locator("#ddCraft").click()
        page.locator("#cfy").click()
        expect(panel).to_be_hidden()
        expect(page.locator("#batchDialog")).to_have_attribute("data-phase", "finished")
        expect(page.locator("#batchLog li")).to_have_count(5)
        assert page.evaluate("[S.herb,S.m,S.alch,DanDao.stock(S,'detox')]") == [0, 202, 23, 10]
        page.locator("#batchEnd").click()
        expect(page.locator("#alchemyBatch")).to_have_value("5")

        page.locator("#bBag").click()
        detail = page.locator("#bagl details").filter(has_text="Thanh Độc Đan")
        detail.locator("summary").click()
        expect(detail).to_contain_text("giảm 38 đan độc")
        detail.get_by_role("button", name="Dùng Thanh Độc Đan").click()
        expect(detail.get_by_role("button", name="Dùng Thanh Độc Đan")).to_be_disabled()
        expect(detail).to_contain_text("Có thể dùng sau 6 tháng")
        assert page.evaluate("DanDao.stock(S,'detox')") == 9
        page.locator("#bCloseBag").click()

        panel = open_dan_dao(page)
        expect(panel.locator("#ddToxicity")).to_contain_text("23,5/100")
        panel.locator("#ddRest").click()
        page.locator("#cfy").click()
        expect(panel.locator("#ddToxicity")).to_contain_text("17,5/100")
        panel.locator("#ddClose").click()
        assert page.evaluate("[S.m,S.qi]") == [208, 0]
        page.reload()
        page.locator("#continueGame").click()
        panel = open_dan_dao(page)
        expect(panel.locator("#ddToxicity")).to_contain_text("17,5/100")
        assert page.evaluate("DanDao.stock(S,'detox')") == 9

        page.evaluate("""()=>{
          addHerb(5,0);LinhDuoc.stock(S,'bang-tam',300,1);
          Math.random=()=>.05;render();
        }""")
        panel.locator("#ddCount").select_option("1")
        panel.locator("#ddFormula").select_option("essence")
        panel.locator("#ddCraft").click()
        expect(page.locator("#cft")).to_contain_text("Băng Tâm Thảo")
        page.locator("#cfy").click()
        assert page.evaluate("[S.m,S.herb,DanDao.stock(S,'essence')]") == [211, 0, 2]
        page.locator("#bBag").click()
        essence = page.locator("#bagl details").filter(has_text="Tinh Nguyên Đan")
        essence.locator("summary").click()
        expect(essence).to_contain_text("Thượng phẩm")
        predicted = page.evaluate("DanDao.doseGain(DanDao.dose(S,'essence'),need(),S.qi)")
        essence.get_by_role("button", name="Dùng Tinh Nguyên Đan").click()
        assert page.evaluate("[S.qi,DanDao.stock(S,'essence')]") == [predicted, 1]
        assert_no_errors(errors)
        print(f"[ĐẠT] {theme} {width}×{height} · mở/khóa, xem trước, lô ×5, dùng đan, tĩnh tọa, lưu/tải", flush=True)


def main():
    with SHARED["serving"]() as url, sync_playwright() as playwright:
        with playwright.chromium.launch() as browser:
            print("Chromium " + browser.version, flush=True)
            for theme in ("dark", "light"):
                for width, height in ((1536, 864), (375, 812)):
                    run(browser, url, theme, width, height)


if __name__ == "__main__":
    main()
