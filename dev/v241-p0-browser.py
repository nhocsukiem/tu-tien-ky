"""Targeted V2.4.1 alchemy and garden browser check."""
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
OUT = Path(__file__).resolve().parent / 'results' / 'local'
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={'width': 1024, 'height': 768})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL)
    page.locator('#rAuto').click()
    page.locator('#nameIn').fill('P0 Kiểm thử')
    page.locator('#rGo').click()
    page.evaluate('stopAuto(); S.evT=1e9; S.pT=1e9; LinhDuoc.stock(S,"thanh-nguyen",500,2); LinhDuoc.addGeneric(S,3,0); render(); save()')
    page.locator('#openGarden').click()
    page.locator('#gardenTab1').click()
    page.locator('.garden-lot summary').first.click()
    page.locator('.garden-lot button').first.click()
    assert page.evaluate('S.garden.lots[0].locked')
    page.screenshot(path=str(OUT / 'v241-p0-locked-lot.png'))
    page.locator('#closeGarden').click()
    page.locator('#ddOpen').click()
    page.locator('#ddIngredientPreference').select_option('generic')
    assert page.evaluate('S.ingredientPreference') == 'generic'
    page.screenshot(path=str(OUT / 'v241-p0-alchemy-selection.png'))
    page.locator('#ddClose').click()
    page.evaluate('S.garden.plots[0]={id:"thanh-nguyen",g:12,care:2}; render();save()')
    page.locator('#openGarden').click()
    assert 'cây chín' in page.locator('#openGarden').inner_text()
    page.screenshot(path=str(OUT / 'v241-p2-garden-ripe.png'))
    page.locator('#closeGarden').click()
    page.set_viewport_size({'width': 375, 'height': 812})
    page.evaluate('S.pill=1;render()')
    page.locator('#ddOpen').click()
    page.locator('.dd-content').evaluate('(element)=>element.scrollTop=0')
    page.screenshot(path=str(OUT / 'v241-p2-alchemy-mobile.png'))
    assert page.locator('#ddUse').is_visible()
    page.locator('#ddUse').click()
    assert page.evaluate('S.pill') == 0
    assert not errors, errors
    browser.close()
print('P0 browser PASS')
