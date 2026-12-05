#!/usr/bin/env python3
"""Browser automation regression for Tu Tien Ky.

WHAT THIS IS: Playwright driving Chromium (headless by default). It runs the real index.html in a real browser engine.
WHAT THIS IS NOT: it is not Google Chrome as you have installed it, and it is not a human playing. Use --chrome to drive
your installed Google Chrome through Playwright (channel="chrome"), and dev/MANUAL-CHROME.md for the human checklist.
Every check runs in a FRESH browser context (empty storage); no real profile or real save is ever touched.

Requirements: pip install playwright && playwright install chromium
Usage:  python dev/browser-regression.py [path/to/index.html] [--chrome] [--headed]
Exit code: 0 all passed, 1 at least one check failed.
"""
import sys, json, re, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]
target = [a for a in args if not a.startswith('--')]
INDEX = pathlib.Path(target[0]).resolve() if target else ROOT / 'index.html'
URL = INDEX.as_uri()
K2 = 'tutien_save_v2'
GOLD = json.loads((ROOT / 'dev' / 'golden' / 'legacy-snapshot.json').read_text(encoding='utf8'))
REALMS = GOLD['constants']['REALMS']
FIX = ROOT / 'dev' / 'fixtures'
results = []

def ok(name, cond, extra=''):
    results.append(bool(cond))
    print('  [%s] %s%s' % ('OK' if cond else 'FAIL', name, ('  ' + str(extra)) if extra else ''))

def info(msg):
    print('  [INFO] ' + msg)

def new_page(browser, plant=None, freeze=False):
    ctx = browser.new_context(viewport={'width': 420, 'height': 900})   # fresh, isolated storage
    if plant:
        key, text = plant
        ctx.add_init_script("if(!sessionStorage.getItem('__planted')){localStorage.setItem(%s,%s);sessionStorage.setItem('__planted','1')}" % (json.dumps(key), json.dumps(text)))
    if freeze:
        # Fixture values are compared against the file, so the game's own auto-run clock is frozen for these pages.
        # (Without this, natural healing / time passing legitimately changes values between load and the check.)
        ctx.add_init_script("(()=>{const si=window.setInterval;window.setInterval=function(f,ms){return si(function(){if(!window.__pauseAuto)f()},ms)};window.__pauseAuto=true})()")
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.goto(URL)
    pg.wait_for_timeout(500)
    return ctx, pg, errs

def start_game(pg, name='Han Lap'):
    pg.click('#rAuto'); pg.fill('#nameIn', name); pg.click('#rGo'); pg.wait_for_timeout(300)

BASE = ("S.evT=1e12;S.pT=1e12;S.ev=null;S.dead=false;S.deathShown=false;S.life=1e9;S.hurt=0;S.fails=0;S.mult=1;S.tl=false;"
        "stopAuto();fxBusy=false;tribuOn=false;bagOpen=false;document.getElementById('fx').hidden=true;"
        "document.getElementById('cf').hidden=true;document.getElementById('bag').hidden=true;Math.random=()=>0.5;")

with sync_playwright() as p:
    launch = {'headless': '--headed' not in args}
    if '--chrome' in args:
        launch['channel'] = 'chrome'
    try:
        browser = p.chromium.launch(**launch)
    except Exception as e:
        print('BLOCKED: could not launch the browser: %s' % str(e)[:200])
        sys.exit(1)
    print('BROWSER AUTOMATION (Playwright), %s' % ('installed Google Chrome' if '--chrome' in args else 'Chromium, NOT Google Chrome'))
    print('  browser version : %s | headless: %s | target: %s' % (browser.version, launch['headless'], INDEX))

    print('\n1. Script order in the real browser equals index.html')
    ctx, pg, errs = new_page(browser)
    declared = re.findall(r'<script src="(js/[^"]+)"', INDEX.read_text(encoding='utf8'))
    loaded = pg.evaluate("[...document.scripts].map(s=>s.getAttribute('src')).filter(Boolean)")
    ok('document.scripts order = index.html order (%d scripts)' % len(declared), loaded == declared)
    ok('page loads with no JavaScript error', not errs, errs[:1])
    ctx.close()

    print('\n2. Boot and the choose-linh-can screen (fresh storage)')
    ctx, pg, errs = new_page(browser)
    ok('choose screen is visible, start button locked', pg.is_visible('#roll') and pg.is_disabled('#rGo'))
    pg.click('#rAuto'); ok('choosing once locks the choose button', pg.is_disabled('#rAuto'))
    ok('start stays locked without a name', pg.is_disabled('#rGo'))
    pg.fill('#nameIn', 'Han Lap'); ok('start unlocks after a name', not pg.is_disabled('#rGo'))
    pg.click('#rGo'); pg.wait_for_timeout(300)
    ok('game screen shown, name displayed', (not pg.is_visible('#roll')) and pg.inner_text('#pname') == 'Han Lap')
    ok('no JavaScript errors', not errs, errs[:1]); ctx.close()

    print('\n3. All fixtures loaded by the real page (isolated contexts)')
    idx = json.loads((FIX / 'index.json').read_text(encoding='utf8'))
    ids = [f['id'] for f in idx]
    ok('index.json lists 16 fixtures including f16', len(idx) == 16 and 'f16-pending-event-numeric-string' in ids, '(%d)' % len(idx))
    for f in idx:
        text = (FIX / f['file']).read_text(encoding='utf8'); E = f['expect']
        try: fobj = json.loads(text)
        except Exception: fobj = None
        ctx, pg, errs = new_page(browser, (f['key'], text), freeze=True)
        print('  ' + f['id'])
        ok('    loads without a JavaScript error', not errs, errs[:1])
        if E.get('newGame'):
            ok('    rejected: new game on the choose screen', pg.evaluate('S.rolling===true&&S.realm===0&&S.gen===1') and pg.is_visible('#roll'))
        else:
            for k, v in E.get('fields', {}).items():
                got = pg.evaluate('S.ev==null' if (k == 'ev' and v is None) else 'S["%s"]' % k)
                ok('    field %s = %s' % (k, json.dumps(v)), got is True if (k == 'ev' and v is None) else got == v, '(got %s)' % json.dumps(got))
            if E.get('pendingEvent') in (True, 'string-index'):
                ok('    pending event overlay is visible with the right title', pg.is_visible('#ev') and pg.inner_text('#evT') == pg.evaluate('EV[S.ev].t'))
                n = pg.locator('#evO button').count()
                clicked = False
                for j in range(n):
                    if not pg.locator('#evO button').nth(j).is_disabled():
                        pg.locator('#evO button').nth(j).click(); pg.wait_for_timeout(200); clicked = True; break
                ok('    choosing an option resolves it and hides the overlay', clicked and pg.evaluate('S.ev==null') and not pg.is_visible('#ev'))
            elif E.get('pendingEvent') is False:
                ok('    the unresolvable pending event was dropped', pg.evaluate('S.ev==null'))
            if E.get('saved') and fobj:
                label = 'Tiếp tục: %s (%s, %d tuổi%s)' % (fobj['name'], REALMS[fobj['realm']], fobj['m'] // 12, ', đã hết kiếp' if fobj.get('dead') else '')
                ok('    "Tiep tuc" label is right', pg.evaluate('document.getElementById("rCont").textContent') == label)
            if E.get('extraKeys'):
                stored = pg.evaluate('JSON.parse(localStorage.getItem("%s"))' % K2)
                ok('    unknown fields survive load and the page\'s own save', all(stored.get(k) == fobj[k] and pg.evaluate('S["%s"]' % k) == fobj[k] for k in E['extraKeys']))
            if E.get('reborn'):
                ok('    dead save offers reincarnation', 'luân hồi' in pg.inner_text('#bBreak'))
                pg.click('#bBreak'); pg.wait_for_timeout(400)
                ok('    reincarnating opens the choose screen with generation +1', pg.is_visible('#roll') and pg.evaluate('S.gen') == fobj.get('gen', 1) + 1)
        ok('    still no JavaScript error after the checks', not errs, errs[:1]); ctx.close()

    print('\n4. Every option of all 17 legacy choice events, clicked through the real overlay')
    ctx, pg, errs = new_page(browser); start_game(pg)
    n_ev = pg.evaluate('EV.length'); bad = []; clicks = 0
    for i in range(n_ev):
        n_opt = pg.evaluate('EV[%d].o.length' % i)
        for j in range(n_opt):
            pg.evaluate(BASE + "S.realm=3;S.life=LIFE[3];S.m=300*12;S.qi=need()*0.5;S.stone=60;S.heal=2;S.pill=2;S.herb=6;S.hqs=6;S.hurt=2;S.ev=%d;render()" % i)
            btn = pg.locator('#evO button').nth(j)
            if btn.count() == 0: bad.append('%d.%d no button' % (i, j)); continue
            if btn.is_disabled(): continue
            btn.click(); pg.wait_for_timeout(60); clicks += 1
            st = pg.evaluate('({ev:S.ev==null,hid:document.getElementById("ev").hidden,fin:Number.isFinite(S.qi)&&S.qi>=0,dead:S.dead})')
            if not (st['ev'] and st['hid'] and st['fin'] and not st['dead']): bad.append('%d.%d %s' % (i, j, st))
    ok('%d option buttons clicked: each resolves the event, hides the overlay, keeps a valid state, does not kill' % clicks, not bad and clicks >= 30, bad[:2])
    ok('no JavaScript errors during all clicks', not errs, errs[:1]); ctx.close()

    print('\n5. Core gameplay in the real page')
    ctx, pg, errs = new_page(browser); start_game(pg)
    pg.evaluate(BASE + "S.realm=3;S.qi=0;S.pill=2;S.heal=1;S.herb=5;S.hqs=5;S.stone=7;S.bdp={3:1};render()")
    pg.click('#bBag'); pg.wait_for_timeout(150)
    ok('bag opens with the pills', pg.is_visible('#bag') and 'Tụ Linh Đan' in pg.inner_text('#bagl'))
    q0 = pg.evaluate('S.qi'); pg.locator('.bagr', has_text='Tụ Linh Đan').locator('button').click(); pg.wait_for_timeout(120)
    ok('a Tu Linh Dan used from the bag adds 15% of the bar', abs(pg.evaluate('S.qi') - q0 - pg.evaluate('Math.floor(need()*0.15)')) < 1)
    pg.evaluate("S.heal=2;S.fails=2;S.hurt=0;renderBag()"); pg.locator('.bagr', has_text='Hồi Thương Đan').locator('button').click(); pg.wait_for_timeout(120)
    ok('Hoi Thuong Dan from the bag calms the mind (fails 2 -> 1): existing legacy behavior', pg.evaluate('S.fails') == 1)
    pg.click('#bag button.close'); pg.wait_for_timeout(150)
    pg.evaluate(BASE + "S.realm=1;S.herb=0;S.hqs=0;render()"); pg.click('#bPlant')
    pg.wait_for_selector('#fxres', state='visible', timeout=15000); ok('Thuc linh thao: animation then result card, +2 herbs', pg.evaluate('S.herb') == 2); pg.click('#fxok')
    pg.evaluate(BASE + "S.realm=1;S.herb=5;S.hqs=5;render()"); pg.click('#bAlch')
    pg.wait_for_selector('#fxres', state='visible', timeout=15000); ok('Luyen dan: result card appears, herbs spent', pg.evaluate('S.herb') == 2); pg.click('#fxok')
    pg.evaluate(BASE + "S.realm=1;S.qi=0;S.life=1e9;render()")
    ok('retreat buttons from Truc Co: 5-year and 10-year', pg.is_visible('#bYear10') and '5 năm' in pg.inner_text('#bYear'))
    pg.evaluate(BASE + "S.realm=4;S.qi=0;S.life=Math.floor(S.m/12)+8;render()"); pg.click('#bYear10'); pg.wait_for_timeout(150)
    ok('red-warning dialog when 10 years of life or less remain', pg.is_visible('#cf')); pg.click('#cfn')
    pg.evaluate(BASE + "S.realm=0;S.qi=need();S.bdp={0:1};S.boost=0;render()"); pg.evaluate('Math.random=()=>0'); pg.click('#bBreak'); pg.wait_for_timeout(600)
    ok('breakthrough shows the lightning overlay', pg.is_visible('#tribu'))
    pg.wait_for_selector('#fxres', state='visible', timeout=30000); pg.evaluate('Math.random=()=>0.5')
    ok('...then the result card; realm 0 -> 1; the breakthrough pill was consumed', pg.evaluate('S.realm') == 1 and (pg.evaluate('S.bdp[0]||0') == 0)); pg.click('#fxok')
    pg.evaluate(BASE + "S.realm=1;S.fails=2;S.qi=need();S.bdp={1:1};S.boost=1;render()"); pg.evaluate('Math.random=()=>0.9999'); pg.click('#bBreak')
    pg.wait_for_selector('#fxres', state='visible', timeout=30000); pg.evaluate('Math.random=()=>0.5')
    ok('3rd consecutive failure ends the character and shows the death card (existing legacy rule)', pg.evaluate('S.dead') is True and pg.evaluate('S.fails') == 3)
    ok('no JavaScript errors in the whole session', not errs, errs[:1]); ctx.close()

    print('\n6. Exploration button, F5 persistence and a corrupt save, in the real page')
    ctx, pg, errs = new_page(browser); start_game(pg)
    pg.evaluate(BASE + "S.realm=2;render()")
    for _ in range(3):
        pg.click('#bExp'); pg.wait_for_timeout(300)
        if pg.is_visible('#fxres'): pg.click('#fxok'); pg.wait_for_timeout(100)
        if pg.is_visible('#ev'):
            pg.locator('#evO button').last.click(); pg.wait_for_timeout(150)
            if pg.is_visible('#fxres'): pg.click('#fxok')
        pg.evaluate("fxBusy=false;document.getElementById('fx').hidden=true;S.ev=null")
    ok('Tham hiem clicked 3 times (cards and events resolved) without a JavaScript error', not errs, errs[:1])
    pg.evaluate(BASE + "S.realm=2;S.stone=33;S.herb=6;S.name='Han Lap';save()"); pg.reload(); pg.wait_for_timeout(500)
    ok('F5 keeps the game (realm, stone, herb, name)', pg.evaluate('[S.realm,S.stone,S.herb,S.name]') == [2, 33, 6, 'Han Lap'] and not pg.is_visible('#roll'))
    ok('no JavaScript errors after F5', not errs, errs[:1]); ctx.close()
    ctx, pg, errs = new_page(browser, (K2, '{bad json'))
    ok('a corrupt save falls back to a new game with no error', pg.is_visible('#roll') and not errs, errs[:1]); ctx.close()

    print('\n7. Phase 1 Event Engine in the real page (?events=v2)')
    ctx = browser.new_context(viewport={'width': 420, 'height': 900})
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    pg.goto(URL + '?events=v2'); pg.wait_for_timeout(400)
    start_game(pg)
    ok('?events=v2 enables EventEngine', pg.evaluate('EventEngine.isEnabled()===true'))
    pg.evaluate(BASE + "S.realm=2;S.stone=0;S.ee.pending='ee_dao_scroll';render()")
    ok('EventEngine event renders in #ev and disables stone-gated choice when stone=0',
       pg.is_visible('#ev') and pg.locator('#evO button').nth(1).is_disabled())
    pg.locator('#evO button').nth(0).click(); pg.wait_for_timeout(150)
    ok('clicking enabled EventEngine choice resolves event and records history',
       (not pg.is_visible('#ev')) and pg.evaluate("S.ee.pending===null && S.ee.history['ee_dao_scroll'].count===1"))
    pg.reload(); pg.wait_for_timeout(400)
    ok('F5 with ?events=v2 persists EventEngine history',
       pg.evaluate("S.ee && S.ee.history['ee_dao_scroll'].count===1") and not errs, errs[:1])
    ctx.close()

    browser.close()

n_ok = sum(results); n_fail = len(results) - n_ok
print('\nbrowser regression: %d passed, %d failed' % (n_ok, n_fail))
sys.exit(1 if n_fail else 0)
