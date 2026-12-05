"""Capture and measure the paired furnace and lid animations."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'dev' / 'results' / 'local'
OUT.mkdir(parents=True, exist_ok=True)

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={'width': 1200, 'height': 800})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((ROOT / 'index.html').as_uri())
    page.locator('#rAuto').click()
    page.locator('#nameIn').fill('Kiểm thử nắp lò')
    page.locator('#rGo').click()
    page.evaluate('''() => {
      stopAuto(); S.life=1000; S.evT=1e8; S.pT=1e8;
      addHerb(3,0); $('reduceFx').checked=false; render();
      Math.random=()=>.01; alchemy('qi',1);
    }''')
    page.locator('.cine.forge .cin-lid').wait_for()
    for ending in ('pill', 'ash', 'burst'):
        page.locator('.cine.forge').evaluate('(element, ending) => element.dataset.ending=ending', ending)
        for moment in (1600, 2200, 3000):
            measurements = page.evaluate('''moment => {
              const stage=document.querySelector('.cine.forge');
              for(const animation of stage.getAnimations({subtree:true})){
                if(animation.effect.getTiming().duration===4000){animation.currentTime=moment;animation.pause()}
              }
              const body=document.querySelector('.cin-furnace');
              const lid=document.querySelector('.cin-lid');
              return {body:getComputedStyle(body).translate,lid:getComputedStyle(lid).translate};
            }''', moment)
            assert measurements['body'] == measurements['lid'], (ending, moment, measurements)
            page.locator('.cine.forge').screenshot(path=str(OUT / f'v241-lid-{ending}-{moment}.png'))
    assert not errors, errors
    browser.close()
print('Lid/body motion PASS')
