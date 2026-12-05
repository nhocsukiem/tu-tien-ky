"""Bằng chứng cục bộ. Dùng profile tạm và cùng seed cho hai lượt."""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
out = root / 'dev/results/local/ui-ux-audit'
phase = sys.argv[1]
log = []
with sync_playwright() as pw, pw.chromium.launch() as browser:
    for w,h in [(1920,1080),(1440,900),(1280,800),(768,1024),(390,844)]:
        with browser.new_context(viewport=dict(width=w,height=h)) as ctx:
            pg = ctx.new_page()
            pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
            pg.add_init_script('Math.random=()=>.48')
            pg.goto((root/'index.html').as_uri())
            def capture(activity):
                p = out/activity/f'{w}-{phase}.jpg'
                p.parent.mkdir(parents=True,exist_ok=True)
                pg.screenshot(path=str(p),quality=62,animations='disabled')
                log.append(pg.evaluate("""activity=>({activity,width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.images].filter(i=>i.offsetWidth).map(i=>({src:i.getAttribute('src'),original:[i.naturalWidth,i.naturalHeight],box:[i.offsetWidth,i.offsetHeight],fit:getComputedStyle(i).objectFit}))})""",activity))
            capture('nhap-dao')
            pg.locator('#rAuto').click()
            pg.locator('#nameIn').fill('Thanh Vân')
            pg.locator('#nameIn').press('Enter')
            pg.evaluate('stopAuto();S.evT=S.pT=1e8')
            capture('tu-hanh')
            for key,name in [('bBag','tui'),('bPlant','duong-linh'),('bYear','be-quan'),('bExp','tham-hiem'),('bAlch','luyen-dan')]:
                pg.evaluate('stopAuto();S.ev=null;EventEngine.clearPending(S);S.herb=S.hqs=20;render()')
                pg.locator('#'+key).click()
                if key=='bBag':
                    capture(name)
                    pg.keyboard.press('Escape')
                    continue
                if key=='bAlch': pg.locator('#cfy').click()
                pg.locator('#fxres').wait_for(state='visible',timeout=8000)
                pg.locator('#fxim').evaluate('im=>im.decode()')
                capture(name)
                pg.locator('#fxok').click()
            pg.evaluate("EventEngine.clearPending(S);S.ev=EV.findIndex(e=>e.img==='bicanh');render()")
            pg.locator('#evim').evaluate('im=>im.decode()')
            capture('bi-canh')
            pg.locator('#evO button').last.click()
            if w==1440:
                data=pg.evaluate("""async()=>{const events=[...EV,...EventEngine.list()].map(e=>({id:e.id||e.title,...encounterPresentation(e)}));const assets={};for(const src of new Set([...Object.values(IMG),...events.map(e=>e.src),...events.map(e=>e.symbol)])){const i=new Image();i.src=src;try{await i.decode()}catch{}assets[src]=[i.naturalWidth,i.naturalHeight]}return {events,assets}}""")
                (out/f'catalogue-{phase}.json').write_text(json.dumps(data,ensure_ascii=False,indent=1),encoding='utf8')
        (out/f'mesures-{phase}.json').write_text(json.dumps(log,ensure_ascii=False,indent=1),encoding='utf8')
        print(w,len(log),flush=True)
