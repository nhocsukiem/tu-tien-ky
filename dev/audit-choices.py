import json
from pathlib import Path
from playwright.sync_api import sync_playwright

dev=Path(__file__).resolve().parent
out=dev/'results/local/ui-ux-audit'
with sync_playwright() as pw, pw.chromium.launch() as browser:
    pg=browser.new_page(viewport=dict(width=390,height=844))
    pg.route('https://fonts.googleapis.com/**',lambda route:route.fulfill(body='',content_type='text/css'))
    pg.goto((dev.parent/'index.html').as_uri())
    pg.locator('#rAuto').click()
    pg.locator('#nameIn').fill('Vân')
    pg.locator('#nameIn').press('Enter')
    rows=pg.evaluate((dev/'audit-event-choices.js').read_text(encoding='utf8'))
    (out/'choix.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1),encoding='utf8')
    print(len(rows),[r for r in rows if r.get('locked')])
    assert all(r.get('done') for r in rows)
    for action in ('bYear10','bStone','bHealS','bStudy','bInsight','bAlchH','bAlchB','saveNow','bBreak','backToMenu'):
        pg.reload()
        pg.locator('#continueGame').click()
        pg.evaluate("""stopAuto();S.realm=3;S.qi=100;S.life=900;S.hurt=1;S.stone=100;
            S.herb=S.hqs=60;S.ee.items.scrollFragment=1;S.ev=null;EventEngine.clearPending(S);
            S.evT=S.pT=1e8;S.insightRealm=null;render()""")
        if action=='bBreak':
            pg.evaluate("S.realm=0;S.qi=need();S.bdp={0:1};S.fails=1;S.m=240;S.hurt=0;Math.random=()=>.999;$('reduceFx').checked=true;render()")
        p=out/action/'390-apres.jpg'
        p.parent.mkdir(exist_ok=True)
        pg.locator('#'+action).scroll_into_view_if_needed()
        pg.screenshot(path=str(p.with_name('390-truoc-bam.jpg')),quality=62)
        pg.locator('#'+action).click()
        if pg.locator('#cfy').is_visible(): pg.locator('#cfy').click()
        if action.startswith('bAlch') or action=='bBreak':
            pg.locator('#fxres').wait_for(state='visible',timeout=8000)
        if action=='bBreak': assert pg.locator('#fxim').get_attribute('src')=='img/dot-pha-that-bai.jpg'
        pg.screenshot(path=str(p),quality=62)
        print(action,flush=True)
    pg.locator('#continueGame').click()
    pg.evaluate("stopAuto();S.dead=false;S.realm=0;S.qi=1;S.hurt=1;S.pill=S.heal=2;S.stone=S.herb=3;S.ee.items.mysterySeed=1;render()")
    for link in pg.locator('#mobileActions a').all(): link.click()
    for label in pg.locator('.journal-filters label').all():
        label.click()
        assert label.locator('input').is_checked()
    pg.locator('#settingsControl').click()
    for theme in ['light','dark','auto']: pg.locator('#themeChoice').select_option(theme)
    pg.locator('#reduceFx').check()
    pg.keyboard.press('Escape')
    pg.locator('#bBag').click()
    for category in pg.locator('#bagFilter button').evaluate_all("bs=>bs.map(b=>b.dataset.category)"):
        pg.locator(f'#bagFilter button[data-category="{category}"]').click()
        assert pg.locator(f'#bagFilter button[data-category="{category}"]').get_attribute('aria-pressed')=='true'
    pg.locator('#bagFilter button').first.click()
    for sort in ['name','count','default']: pg.locator('#bagSort').select_option(sort)
    heal=pg.locator('.storage-item').filter(has_text='Hồi Thương Đan')
    heal.locator('summary').click()
    heal.get_by_role('button').click()
    assert pg.evaluate('S.hurt===0')
    pg.locator('#bCloseBag').click()
    pg.locator('#bBag').click()
    pg.locator('.bag-title button').click()
    assert pg.locator('#bag').is_hidden()
    print('Đạt: bộ lọc, sắp xếp, dùng đan, hai nút đóng, nhật ký, điều hướng và cài đặt',flush=True)
