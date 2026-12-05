"""Regression for the gameplay shell, using Chrome's native per-tab zoom."""
import json
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    ext = Path(tmp) / 'zoom'
    ext.mkdir()
    (ext/'manifest.json').write_text(json.dumps(dict(manifest_version=3,name='Local QA zoom',version='1',permissions=['tabs'],background=dict(service_worker='zoom.js'))))
    (ext/'zoom.js').write_text('chrome.runtime.onInstalled.addListener(()=>{});')
    with pw.chromium.launch_persistent_context(Path(tmp)/'profile',channel='chromium',
            args=[f'--load-extension={ext}',f'--disable-extensions-except={ext}'],reduced_motion='reduce') as ctx:
        worker = (ctx.service_workers or [ctx.wait_for_event('serviceworker')])[0]
        pg=ctx.pages[0]
        pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
        pg.goto((root/'index.html').as_uri())
        pg.locator('#rAuto').click()
        pg.locator('#nameIn').fill('Minh')
        pg.locator('#rGo').click()
        pg.evaluate('stopAuto();S.paused=true;Math.random=()=>.1;S.evT=S.pT=1e8;render()')
        def check(step):
            data=pg.evaluate("""()=>{const q=s=>document.querySelector(s), box=s=>q(s).getBoundingClientRect();
              const grid=box('.layout-grid'),right=box('.col-right'),journal=box('.journal'),log=box('#log');
              const heading=q('#journalHeading'),range=new Range();range.selectNodeContents(heading);
              const desktop=matchMedia('(min-width:1100px) and (min-height:620px)').matches;
              return {w:innerWidth,h:innerHeight,desktop,ok:document.documentElement.scrollWidth<=innerWidth &&
                box('.field-footer').top>=grid.bottom-1 && range.getClientRects().length===1 &&
                (!desktop||(Math.abs(right.bottom-journal.bottom)<2 && right.bottom<=grid.bottom &&
                log.height>=55 && document.scrollingElement.scrollHeight<=innerHeight+1))}}""")
            assert data['ok'],(step,data)
        for width,height,zoom in [(1912,948,1),(1440,900,1.25),(1280,800,.8),(768,1024,1),(390,844,1)]:
            pg.set_viewport_size(dict(width=width,height=height))
            actual=worker.evaluate("""async z=>{const [t]=await chrome.tabs.query({active:true});
                await chrome.tabs.setZoom(t.id,z);return chrome.tabs.getZoom(t.id)}""",zoom)
            assert abs(actual-zoom)<.01
            pg.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
            for realm in [0,4]:
                pg.evaluate("""r=>{S.realm=r;S.herb=S.hqs=S.pill=S.heal=S.stone=r?100:0;
                S.bdp=r?Object.fromEntries(BDAN.map((_,i)=>[i,100])):{};S.hurt=r?2:0;render()}""",realm)
                check('inventory '+str(realm))
            print(width,height,zoom,flush=True)
        pg.set_viewport_size(dict(width=1440,height=900))
        pg.evaluate('S.realm=0;S.qi=1;S.hurt=0;render()')
        for action in ['bCult','bPlant','bAlch']:
            pg.locator('#'+action).click()
            if action=='bAlch': pg.locator('#cfy').click()
            pg.evaluate('stopAuto()')
            check(action)
        pg.evaluate('S.ev=0;render()')
        pg.locator('#evO button:enabled').last.click()
        check('event')
        pg.evaluate('S.qi=need();S.bdp={0:1};render()')
        pg.locator('#bBreak').click()
        pg.locator('#fxok').click(timeout=10000)
        assert pg.evaluate('S.realm===1')
        check('breakthrough')
        pg.locator('#saveNow').click()
        pg.reload()
        pg.locator('#continueGame').click()
        check('continue')
        print('PASS dynamic actions and native zoom')
