"""Focused browser smoke for onboarding, save confirmation and quick gathering."""
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

URL = Path(__file__).resolve().parents[1].joinpath("index.html").as_uri()


def awaken(page, name):
    page.locator("#nameIn").fill(name)
    page.locator("#rAuto").click()
    expect(page.locator("#rGo")).to_be_enabled()
    page.locator("#rGo").click()


with sync_playwright() as playwright:
    with playwright.chromium.launch() as browser:
        with browser.new_context(reduced_motion="reduce") as context:
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            page.goto(URL)
            assert page.evaluate("localStorage.getItem(KEY)===null")
            awaken(page, "Lâm Thanh")
            expect(page.locator("#roll")).to_be_hidden()
            assert page.evaluate("!S.rolling && load().name==='Lâm Thanh'")
            print("[PASS] Hồ sơ mới vào game sau Thức tỉnh và Bắt đầu")

            page.evaluate("stopAuto(); S.paused=true; S.pT=1e8; S.evT=1e8; save(); render()")
            page.reload()
            expect(page.locator("#continueGame")).to_be_visible()
            awaken(page, "Thanh Vân")
            expect(page.locator("#cf")).to_be_visible()
            assert page.evaluate("S.rolling && !load().rolling && load().name==='Lâm Thanh'")
            page.locator("#cfy").click()
            expect(page.locator("#roll")).to_be_hidden()
            assert page.evaluate("!S.rolling && load().name==='Thanh Vân'")
            print("[PASS] Hồ sơ có bản lưu cần xác nhận thay thế rồi mới thoát rolling")

            for realm, months in ((0, 1), (4, 2)):
                page.evaluate("""realm=>{
                  stopAuto(); Object.assign(S,{realm,paused:true,m:192,life:1000,herb:0,hqs:0,pT:1e8,evT:1e8});
                  render();
                }""", realm)
                expect(page.locator("#nurtureYield")).to_contain_text("Thu 1 gốc")
                expect(page.locator("#plantTime")).to_have_text(f"1 gốc · {months} tháng")
                page.locator("#bPlant").click()
                assert page.evaluate("[S.herb,S.hqs,S.m]") == [1, 0, 192 + months]
                page.locator("#bPlantBatch").click()
                assert page.evaluate("[S.herb,S.hqs,S.m,load().herb]") == [6, 0, 192 + 6 * months, 6]
            assert not errors, errors
            print("[PASS] Thu nhanh ×1/×5 theo plantT() ở hai cảnh giới và không lỗi console/page")
