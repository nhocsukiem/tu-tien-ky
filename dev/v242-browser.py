"""Targeted V2.4.2 browser checks and ignored screenshot evidence."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'dev' / 'results' / 'local' / 'v242-browser'
OUT.mkdir(parents=True, exist_ok=True)
URL = (ROOT / 'index.html').as_uri()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for width, height in [(1280, 800), (390, 844)]:
        page = browser.new_page(viewport={'width': width, 'height': height})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(URL)
        page.locator('#rAuto').click()
        page.locator('#nameIn').fill('V242 Browser')
        page.locator('#rGo').click()
        page.evaluate("""() => {
          stopAuto();S.paused=true;S.realm=8;S.life=99999;S.mult=1.2;
          S.qi=Math.floor(need()*.9);S.evT=1e9;S.pT=1e9;
          S.daoCo.quality={trucCo:'thien',kimDan:9,nguyenAnh:'tuPhu'};
          render();save();
        }""")
        assert page.locator('#verBadge').inner_text() == 'v2.4.2'
        history = page.locator('#daoCoHistory').inner_text()
        assert 'Thiên Đạo Trúc Cơ (+4%)' in history and 'Kim Đan IX Phẩm (+4,5%)' in history
        assert 'Tử Phủ Thần Anh (+8%)' in history and 'Tổng bonus hiện tại +10%' in history
        assert '25% thêm 1' in page.locator('#plantTime').inner_text()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(OUT / f'v242-main-{width}.png'), full_page=True)

        page.locator('#openGarden').click()
        page.evaluate("""() => {LinhDuoc.sow(S,0,'thanh-nguyen');drawGarden()}""")
        assert 'Chín sau 4,8 tháng' in page.locator('#gardenBody').inner_text()
        page.screenshot(path=str(OUT / f'v242-garden-growing-{width}.png'))
        page.evaluate("""() => {S.m+=4.8;LinhDuoc.sync(S);drawGarden()}""")
        assert page.evaluate('LinhDuoc.stage(S,0).age') == 100
        page.evaluate("""() => {S.m+=4.8;LinhDuoc.sync(S);drawGarden()}""")
        assert page.evaluate('LinhDuoc.stage(S,0).age') == 500
        assert 'nhận thêm 1 hạt' in page.locator('#gardenBody').inner_text()
        page.screenshot(path=str(OUT / f'v242-garden-500-{width}.png'))
        page.locator('#closeGarden').click()

        page.evaluate('Math.random=()=>.1')
        before = page.evaluate('S.herb')
        page.locator('#bPlant').click()
        assert page.evaluate('S.herb') == before + 2
        page.evaluate('if(fxBusy)fxClose();save()')
        page.reload()
        page.locator('#continueGame').click()
        assert page.evaluate('S.herb') == before + 2
        assert page.evaluate('DaoCo.bonus(S)') == .10
        assert not errors, errors
        page.close()
    browser.close()
print('V2.4.2 targeted Playwright browser PASS')
