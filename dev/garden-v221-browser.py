"""Playwright evidence and focused checks for the Linh Dược modal."""
import argparse
import runpy
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "dev" / "results" / "local" / "art-review" / "v221-linh-duoc"
SHARED = runpy.run_path(str(ROOT / "dev" / "batch221-browser.py"))
SIZES = ((1440, 900), (375, 812))
THEMES = ("light", "dark")
TABS = ("Linh Điền", "Kho Linh Dược", "Hạt giống", "Bình Dưỡng Linh")
SLUGS = ("field", "empty", "seeds", "bottle")


def fixture(page):
    page.evaluate("""()=>{
      stopAuto();
      Object.assign(S,{paused:true,realm:0,m:192,herb:0,hqs:0,evT:1e8,pT:1e8,garden:null});
      LinhDuoc.restore(S); save(); render();
    }""")


def tab(page, index):
    page.locator("#gardenTabs button").nth(index).click()
    expect(page.locator("#gardenTitle")).to_have_text(TABS[index])


def capture(page, name):
    page.screenshot(path=ART / f"{name}.png", animations="disabled")


def baseline(browser, url):
    for theme, (width, height) in (("dark", SIZES[0]), ("light", SIZES[1])):
        with browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce") as context:
            page = context.new_page()
            page.goto(url)
            SHARED["start"](page)
            page.evaluate("theme=>applyTheme(theme)", theme)
            fixture(page)
            page.locator("#openGarden").click()
            for index, slug in enumerate(SLUGS):
                tab(page, index)
                if index == 1:
                    print(f"[BEFORE] {theme}-{width} shell: {page.locator('.garden-shell').bounding_box()['height']} px", flush=True)
                capture(page, f"before-{theme}-{width}-{slug}")


def logs(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
    return errors


def footer(page, occupied, available, liquid):
    for id_, value in (("gardenOccupied", occupied), ("gardenAvailable", available), ("gardenLiquid", liquid)):
        expect(page.locator("#" + id_)).to_have_text(str(value))


def geometry(page):
    data = page.evaluate("""()=>{
      const shell=document.querySelector('.garden-shell'),body=$('gardenBody');
      const bounds=e=>e.getBoundingClientRect();
      const s=bounds(shell),h=bounds(shell.querySelector('header')),f=bounds(shell.querySelector('footer'));
      let overflow=body.scrollWidth-body.clientWidth;
      return [s.height,h.top,s.bottom,f.bottom,overflow,body.scrollHeight-body.clientHeight,innerHeight,s.left,s.right,innerWidth];
    }""")
    height, top, bottom, footer_bottom, excess_width, excess_height, viewport, left, right, viewport_width = data
    assert 0 <= top < bottom <= viewport + .5 and footer_bottom <= bottom + .5, data
    assert excess_width <= 1, data
    assert abs(left + right - viewport_width) <= 2, data
    if viewport > 460:
        assert abs(top + bottom - viewport) <= 2, data
    return height, top, excess_height


def tabs_and_states(page, theme, width):
    label = f"{theme}-{width}"
    page.locator("#openGarden").click()
    expect(page.get_by_role("tab")).to_have_count(4)
    geometry(page)
    expect(page.locator('.plot[data-state="empty"]')).to_have_count(2)
    expect(page.locator('.plot[data-state="locked"]')).to_have_count(4)
    expect(page.locator('.plot[data-state="locked"]').first).to_contain_text("Kết Đan")
    expect(page.get_by_label("Chọn hạt giống")).to_have_value("thanh-nguyen")
    footer(page, "0/2", 2, "6/24")
    capture(page, f"after-{label}-field")

    first = page.get_by_role("tab", name=TABS[0], exact=True)
    first.press("ArrowRight")
    expect(page.get_by_role("tab", name=TABS[1], exact=True)).to_be_focused()
    expect(page.get_by_role("tab", name=TABS[1], exact=True)).to_have_attribute("aria-selected", "true")
    expect(page.get_by_role("heading", name="Kho đang trống")).to_be_visible()
    expect(page.get_by_label("Tìm linh thảo")).to_have_count(0)
    empty_height, top, inner_scroll = geometry(page)
    assert empty_height < 560 and inner_scroll <= 1, (label, empty_height, top, inner_scroll)
    capture(page, f"after-{label}-empty")

    tab(page, 2)
    expect(page.locator(".seed-row")).to_have_count(1)
    expect(page.locator(".seed-row")).to_contain_text("×2")
    expect(page.locator(".seed-row")).to_contain_text("Mộc · Phổ thông")
    expect(page.locator(".seed-row")).to_contain_text("Luyện Khí")
    geometry(page)
    capture(page, f"after-{label}-seeds")

    tab(page, 3)
    expect(page.locator(".bottle-state")).to_have_text("Đang tích linh dịch")
    expect(page.locator(".bottle-value")).to_have_text("6 / 24")
    assert page.locator(".bottle-view progress").evaluate("e=>[e.value,e.max]") == [6, 24]
    geometry(page)
    capture(page, f"after-{label}-bottle")
    page.keyboard.press("Escape")
    expect(page.locator("#openGarden")).to_be_focused()

    page.evaluate("""()=>{
      const d=LinhDuoc.sync(S);
      d.seeds['ancient:bang-tam']=1;
      LinhDuoc.stock(S,'bang-tam',300,2,true,2);
      LinhDuoc.stock(S,'thanh-nguyen',100,0,false,1);
      addHerb(2,0);
      d.liquid=LinhDuoc.capacity(S);
    }""")
    page.locator("#openGarden").click()
    tab(page, 1)
    expect(page.locator(".garden-lot")).to_have_count(3)
    first_lot = page.locator(".garden-lot").filter(has_text="Băng Tâm Thảo")
    expect(first_lot).to_contain_text("Thượng phẩm · Biến dị · 300 năm")
    potency = page.evaluate("LinhDuoc.potency(S.garden.lots[0])")
    expect(first_lot).to_contain_text(f"Dược lực {potency}")
    expect(first_lot).to_contain_text("×2")
    search = page.get_by_label("Tìm linh thảo")
    search.fill("bang tam")
    expect(page.locator(".garden-lot")).to_have_count(1)
    page.get_by_label("Lọc phẩm chất").select_option("0")
    expect(page.get_by_role("heading", name="Không tìm thấy dược liệu")).to_be_visible()
    expect(page.get_by_role("heading", name="Kho đang trống")).to_have_count(0)
    page.get_by_role("button", name="Xóa bộ lọc").click()
    expect(page.locator(".garden-lot")).to_have_count(3)
    page.get_by_label("Lọc thuộc tính").select_option("Mộc")
    expect(page.locator(".garden-lot")).to_have_count(1)
    page.get_by_label("Lọc thuộc tính").select_option("")
    geometry(page)
    capture(page, f"after-{label}-stock")

    tab(page, 2)
    expect(page.get_by_role("button", name="Cần đạt Kết Đan")).to_be_disabled()
    tab(page, 3)
    expect(page.locator(".bottle-state")).to_have_text("Đã đầy")
    footer(page, "0/2", 2, "24/24")
    geometry(page)

    page.locator("#closeGarden").click()
    page.evaluate("""()=>{
      S.realm=8;
      const d=LinhDuoc.sync(S);
      d.liquid=LinhDuoc.capacity(S);
      d.plots=Array.from({length:6},(_,i)=>({id:'thanh-nguyen',g:i<3?2:6,care:0}));
      render();
    }""")
    page.locator("#openGarden").click()
    expect(page.locator('.plot[data-state="locked"]')).to_have_count(0)
    expect(page.locator('.plot[data-state="growing"]')).to_have_count(3)
    expect(page.locator('.plot[data-state="mature"]')).to_have_count(3)
    assert page.locator(".plot-progress").first.evaluate("e=>e.value") == 2 / 6
    footer(page, "6/6", 0, "120/120")
    geometry(page)
    if width == 1440:
        capture(page, f"after-{label}-plots")
    tab(page, 2)
    expect(page.get_by_role("button", name="Các ô đang có cây")).to_have_count(2)
    assert page.get_by_role("button", name="Các ô đang có cây").first.is_disabled()
    page.locator("#closeGarden").click()
    print(f"[PASS] {label} · four tabs, geometry, search, lots, plot and bottle states (empty shell {empty_height:.0f}px)", flush=True)


def state(page):
    return page.evaluate("""()=>[S.m,S.garden.seeds['thanh-nguyen']||0,S.garden.plots[0]?.g??null,
        S.garden.liquid,S.herb,S.garden.lots.length]""")


def scene(page, action):
    cinema = page.locator(f"#fx .cine.garden[data-action={action}]")
    expect(cinema).to_be_visible()
    expect(page.locator("#fxskip")).to_be_focused()
    assert page.evaluate("""()=>{
      const stage=document.querySelector('#fx .cine').getBoundingClientRect();
      return $('gardenDialog').inert && !$('fx').inert &&
        $('fx').contains(document.elementFromPoint(stage.x+stage.width/2,stage.y+stage.height/2));
    }""")
    assert cinema.locator(".cin-camera").evaluate("e=>getComputedStyle(e).animationDuration") == "4s"
    return cinema


def end_scene(page, skip=True):
    if skip:
        page.locator("#fxskip").click()
    expect(page.locator("#fxres")).to_be_visible(timeout=5500)
    page.locator("#fxok").click()
    expect(page.locator("#fx")).to_be_hidden()
    expect(page.locator(".plot[aria-pressed=true]")).to_be_focused()


def actions(page, theme, width, reduced):
    label = f"{theme}-{width}"
    fixture(page)
    page.locator("#openGarden").click()
    if theme == "dark":
        tab(page, 2)
    page.get_by_role("button", name="Gieo vào ô 1").click()
    assert state(page) == [192, 1, 0, 6, 0, 0]
    if reduced:
        expect(page.locator("#fx")).to_be_hidden()
    else:
        cinema = scene(page, "sowing")
        seed = cinema.locator(".cin-seed")
        first = seed.evaluate("e=>getComputedStyle(e).transform")
        page.wait_for_function("initial=>getComputedStyle(document.querySelector('.cin-seed')).transform!==initial", arg=first)
        page.wait_for_timeout(800)
        page.screenshot(path=ART / f"animation-{label}-sowing.png")
        page.evaluate("gardenAct('nurturing',0); gardenAct('sowing',1,'thanh-nguyen')")
        assert state(page) == [192, 1, 0, 6, 0, 0]
        if theme == "dark":
            end_scene(page, skip=False)
        else:
            page.keyboard.press("Escape")
            expect(page.locator("#fxres")).to_be_visible()
            page.keyboard.press("Escape")
            expect(page.locator("#fx")).to_be_hidden()
            expect(page.locator(".plot[aria-pressed=true]")).to_be_focused()
    expect(page.locator(".plot[data-state=growing]")).to_have_count(1)
    page.get_by_role("button", name="Tưới", exact=False).click()
    assert state(page) == [192, 1, 2, 2, 0, 0]
    if not reduced:
        cinema = scene(page, "nurturing")
        expect(cinema.locator(".cin-gourd")).to_be_visible()
        assert cinema.locator(".cin-drop").count() == 1
        page.wait_for_timeout(1350)
        page.screenshot(path=ART / f"animation-{label}-nurturing.png")
        page.evaluate("gardenAct('nurturing',0)")
        assert state(page) == [192, 1, 2, 2, 0, 0]
        end_scene(page)
    expect(page.get_by_role("button", name="Thiếu 2 linh dịch")).to_be_disabled()
    assert abs(page.locator(".garden-actions button").first.bounding_box()["y"] -
               page.locator(".garden-actions button").last.bounding_box()["y"]) < 1
    expect(page.get_by_role("button", name="Thu hoạch", exact=True)).to_be_disabled()

    page.locator("#closeGarden").click()
    for _ in range(4):
        page.locator("#bCult").click()
    assert state(page) == [196, 1, 6, 4, 0, 0]
    page.locator("#openGarden").click()
    expect(page.locator(".plot[data-state=mature]")).to_have_count(1)
    page.evaluate("Math.random=()=>.5")
    page.get_by_role("button", name="Thu hoạch", exact=True).click()
    assert state(page) == [196, 1, None, 4, 1, 1]
    if not reduced:
        cinema = scene(page, "harvesting")
        expect(cinema.locator(".cin-herb")).to_be_visible()
        page.wait_for_timeout(2100)
        page.screenshot(path=ART / f"animation-{label}-harvesting.png")
        page.evaluate("gardenAct('harvesting',0)")
        assert state(page) == [196, 1, None, 4, 1, 1]
        end_scene(page)
    expect(page.locator("#fx")).to_be_hidden()
    footer(page, "0/2", 2, "4/24")
    tab(page, 1)
    expect(page.locator(".garden-lot")).to_contain_text("Trung phẩm · 100 năm")
    page.locator("#closeGarden").click()

    page.reload()
    page.locator("#continueGame").click()
    assert state(page) == [196, 1, None, 4, 1, 1]
    page.evaluate("delete S.garden; save()")
    page.reload()
    page.locator("#continueGame").click()
    assert state(page) == [196, 2, None, 6, 1, 0]
    print(f"[PASS] {label} · {'reduced' if reduced else '2.5D'} sow, water, growth, harvest, save v1 and old save", flush=True)


def quick_gather(page, theme, width):
    fixture(page)
    for selector, months, stock in (("#bPlant", 1, 1), ("#bPlantBatch", 5, 6)):
        start = page.evaluate("S.m")
        page.locator(selector).click()
        expect(page.locator("#fx .cine.garden .cin-gourd")).to_be_visible()
        assert page.evaluate("[S.m,S.herb,S.hqs]") == [start + months, stock, 0]
        page.evaluate("plant(5)")
        assert page.evaluate("[S.m,S.herb]") == [start + months, stock]
        if selector == "#bPlant":
            page.wait_for_timeout(1300)
            page.screenshot(path=ART / f"animation-{theme}-{width}-quick.png")
        page.locator("#fxskip").click()
        page.locator("#fxok").click()
        assert page.evaluate("[S.m,S.herb,activeBatch,fxBusy]") == [start + months, stock, None, False]
    print(f"[PASS] {theme}-{width} · original quick gather ×1/×5 cinematic, skip and accounting", flush=True)


def acceptance(browser, url):
    for theme in THEMES:
        for width, height in SIZES:
            with browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce") as context:
                page = context.new_page()
                errors = logs(page)
                page.goto(url)
                SHARED["start"](page)
                page.evaluate("theme=>applyTheme(theme)", theme)
                fixture(page)
                tabs_and_states(page, theme, width)
                actions(page, theme, width, reduced=True)
                assert not errors, errors
    for theme, (width, height) in (("dark", SIZES[0]), ("light", SIZES[1])):
        with browser.new_context(viewport={"width": width, "height": height}) as context:
            page = context.new_page()
            errors = logs(page)
            page.goto(url)
            SHARED["start"](page)
            page.evaluate("theme=>applyTheme(theme)", theme)
            actions(page, theme, width, reduced=False)
            quick_gather(page, theme, width)
            assert not errors, errors


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--before", action="store_true")
    args = parser.parse_args()
    ART.mkdir(parents=True, exist_ok=True)
    with SHARED["serving"]() as url, sync_playwright() as playwright:
        with playwright.chromium.launch() as browser:
            print(f"Chromium {browser.version}", flush=True)
            if args.before:
                baseline(browser, url)
            else:
                acceptance(browser, url)


if __name__ == "__main__":
    main()
