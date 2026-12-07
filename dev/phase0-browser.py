"""Phase 0 real-browser checks. Uses the existing Playwright and Chromium."""
import json
import pathlib
import sys
import tempfile
from playwright.sync_api import sync_playwright

DEV = pathlib.Path(__file__).resolve().parent
URL = (DEV.parent / 'index.html').as_uri()
KEY = 'tutien_save_v2'
counts = dict(PASS=0, FAIL=0, BLOCKED=0, **{'NOT RUN': 0})


def check(name, run):
    try:
        detail = run()
        status = 'PASS'
    except Exception as exc:
        import traceback
        detail = traceback.format_exc(limit=3)
        status = 'FAIL'
    counts[status] += 1
    print(f'[{status}] {name}' + (f' | {detail}' if detail else ''), flush=True)


def page(context, viewport=None, stored=None):
    pg = context.new_page()
    if viewport:
        pg.set_viewport_size(dict(width=viewport[0], height=viewport[1]))
    errors = []
    pg.on('pageerror', lambda err: errors.append(str(err)))
    pg.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
    # Keep runs offline. The stylesheet is stubbed so its console/network behavior is outside scope.
    pg.route('https://fonts.googleapis.com/**', lambda route: route.fulfill(body='', content_type='text/css'))
    pg.add_init_script("Math.random=()=>0.48")
    if stored is not None:
        pg.add_init_script(f"localStorage.setItem({json.dumps(KEY)}, {json.dumps(stored)})")
    pg.goto(URL, wait_until='load')
    pg.set_default_timeout(2200)
    return pg, errors


def start(pg):
    pg.locator('#rAuto').click()
    pg.locator('#nameIn').fill('Kiểm thử Phase 0')
    pg.locator('#nameIn').press('Enter')
    assert pg.locator('#roll').is_hidden()
    pg.evaluate('stopAuto(); S.evT=1e9; S.pT=1e9')


def visual(browser, width, height):
    with browser.new_context(viewport=dict(width=width, height=height), reduced_motion='no-preference') as ctx:
        pg, errors = page(ctx)
        assert pg.locator('#emptySlot').is_visible() and pg.locator('#continueGame').is_hidden()
        assert pg.locator('#rGo').is_disabled()
        assert not pg.evaluate('document.documentElement.scrollWidth > innerWidth')
        start(pg)
        assert not pg.evaluate('document.documentElement.scrollWidth > innerWidth')
        assert pg.locator('#pname').inner_text() == 'Kiểm thử Phase 0'
        assert pg.locator('#emptyInventory').is_visible()
        for button in ('bCult', 'bYear', 'bExp', 'bPlant', 'bAlch'):
            if button == 'bAlch':
                pg.evaluate('S.herb=5; S.hqs=5; render()')
            pg.locator('#' + button).click()
            if button == 'bAlch':
                pg.locator('#cfy').click()
            if button == 'bYear':
                assert pg.locator('#activityToast').inner_text()
            elif button != 'bCult':
                pg.locator('#fxres').wait_for(state='visible', timeout=6000)
                assert pg.locator('#fxl').inner_text()
                assert pg.locator('#fxim').evaluate("(im)=>im.decode().then(()=>im.naturalWidth>0)")
                assert pg.locator('#fxim').evaluate("(im)=>im.getBoundingClientRect().right <= innerWidth")
                pg.locator('#fxok').click()
            pg.evaluate('stopAuto()')
            if pg.locator('#ev').is_visible():
                assert pg.evaluate('document.querySelector("main").inert')
                pg.locator('#evO button:enabled').first.click()
                pg.evaluate('stopAuto()')
        pg.locator('#bBag').click()
        assert pg.locator('#bag').is_visible()
        assert pg.evaluate('document.querySelector("main").inert')
        pg.keyboard.press('Tab')
        assert pg.evaluate('$("bag").contains(document.activeElement)')
        pg.keyboard.press('Escape')
        assert pg.locator('#bag').is_hidden()
        assert pg.evaluate('document.activeElement.id') == 'bBag'
        assert not errors, errors
        return f'{width}x{height}, 5 activities, bag, keyboard focus and decoded result images'


def saves(browser):
    fixture = DEV / 'fixtures'
    for source, visible in [('f10-corrupt-json.txt', False), ('f11-invalid-realm.json', False),
                            ('f01-choose-screen.json', False), ('f08-dead-pending-reincarnation.json', False),
                            ('f03-pending-event-numeric.json', True)]:
        with browser.new_context() as ctx:
            pg, errors = page(ctx, stored=(fixture / source).read_text(encoding='utf-8'))
            assert pg.locator('#continueGame').is_visible() == visible, source
            if visible:
                pg.locator('#continueGame').click()
                assert pg.locator('#ev').is_visible()
                pg.locator('#evO button:enabled').first.click()
                pg.evaluate('stopAuto()')
                assert pg.evaluate('S.ev===null')
            assert not errors, errors
    valid = json.loads((fixture / 'f02-early-life.json').read_text(encoding='utf-8'))
    del valid['name']
    with browser.new_context() as ctx:
        pg, errors = page(ctx, stored=json.dumps(valid))
        assert pg.locator('#roll').is_visible()
        assert pg.locator('#emptySlot').is_visible()
        assert pg.locator('#continueGame').is_hidden()
        assert not errors, errors


def reopen(chromium):
    with tempfile.TemporaryDirectory(prefix='phase0-profile-', dir=DEV) as profile:
        for opening in range(2):
            with chromium.launch_persistent_context(profile, headless=True, args=['--disable-background-networking']) as ctx:
                pg, errors = page(ctx)
                if opening == 0:
                    start(pg)
                    pg.evaluate("S.stone=42; save()")
                    pg.reload()
                pg.locator('#continueGame').click()
                assert pg.evaluate("S.stone===42 && S.name==='Kiểm thử Phase 0'")
                pg.evaluate("stopAuto(); $('backToMenu').click()")
                assert pg.locator('#continueGame').is_visible()
                assert not errors, errors


def missing_image(browser):
    with browser.new_context() as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.evaluate("IMG.bicanh='img/__phase0_missing__.jpg'; S.ev=EV.findIndex(e=>e.img==='bicanh'); render()")
        pg.wait_for_function("$('evim').src.endsWith($('evim').dataset.symbol) && $('evim').naturalWidth>0")
        assert pg.locator('#evim').is_visible()
        pg.evaluate("$('evim').src='img/__missing_symbol__.svg'")
        pg.wait_for_function("$('evim').complete && $('evim').naturalWidth===0")
        assert pg.locator('#evim').is_hidden()
        assert pg.locator('#evO button:enabled').count() > 0
        assert all('ERR_FILE_NOT_FOUND' in msg for msg in errors), errors


def breakthrough(browser):
    with browser.new_context(reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.evaluate('S.life=17; S.m=203; render()')
        pg.locator('#bYear').click()
        assert pg.locator('#cf').is_visible()
        pg.keyboard.press('Escape')
        pg.evaluate('stopAuto()')
        assert pg.locator('#cf').is_hidden() and pg.evaluate('S.m===203 && !S.dead')
        pg.evaluate('S.life=LIFE[0]; S.qi=need(); S.bdp={0:1}; render()')
        pg.locator('#bBreak').click()
        # Reduced motion resolves the tribulation immediately and preserves its outcome.
        assert pg.locator('#tribu').is_hidden()
        pg.locator('#fxres').wait_for(state='visible', timeout=10000)
        assert pg.evaluate('S.realm===1 && S.bdp[0]===0 && JSON.parse(localStorage.getItem(KEY)).realm===1')
        assert not errors, errors


def result_crop(browser):
    with browser.new_context(viewport=dict(width=720, height=420), reduced_motion='no-preference') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.locator('#bPlant').click()
        pg.locator('#fxres').wait_for(state='visible', timeout=6500)
        details = pg.locator('#fxim').evaluate("""async im=>{
          await im.decode();
          const {width,height}=im.getBoundingClientRect();
          const style=getComputedStyle(im);
          return {source:[im.naturalWidth,im.naturalHeight], bounds:[width,height], fit:style.objectFit};
        }""")
        assert not errors, errors
        natural, bounds = details['source'], details['bounds']
        crop = 1 - min(natural[0] / natural[1], bounds[0] / bounds[1]) / max(
            natural[0] / natural[1], bounds[0] / bounds[1])
        if details['fit'] == 'cover' and crop > .05:
            raise AssertionError(f'Ảnh được đánh dấu card:true mất {crop:.0%} một chiều ảnh | {details}')
        assert details['fit'] in ('contain', 'cover') and (details['fit'] == 'contain' or crop <= .05), details
        pg.locator('#fxok').click()
        pg.locator('#bYear').click()
        assert pg.locator('#fxim').evaluate("im=>getComputedStyle(im).objectFit") == 'cover'
        return json.dumps(details)


def cultivation_readability(browser):
    for width, scheme in [(1280, 'dark'), (360, 'dark'), (1280, 'light')]:
        with browser.new_context(viewport=dict(width=width, height=800), color_scheme=scheme, reduced_motion='no-preference') as ctx:
            pg, errors = page(ctx)
            start(pg)
            assert pg.locator('#inv').is_hidden()
            assert pg.locator('#recipeHint').inner_text() == 'Chưa có linh thảo để luyện đan.'
            buttons = pg.locator('.recipes button')
            assert buttons.count() == 3
            for b in buttons.all():
                assert b.is_disabled()
                assert b.locator('.recipe-meta').inner_text() == '3 linh thảo'
            assert pg.locator('#log').evaluate('(log)=>getComputedStyle(log).colorScheme') == scheme
            pg.evaluate("for(const c of ['g','b','y'])say('Kiểm tra màu nhật ký',c); render()")
            ratios = pg.evaluate("""() => {
              const lum=color=>color.match(/[\\d.]+/g).slice(0,3).map(Number).reduce((sum,n,i)=>{
                const v=n/255;
                return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
              },0);
              const contrast=(a,b)=>{
                const [x,y]=[lum(a),lum(b)].sort((a,b)=>b-a);
                return (x+.05)/(y+.05);
              };
              const log=$('log'), bg=getComputedStyle(log).backgroundColor;
              const journal=[...log.querySelectorAll('.g,.b,.y')].map(p=>contrast(getComputedStyle(p).color,bg));
              const primary=getComputedStyle($('bCult'));
              const button=primary.backgroundImage.match(/rgb\\([^)]+\\)/g).map(bg=>contrast(primary.color,bg));
              return [Math.min(...journal),Math.min(...button)];
            }""")
            assert len(ratios)==2 and all(ratio>=4.5 for ratio in ratios), (scheme, ratios)
            pg.evaluate('S.realm=1; S.herb=3; S.heal=1; render()')
            assert pg.locator('#inv .inv-chip').count() == 2
            assert pg.locator('#bAlch').is_enabled() and pg.locator('#bAlchB').is_disabled()
            assert 'Thiếu 2 linh thảo' in pg.locator('#recipeHint').inner_text()
            assert pg.evaluate("Array.from(document.querySelectorAll('.recipes button')).every(b=>b.clientWidth>=b.scrollWidth)")
            pg.evaluate('stopAuto(); globalThis.beforeAlchemy=[S.herb,S.m,S.alch]')
            pg.locator('#bAlchH').click()
            intuition = pg.locator('#cf')
            assert intuition.is_visible()
            assert intuition.get_by_text('Luyện đan — Hồi Thương Đan', exact=True).is_visible()
            assert 'Hồi Thương Đan' in intuition.inner_text()
            assert '%' in intuition.inner_text() and 'thành công' in intuition.inner_text() and 'thất bại' in intuition.inner_text()
            assert '3 linh thảo' in intuition.inner_text()
            pg.wait_for_timeout(450)
            assert pg.evaluate('JSON.stringify([S.herb,S.m,S.alch])===JSON.stringify(beforeAlchemy)')
            assert pg.evaluate('document.activeElement.id==="cfn"')
            intuition.get_by_role('button', name='Để sau').click()
            assert intuition.is_hidden()
            assert pg.evaluate('S.herb===3 && S.alch===0')
            assert pg.evaluate('document.activeElement.id==="bAlchH"')
            if width == 1280 and scheme == 'dark':
                for draw, outcome in [(.2, 'Luyện đan thành công'), (.99, 'Luyện đan thất bại')]:
                    pg.evaluate(f'Math.random=()=>{draw}; stopAuto(); S.herb=3; S.hqs=3; render()')
                    pg.locator('#bAlch').click()
                    assert pg.evaluate('S.herb===3')
                    intuition.get_by_role('button', name='Khai lò').click()
                    assert pg.evaluate('S.herb===0')
                    pg.locator('#fxres').wait_for(state='visible', timeout=6500)
                    assert outcome in pg.locator('#fxt').inner_text()
                    pg.locator('#fxok').click()
            assert not errors, errors


def retreat_controls(browser):
    samples = []
    for width, scheme in [(1280, 'light'), (1280, 'dark'), (360, 'dark')]:
        with browser.new_context(viewport=dict(width=width, height=800), color_scheme=scheme) as ctx:
            pg, errors = page(ctx)
            start(pg)
            short = pg.locator('#bYear')
            long = pg.locator('#bYear10')
            assert long.is_hidden()
            layout = pg.evaluate("""() => {
              const short=$('bYear'), parent=short.parentElement;
              const style=getComputedStyle(short);
              const sample=document.createElement('span');
              sample.style.color='var(--panel)';
              parent.appendChild(sample);
              const panelColor=getComputedStyle(sample).color;
              sample.remove();
              const channel=n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4;
              const light=color=>color.match(/[\\d.]+/g).slice(0,3).map(n=>channel(Number(n)/255))
                .reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
              const contrast=(a,b)=>{
                const [x,y]=[light(a),light(b)].sort((a,b)=>b-a);
                return (x+.05)/(y+.05);
              };
              return {
                width:short.getBoundingClientRect().width, row:parent.getBoundingClientRect().width,
                text:contrast(style.color,style.backgroundColor),
                border:contrast(style.borderTopColor,panelColor)
              };
            }""")
            assert abs(layout['width'] - layout['row']) <= 1 and layout['text'] >= 4.5 and layout['border'] >= 3, (scheme, width, layout)
            samples.append({'scheme':scheme,'width':width,'text':round(layout['text'],2),'border':round(layout['border'],2)})
            short.click()
            assert pg.locator('#fxres').is_visible()
            pg.locator('#fxok').click()
            pg.evaluate('stopAuto(); S.realm=1; render()')
            assert long.is_visible()
            if width >= 720:
                first, second = short.bounding_box(), long.bounding_box()
                assert abs(first['y'] - second['y']) <= 1 and second['x'] > first['x']
            else:
                assert long.bounding_box()['y'] > short.bounding_box()['y']
            assert not errors, errors
    return json.dumps(samples)


def phase3_ui(browser, width, height):
    with browser.new_context(viewport=dict(width=width, height=height), reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.evaluate("""S.stone=0; S.pill=1; S.herb=3; S.hqs=6; S.ee.items.mysterySeed=1;
          S.ee.statuses.clear_flow={source:'ee_closed_smooth',until:S.m+4}; render()""")
        assert 'Còn 4 tháng' in pg.locator('#eventStatuses').inner_text()
        status_text = pg.locator('#eventStatuses').inner_text()
        assert 'Nguồn: Công pháp vận hành thông suốt' in status_text, status_text
        pg.locator('#bBag').click()
        assert pg.locator('.bag-category').all_text_contents() == ['Tài nguyên','Nguyên liệu','Đan dược','Vật phẩm cơ duyên']
        pill = pg.locator('.bagr', has_text='Tụ Linh Đan')
        assert 'x1' in pill.inner_text()
        assert pill.locator('img').evaluate('im=>im.decode().then(()=>im.naturalWidth===128)')
        pill.get_by_role('button').click()
        assert 'x0' in pill.inner_text()
        assert pg.evaluate('document.activeElement.id==="bCloseBag"')
        assert 'Vật phẩm duy nhất' in pg.locator('.bagr', has_text='Hạt giống bí ẩn').inner_text()
        pg.keyboard.press('Escape')
        pg.evaluate("""stopAuto(); S.realm=1; S.ee.pending='ee_explore_dispute'; S.ee.pendingActivity='explore';
          fxCard({img:'thamhiem',lines:['Tìm thấy dấu vết trong rừng.']});""")
        assert 'cơ duyên đang chờ' in pg.locator('#fxl').inner_text()
        pg.locator('#fxok').click()
        help_choice = pg.locator('#evO button', has_text='Giúp một bên')
        assert help_choice.is_disabled()
        assert 'Tốn 1 linh thạch' in help_choice.inner_text()
        assert 'Nhận 2 linh thạch' in help_choice.inner_text()
        pg.evaluate('S.stone=1; render()')
        help_choice.click()
        assert pg.evaluate('S.stone===2 && S.ee.history.ee_explore_dispute.count===1')
        pg.evaluate("stopAuto(); S.realm=2; S.ee.pending='ee_explore_rare'; S.ee.pendingActivity='explore'; render();")
        assert pg.locator('#evim').evaluate('im=>im.decode().then(()=>im.naturalWidth>0)')
        assert pg.locator('#evim').is_visible()
        assert 'Thành công' in pg.locator('#evO button', has_text='Vào bí cảnh').first.inner_text()
        assert pg.evaluate("!Array.from(document.querySelectorAll('#evO button')).some(b=>b.scrollWidth>b.clientWidth)")
        pg.locator('#evO button', has_text='Không vào').click()
        assert pg.locator('#ev').is_hidden()
        assert not errors, errors


def character_portrait(browser):
    with browser.new_context(viewport=dict(width=360, height=740)) as ctx:
        pg, errors = page(ctx)
        portrait = pg.locator('#profilePortrait')

        def assert_portrait(asset):
            assert portrait.get_attribute('src') == 'img/' + asset
            assert portrait.evaluate('async image => {await image.decode(); return image.naturalWidth > 0}')

        assert not pg.evaluate('document.documentElement.scrollWidth > innerWidth')
        female = pg.get_by_role('radio', name='Nữ', exact=True)
        assert not female.is_checked()
        assert not pg.get_by_role('radio', name='Nam', exact=True).is_checked()
        assert all(label.bounding_box()['height'] >= 44 for label in pg.locator('.character-gender-options label').all())
        female.focus()
        pg.keyboard.press('Space')
        assert female.is_checked()
        start(pg)
        assert_portrait('nu-dao-si.jpg')
        assert 'Năm 16 tuổi' in pg.locator('#log').inner_text()
        assert pg.evaluate("JSON.parse(localStorage.getItem(KEY)).gender") == 'female'
        pg.reload()
        pg.locator('#continueGame').click()
        assert_portrait('nu-dao-si.jpg')
        pg.evaluate('stopAuto(); reborn()')
        assert female.is_checked()
        pg.get_by_role('radio', name='Nam', exact=True).check()
        start(pg)
        assert_portrait('dao-si.jpg')
        assert pg.evaluate("JSON.parse(localStorage.getItem(KEY)).gender") == 'male'

        pg.evaluate("""() => {
          const legacy = JSON.parse(localStorage.getItem(KEY));
          delete legacy.gender;
          legacy.log = [{t:legacy.name + ' là thiếu niên 16 tuổi, sinh ra với Linh căn.',c:'y'}];
          localStorage.setItem(KEY, JSON.stringify(legacy));
          showMenu();
        }""")
        pg.locator('#continueGame').click()
        assert_portrait('mountain-retreat.webp')
        assert 'thiếu niên' not in pg.locator('#log').inner_text()
        assert not errors, errors


def narrative_and_art(browser):
    with browser.new_context(viewport=dict(width=360, height=740), reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.evaluate("""S.heal=1; S.ee.pending='ee_explore_rogue_cultivator';
            S.ee.pendingActivity='explore'; render()""")
        assert 'nữ tán tu áo xám' in pg.locator('#evDesc').inner_text()
        pg.get_by_role('button', name='Cứu giúp (tốn 1 Hồi Thương Đan)', exact=False).click()
        assert pg.evaluate('[S.heal,S.stone]') == [0,2]
        assert 'Tống Vân' in pg.locator('#log').inner_text()
        pg.evaluate("""stopAuto(); S.ee.pending='ee_rescue_friend';
            S.ee.pendingActivity='general'; render()""")
        assert 'kết bạn luận đạo' in pg.locator('#evDesc').inner_text()
        pg.get_by_role('button', name='Chấp nhận làm bạn đạo', exact=False).click()
        assert pg.evaluate("S.stone===3 && S.ee.queue.includes('ee_rescue_secret')")
        pg.evaluate('stopAuto()')
        pg.locator('#bYear').click()
        assert pg.locator('#fxim').get_attribute('src') == 'img/retreat-cave.webp'
        assert pg.evaluate("""async () => {
          const paths = {bequan:'retreat-cave.webp',fail:'alchemy-embers.webp',kyngo:'hidden-relic.webp'};
          return (await Promise.all(Object.entries(paths).map(async ([key,path]) => {
            const image = new Image(); image.src = IMG[key]; await image.decode();
            return IMG[key] === 'img/' + path && image.naturalWidth === 640;
          }))).every(Boolean);
        }""")
        assert not errors, errors


def stability_controls(browser):
    with browser.new_context(viewport=dict(width=375, height=780), color_scheme='dark', reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.locator('#bAuto').click()
        pg.evaluate('S.realm=4; S.m=240; S.life=2100; S.qi=0; render()')
        pg.wait_for_timeout(550)
        assert pg.evaluate('S.paused && S.m===240 && auto===null')
        assert 'tuổi đứng yên' in pg.locator('#autoDetail').inner_text()

        settings = pg.locator('#settingsControl')
        settings.click()
        assert pg.locator('#gameSettings').get_attribute('open') is not None
        pg.keyboard.press('Escape')
        assert pg.locator('#gameSettings').get_attribute('open') is None
        assert settings.evaluate('e=>e===document.activeElement')
        settings.click()
        pg.locator('.masthead h1').click()
        assert pg.locator('#gameSettings').get_attribute('open') is None

        pg.evaluate('S.qi=need(); S.stone=1; S.insightRealm=S.realm; render(); startAuto()')
        pg.wait_for_timeout(550)
        assert pg.evaluate('S.m===240 && auto===null')
        assert pg.locator('#bBreak').is_disabled()
        assert 'thiếu' in pg.locator('#prepCost').inner_text().lower()
        assert 'có 1' in pg.locator('#trialFormation').inner_text()
        assert pg.locator('#trialExplore').is_visible()
        assert pg.locator('#trialAlchemy').is_visible()
        assert pg.locator('#qi').get_attribute('title').endswith('1.944.000 / 1.944.000')
        assert '1,94' in pg.locator('#qi').inner_text()
        nav = pg.locator('#mobileActions')
        assert nav.is_visible()
        assert all(link.bounding_box()['height'] >= 44 for link in nav.locator('a').all())
        assert pg.evaluate('document.documentElement.scrollWidth===innerWidth')
        pg.locator('#mobileTrial').click()
        assert pg.evaluate("location.hash==='#trialPanel' && $('trialPanel').getBoundingClientRect().top<innerHeight")
        pg.locator('#expandJournal').click()
        assert pg.locator('#expandJournal').get_attribute('aria-expanded') == 'true'
        assert pg.locator('#journalDialog').is_visible()
        assert pg.locator('#readerLog').is_visible()
        assert pg.locator('#readerLog').inner_text() == pg.locator('#log').inner_text()
        pg.locator('#closeJournal').click()
        assert pg.locator('#journalDialog').is_hidden()
        assert pg.locator('#expandJournal').get_attribute('aria-expanded') == 'false'
        text_contrast = pg.evaluate("""() => {
          const luminance=rgb=>rgb.match(/[\\d.]+/g).slice(0,3).map(n=>Number(n)/255)
            .map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((s,n,i)=>s+n*[.2126,.7152,.0722][i],0);
          const color=(sel,property)=>luminance(getComputedStyle(document.querySelector(sel))[property]);
          return ['#bAlch','#gameSettings .settings-popover'].map((sel,i)=>{
            const fg=color(i?'#reduceFxHint':'#bAlchMeta','color'),bg=color(sel,'backgroundColor');
            return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05);
          });
        }""")
        assert min(text_contrast) >= 4.5, text_contrast
        assert not errors, errors
        return f'375 px · contrast {[round(n,2) for n in text_contrast]}'


def stability_layout(browser):
    for width, theme in ((320, 'light'), (1440, 'dark')):
        with browser.new_context(viewport=dict(width=width, height=850)) as ctx:
            pg, errors = page(ctx)
            start(pg)
            pg.locator('#settingsControl').click()
            pg.locator('#themeChoice').select_option(theme)
            pg.keyboard.press('Escape')
            assert pg.locator('html').get_attribute('data-theme') == theme
            pg.evaluate("""S.paused=true;
              S.log=Array.from({length:35},(_,i)=>({t:'Dòng ghi chép '+(i+1),c:'g',kind:'cultivation'}));
              render()""")
            pg.locator('#expandJournal').click()
            assert pg.locator('#log p').count() == 35
            last = pg.locator('#log p').last
            last.scroll_into_view_if_needed()
            assert last.evaluate('e=>{const box=e.getBoundingClientRect();return box.top>=0&&box.bottom<=innerHeight}'), (width, theme)
            assert pg.evaluate('document.documentElement.scrollWidth===innerWidth'), width
            assert not errors, errors


def alchemy_endings(browser):
    for ending,rolls in [('pill',[.1,.5]),('ash',[.99,.8]),('burst',[.99,.1]),('mixed',[.1,.5,.99,.8])]:
        with browser.new_context(reduced_motion='no-preference') as ctx:
            pg,errors=page(ctx)
            start(pg)
            pg.evaluate('S.herb=S.hqs=6;render()')
            if ending=='mixed': pg.locator('#alchemyBatch').select_option('5')
            pg.locator('#bAlch').click()
            # Feed only the alchemy rolls. Time advancement uses the regular fixture RNG.
            pg.evaluate("""rolls=>{const original=alchemyOnce;alchemyOnce=(kind)=>{
              const fixed=rolls.splice(0,2),previous=Math.random;
              Math.random=()=>fixed.shift()??.48;
              try{return original(kind)}finally{Math.random=previous}
            }}""",rolls)
            pg.locator('#cfy').click()
            if ending=='mixed':
                pg.wait_for_function("$('batchDialog').dataset.phase==='finished'",timeout=5000)
                assert pg.locator('#batchDialog').get_attribute('data-outcome') == 'mixed'
                assert pg.locator('#batchProgress').inner_text().endswith('2/2 lần')
                assert pg.locator('#batchWin').inner_text().startswith('1 lần')
                assert pg.locator('#batchLoss').inner_text().startswith('1 lần')
                pg.locator('#batchEnd').click()
                assert pg.locator('#batchDialog').is_hidden()
                assert not errors,errors
                continue
            pg.locator('#fxart .cine[data-ending="'+ending+'"]').wait_for(timeout=5000)
            assert pg.locator('#fxart .cin-floor, #fxart .cin-energy').count()==0
            assert pg.locator('#fxart img').evaluate_all('imgs=>Promise.all(imgs.map(i=>i.decode())).then(()=>imgs.every(i=>i.naturalWidth>0))')
            if ending=='burst': pg.keyboard.press('Escape')
            pg.locator('#fxres').wait_for(state='visible',timeout=5200)
            assert not errors,errors


def batch_plant_fx(browser):
    with browser.new_context(reduced_motion='no-preference') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.locator('#bPlantBatch').click()
        assert pg.locator('#fxart .forage').is_visible()
        assert pg.locator('#fxart .cin-floor, #fxart .cin-energy').count()==0
        pg.locator('#fxres').wait_for(state='visible',timeout=5000)
        assert pg.locator('#fxt').inner_text() == 'Thu gom dược liệu'
        assert '5 gốc linh thảo chung' in pg.locator('#fxl').inner_text()
        pg.locator('#fxok').click()
        assert pg.evaluate('S.herb===5 && S.m===197') and not errors


def recipe_layout(browser):
    for width,height in [(1912,948),(390,844)]:
        with browser.new_context(viewport=dict(width=width,height=height),color_scheme='light' if width==390 else 'dark') as ctx:
            pg, errors = page(ctx)
            start(pg)
            pg.evaluate('S.herb=S.hqs=40;render()')
            for button,asset in [('bAlchH','heal.jpg'),('bAlch','qi.jpg'),('bAlchB','break.jpg')]:
                pg.locator('#'+button).click()
                assert asset in pg.locator('#cfTitle').evaluate("e=>getComputedStyle(e,'::before').backgroundImage")
                pg.locator('#cfn').click()
            pg.evaluate("fxCard({img:'ltTruong',card:true,title:'Thu hoạch'})")
            box=pg.locator('#fxim').evaluate("async i=>{await i.decode();return i.getBoundingClientRect().toJSON()}")
            assert box['width']>=(520 if width>1100 else 300)
            assert pg.locator('#fxok').bounding_box()['y']<height
            if width>1100:
                pg.locator('#fxok').click()
                pg.evaluate("stopAuto(); S.realm=1;S.qi=2945;S.life=250;S.herb=38;S.heal=1;S.m=744;for(let i=0;i<20;i++)say('Nghe tin một tông môn bị diệt môn.','g');render()")
                bounds=pg.evaluate("""()=>({page:document.scrollingElement.scrollHeight,view:innerHeight,
                    tools:document.querySelector('.trial-tools').getBoundingClientRect().bottom,
                    right:document.querySelector('.col-right').getBoundingClientRect().bottom})""")
                pg.screenshot(path=str(DEV/'results'/'local'/'v241-recipe-layout-debug.png'),full_page=True)
                assert bounds['page']<=height+1 and bounds['tools']<=height and bounds['tools']<=bounds['right']+1,bounds
                assert pg.locator('.col-right').evaluate("e=>getComputedStyle(e).overflowY==='auto'")
                pg.evaluate("S.realm=2;S.qi=need();S.bdp={};S.boost=0;S.stone=3;S.herb=46;S.pill=4;S.heal=3;render()")
                assert pg.locator('#trialExplore').is_visible() and pg.locator('#trialAlchemy').is_visible()
                pg.locator('#trialAlchemy').click()
                assert pg.locator('#cfTitle').inner_text()=='Luyện đan — Ngưng Anh Đan'
                pg.locator('#cfn').click()
                pg.locator('#trialExplore').click()
                pg.locator('#fxok').click()
                panel=pg.locator('#trialPanel')
                sizes=panel.evaluate('e=>[e.scrollHeight,e.clientHeight]')
                assert sizes[0]<=sizes[1]+1,sizes
                assert pg.locator('.profile .stat').first.bounding_box()['height']<100
            assert not errors,errors


def stability_actions(browser):
    with browser.new_context(viewport=dict(width=800, height=900), reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.locator('#bAuto').click()
        pg.locator('#bPlant').click()
        assert pg.locator('#fx').is_hidden()
        toast = pg.locator('#activityToast').inner_text()
        assert '1 gốc linh thảo chung · Hạ phẩm · 1 tháng' in toast, toast
        assert pg.evaluate('[S.herb,S.m]') == [1,193]
        pg.evaluate("LinhDuoc.stock(S,'thanh-nguyen',1000,3); render()")
        assert '2 loại phẩm chất' in pg.locator('#inv').inner_text(), pg.locator('#inv').inner_text()
        pg.locator('#bPlantBatch').click()
        assert pg.evaluate('[S.herb,S.m]') == [7,198], pg.evaluate('[S.herb,S.m,S.paused]')
        pg.evaluate('LinhDuoc.addGeneric(S,5,0); render()')
        assert pg.evaluate('S.herb') == 12
        pg.locator('#alchemyBatch').select_option('5')
        pg.locator('#bAlch').click()
        assert 'Chỉ đủ nguyên liệu đã chọn cho 4 lần' in pg.locator('#cft').inner_text(), pg.locator('#cft').inner_text()
        assert pg.locator('#cfn').evaluate('e=>e===document.activeElement'), pg.evaluate('document.activeElement.id')
        pg.keyboard.press('Escape')
        assert pg.evaluate('S.herb===12')
        pg.locator('#bAlch').click()
        pg.locator('#cfy').click()
        assert pg.locator('#fx').is_hidden()
        assert pg.evaluate('[S.herb,S.alch,S.m]') == [0,4,206], pg.evaluate('[S.herb,S.alch,S.m]')
        assert pg.locator('#batchDialog').get_attribute('data-phase') == 'finished'
        assert '4/4 lần' in pg.locator('#batchProgress').inner_text()
        pg.locator('#batchEnd').click()
        assert pg.locator('#batchDialog').is_hidden()
        pg.evaluate("S.ee.pending='ee_explore_rogue_cultivator'; S.ee.pendingActivity='explore'; render()")
        locked = pg.locator('#evO button').first
        assert locked.is_disabled()
        assert 'Thiếu 1 Hồi Thương Đan' in locked.inner_text(), locked.inner_text()
        assert 'Không đổi chỉ số' in pg.locator('#evO').inner_text(), pg.locator('#evO').inner_text()
        pg.evaluate("EventEngine.clearPending(S); S.ev=0; render()")
        assert pg.locator('#evT').inner_text() == 'Linh dược vách đá'
        assert 'yêu thú' in pg.locator('#evDesc').inner_text()
        pg.emulate_media(reduced_motion='no-preference')
        pg.evaluate("S.ev=null; S.herb=3; S.hqs=3; Math.random=()=>.2; render()")
        pg.locator('#alchemyBatch').select_option('1')
        pg.locator('#bAlch').click()
        pg.locator('#cfy').click()
        pg.locator('#fxres').wait_for(state='visible',timeout=6500)
        assert 'Phẩm chất: Trung phẩm' in pg.locator('#fxl').inner_text()
        pg.keyboard.press('Escape')
        assert pg.locator('#fx').is_hidden()
        assert not errors, errors


def v241_flow(browser):
    with browser.new_context(viewport=dict(width=1280, height=800), reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.evaluate('S.paused=false; startAuto()')
        assert pg.evaluate('auto!==null && !S.paused')
        pg.locator('#openGarden').click()
        assert pg.evaluate('gardenOpen && auto===null')
        pg.locator('#closeGarden').click()
        assert pg.evaluate('!gardenOpen && auto!==null')
        pg.locator('#ddOpen').click()
        assert pg.evaluate("!$('ddPanel').hidden && auto===null")
        pg.locator('#ddClose').click()
        assert pg.evaluate("$('ddPanel').hidden && auto!==null")
        pg.evaluate('startAuto(); startAuto()')
        assert pg.evaluate('auto!==null')
        pg.locator('#bAuto').click()
        assert pg.evaluate('S.paused && auto===null')
        for opener, closer in (('openGarden','closeGarden'),('ddOpen','ddClose')):
            pg.locator('#'+opener).click()
            pg.locator('#'+closer).click()
            assert pg.evaluate('S.paused && auto===null'), opener
        pg.evaluate("S.ev=0; render()")
        assert pg.locator('#ev').is_visible()
        pg.locator('#evO button:enabled').first.click()
        assert pg.evaluate('S.paused && auto===null && S.ev===null')
        pg.locator('#bAuto').click()
        assert pg.evaluate('!S.paused && auto!==null')
        pg.evaluate('stopAuto()')
        assert not errors, errors


def v241_responsive(browser):
    evidence = DEV / 'results' / 'local' / 'v241-responsive'
    evidence.mkdir(parents=True, exist_ok=True)
    sizes = [(1024,768),(1280,800),(1920,1080),(375,812),(390,844)]
    for width,height in sizes:
        for theme in ('light','dark'):
            with browser.new_context(viewport=dict(width=width,height=height), reduced_motion='reduce') as ctx:
                pg, errors = page(ctx)
                start(pg)
                pg.locator('#settingsControl').click()
                pg.locator('#themeChoice').select_option(theme)
                if width<600:
                    assert pg.locator('#themeChoice').bounding_box()['height']>=44
                    assert pg.locator('#reduceFx').locator('..').bounding_box()['height']>=44
                pg.keyboard.press('Escape')
                name=f'{width}x{height}-{theme}'
                assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name,'main')
                if width<600:
                    for control in ('openGarden','ddOpen','bAuto','expandJournal'):
                        box=pg.locator('#'+control).bounding_box()
                        assert box and box['height']>=44, (name,control,box)
                pg.screenshot(path=str(evidence/(name+'-main.png')),full_page=True)
                pg.locator('#openGarden').click()
                assert pg.locator('#gardenDialog').is_visible()
                assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name,'garden')
                if width<600:
                    assert pg.locator('.garden-grid .plot[data-state="locked"]:visible').count()==0
                    assert pg.locator('.plot-locked-summary').is_visible()
                    assert '4 ô đất sẽ mở' in pg.locator('.plot-locked-summary').inner_text()
                pg.screenshot(path=str(evidence/(name+'-garden.png')))
                pg.locator('#closeGarden').click()
                pg.locator('#ddOpen').click()
                assert pg.locator('#ddPanel').is_visible()
                assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth'), (name,'alchemy')
                pg.screenshot(path=str(evidence/(name+'-alchemy.png')))
                pg.locator('#ddClose').click()
                assert not errors, (name,errors)
    return str(evidence)


def v241_awakening(browser):
    for width,height in ((375,812),(390,844)):
        with browser.new_context(viewport=dict(width=width,height=height), reduced_motion='reduce') as ctx:
            pg, errors = page(ctx)
            before = pg.locator('#rGo').bounding_box()
            pg.locator('#rAuto').click()
            after = pg.locator('#rGo').bounding_box()
            assert before and after
            assert 'Tiến độ kiếp đầu' in pg.locator('#rMult').inner_text()
            assert abs(after['y']-before['y'])<=24, (width,before,after)
            assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not errors, errors


def v241_review_screens(browser):
    evidence=DEV/'results'/'local'/'v241-review-16-34'
    evidence.mkdir(parents=True,exist_ok=True)
    with browser.new_context(viewport=dict(width=1024,height=768),reduced_motion='reduce') as ctx:
        pg,errors=page(ctx)
        start(pg)
        shot=lambda number,label:pg.screenshot(path=str(evidence/(f'{number:02d}-{label}.png')))
        pg.locator('#openGarden').click()
        tab_y=pg.locator('#gardenTabs').bounding_box()['y']
        shot(16,'linh-dien')
        pg.locator('.garden-detail button.main').click()
        assert pg.locator('#fx').is_hidden()
        assert pg.evaluate('S.garden.plots[0]!==null')
        shot(17,'gieo-hat-khong-card')
        shot(18,'sau-gieo-khong-modal')
        shot(19,'o-dang-trong')
        pg.evaluate('advance(6);drawGarden();render()')
        assert pg.locator('.garden-grid .plot').first.get_attribute('data-state')=='mature'
        assert 'Linh Điền: ô 1 đã đạt' in pg.locator('#log').inner_text()
        shot(20,'cay-chin')
        pg.evaluate("LinhDuoc.stock(S,'thanh-nguyen',500,2);drawGarden();render()")
        pg.locator('#gardenTab1').click()
        assert abs(pg.locator('#gardenTabs').bounding_box()['y']-tab_y)<=2,(tab_y,pg.locator('#gardenTabs').bounding_box()['y'])
        shot(21,'kho-linh-duoc')
        pg.evaluate('S.garden.seeds={};drawGarden()')
        pg.locator('#gardenTab2').click()
        assert abs(pg.locator('#gardenTabs').bounding_box()['y']-tab_y)<=2
        shot(22,'hat-giong-trong')
        pg.locator('#gardenTab3').click()
        assert abs(pg.locator('#gardenTabs').bounding_box()['y']-tab_y)<=2
        shot(23,'binh-duong-linh')
        pg.locator('#closeGarden').click()
        pg.evaluate('S.herb=40;S.hqs=0;render()')
        pg.locator('#ddOpen').click()
        shot(24,'dan-dao')
        pg.locator('#ddClose').click()
        pg.locator('#alchemyBatch').select_option('5')
        pg.locator('#bAlch').click()
        assert pg.locator('#cf').is_visible()
        shot(25,'xac-nhan-luyen-dan')
        pg.locator('#cfy').click()
        assert pg.locator('#batchDialog').is_visible()
        shot(26,'lo-luyen-dan')
        pg.locator('#batchEnd').click()
        if pg.locator('#batchDialog').is_visible():pg.locator('#batchEnd').click()
        pg.evaluate('S.pill=2;render()')
        pg.locator('#bBag').click()
        shot(27,'tui-dung-dan')
        pg.keyboard.press('Escape')
        pg.locator('#ddOpen').click()
        pg.locator('#ddFormula').select_option('detox')
        shot(28,'thanh-doc-dan')
        shot(29,'checklist-nguyen-lieu')
        pg.locator('#ddClose').click()
        pg.evaluate('S.realm=0;S.qi=need()*.76;render()')
        shot(30,'dao-co-panel')
        pg.locator('.dao-co-help').last.locator('summary').click()
        shot(31,'dao-co-tooltip')
        pg.locator('.dao-co-help').last.locator('summary').click()
        pg.evaluate('S.realm=0;S.qi=need();S.bdp[0]=1;S.daoCo.preparation={realm:0,purity:100,compression:100,meridians:100,instability:0};Math.random=()=>0;render()')
        pg.locator('#bBreak').click()
        pg.locator('#fxres').wait_for(state='visible',timeout=6000)
        assert pg.evaluate("S.realm===1 && S.daoCo.quality.trucCo==='thien'")
        assert 'Thiên Đạo Trúc Cơ' in pg.locator('#fxl').inner_text()
        widths={id:pg.locator('#'+id).bounding_box()['width'] for id in ('bCult','bYear','bAuto')}
        assert min(widths.values())>=100,widths
        shot(32,'dot-pha-dao-co')
        assert not errors,errors
    with browser.new_context(viewport=dict(width=390,height=844),reduced_motion='reduce') as ctx:
        pg,errors=page(ctx)
        start(pg)
        pg.locator('#openGarden').click()
        pg.screenshot(path=str(evidence/'33-mobile-linh-dien.png'))
        pg.locator('#closeGarden').click()
        pg.locator('#ddOpen').click()
        pg.screenshot(path=str(evidence/'34-mobile-dan-dao.png'))
        assert not errors,errors
    return str(evidence)


def v241_expedition(browser):
    with browser.new_context(viewport=dict(width=1280,height=800),reduced_motion='no-preference') as ctx:
        pg,errors=page(ctx)
        start(pg)
        pg.locator('#expeditionCount').select_option('5')
        pg.locator('#bExp').click()
        pg.wait_for_function('activeBatch?.done>=1',timeout=5000)
        before=pg.evaluate('activeBatch.done')
        if not pg.evaluate('pendingEncounter()'):
            pg.evaluate("S.ee.pending='ee_explore_rogue_cultivator';S.ee.pendingActivity='explore';syncBatch();render()")
        assert pg.locator('#ev').is_visible()
        assert pg.evaluate('auto===null && activeBatch.done>=1')
        pg.wait_for_timeout(650)
        assert pg.evaluate('activeBatch.done')==before
        pg.locator('#evO button:enabled').first.click()
        assert pg.evaluate('activeBatch.done')==before
        assert pg.locator('#batchDialog').is_visible()
        assert pg.locator('#batchNext').is_visible()
        pg.locator('#batchNext').click()
        for _ in range(20):
            if pg.evaluate("activeBatch?.phase==='finished'"):break
            if pg.locator('#ev').is_visible():pg.locator('#evO button:enabled').first.click()
            elif pg.locator('#batchNext').is_visible():pg.locator('#batchNext').click()
            else:pg.wait_for_timeout(340)
        assert pg.evaluate("activeBatch?.phase==='finished' && activeBatch.done<=5")
        assert pg.locator('#batchLog li').count()==pg.evaluate('activeBatch.done')
        pg.locator('#batchEnd').click()
        assert pg.evaluate('activeBatch===null && auto!==null && !S.paused')
        assert not errors,errors


def stability_ascension(browser):
    with browser.new_context(viewport=dict(width=1024, height=900), reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.evaluate("""stopAuto(); S.realm=2; S.m=412; die('Tọa hóa vì cạn thọ nguyên.'); render(); save()""")
        pg.locator('#fxok').click()
        start(pg)
        pg.evaluate("""S.realm=TOP-1; S.gen=2; S.life=99998; S.m=2160; S.qi=need();
          S.bdp[S.realm]=1; S.boost=1; S.insightRealm=S.realm; S.totalFailures=3;
          Math.random=()=>0; stopAuto(); breakthrough(); render(); save(); deathCard()""")
        assert pg.locator('#fxok').inner_text() == 'Xem lại hành trình'
        pg.locator('#fxok').click()
        assert pg.locator('#journeySummary').is_visible()
        pg.wait_for_function("document.activeElement.id==='journeySummary'")
        assert pg.locator('#journeyLives li').count() == 2
        assert 'Tọa hóa' in pg.locator('#journeyLives li').first.inner_text()
        assert '3 lần đột phá thất bại' in pg.locator('#journeyTotals').inner_text()
        assert pg.locator('#cultRate').is_hidden() and pg.locator('#lifeStat').is_hidden()
        pg.reload()
        assert pg.locator('#journeySummary').is_visible() and pg.locator('#fx').is_hidden()
        pg.locator('#journeyRebirth').click()
        assert pg.locator('#roll').is_visible()
        assert pg.evaluate('S.gen===3 && S.completedLives.length===2')
        assert not errors, errors


def panel_alignment(browser):
    with browser.new_context(viewport=dict(width=1440, height=900), color_scheme='dark') as ctx:
        pg, errors = page(ctx)
        start(pg)
        measure = """() => {
          const rect=element=>{
            const b=element.getBoundingClientRect();
            return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};
          };
          const matching=selector=>[...document.querySelectorAll(selector)]
            .filter(e=>e.getClientRects().length).map(rect);
          return {panels:matching('.layout-grid .field-panel'),
            left:rect(document.querySelector('.layout-grid .journal')),right:rect(document.querySelector('.trial-panel')),
            rightViewport:rect(document.querySelector('.col-right')),
            rightScroll:(()=>{const e=document.querySelector('.col-right');return e.scrollHeight>e.clientHeight})(),
            groups:['.profile .stat','.cultivation-actions > *','.recipes button','.trial-tools button','.retreat-actions button'].map(matching),
            logScroll:$('log').scrollHeight>$('log').clientHeight};
        }"""
        for width, height in ((1920, 948), (1440, 900), (1024, 900), (860, 900)):
            pg.set_viewport_size(dict(width=width,height=height))
            for populated in (False, True):
                pg.evaluate("""populated=>{
                  S.realm=populated?4:0; S.hurt=populated?2:0; S.fails=populated?2:0;
                  S.herb=populated?8:0;
                  S.ee.statuses=populated?{clear_flow:{source:'ee_closed_smooth',until:S.m+4}}:{};
                  S.log=populated?Array.from({length:36},(_,i)=>({t:'Ghi chép '+i+' · Linh khí lưu chuyển qua kinh mạch sau một kỳ tu luyện.',c:'g'})):[];
                  render();
                }""", populated)
                sizes = pg.evaluate(measure)
                visible_right=min(sizes['right']['bottom'],sizes['rightViewport']['bottom'])
                assert abs(sizes['left']['bottom']-visible_right)<=1,(width,populated,sizes['left'],sizes['right'],sizes['rightViewport'])
                if sizes['right']['bottom']>sizes['rightViewport']['bottom']+1:
                    assert sizes['rightScroll'],(width,populated,'clipped without scroll')
                assert [len(group) for group in sizes['groups']]==[3,3,3,4 if populated else 2,2 if populated else 1], (width,populated,sizes['groups'])
                for group_index, group in enumerate(sizes['groups']):
                    for dimension in ['width','height']:
                        values = [box[dimension] for box in group]
                        assert not values or max(values)-min(values)<=1, (width,populated,group_index,dimension,values)
                if populated:
                    assert sizes['logScroll']
        for width in (859,360):
            pg.set_viewport_size(dict(width=width,height=900))
            sizes = pg.evaluate(measure)
            assert sizes['left']['top']>=sizes['right']['bottom'], (width,sizes['left'],sizes['right'])
            panel_edges = {(round(box['left']),round(box['right'])) for box in sizes['panels']}
            assert len(panel_edges)==1, (width,panel_edges)
            assert pg.evaluate('document.documentElement.scrollWidth===innerWidth'), width
        pg.locator('#log').focus()
        pg.keyboard.press('PageDown')
        pg.wait_for_function("$('log').scrollTop>0")
        pg.set_viewport_size(dict(width=1440,height=900))
        pg.evaluate('S.realm=TOP; render()')
        sizes = pg.evaluate(measure)
        assert not sizes['groups'][1] and not sizes['groups'][2], sizes
        assert abs(sizes['left']['bottom']-sizes['right']['bottom'])<=1,sizes
        assert not errors, errors


def redesign_ui(browser):
    measurements = []
    for width, scheme in [(1440, 'dark'), (1024, 'light'), (360, 'dark'), (320, 'light')]:
        with browser.new_context(viewport=dict(width=width,height=900), color_scheme=scheme, reduced_motion='reduce') as ctx:
            pg, errors = page(ctx)
            start(pg)
            assert pg.get_by_role('heading', name='Tu Tiên Ký').is_visible()
            assert pg.get_by_role('heading', name='Dưỡng linh').is_visible()
            assert pg.locator('#nurtureHerb').inner_text() == 'Thanh Nguyên Thảo'
            assert pg.locator('#plantTime').inner_text() == '1 tuần'
            assert '2 gốc' in pg.locator('#nurtureYield').inner_text()
            assert pg.locator('#trialPill').inner_text() == 'Trúc Cơ Đan · 0/1'
            assert pg.locator('#bBreak').is_disabled()
            assert pg.locator('#bBreak').inner_text() == 'Chưa thể đột phá'
            assert pg.locator('#trialOddsLabel').inner_text() == 'Tỉ lệ dự kiến'
            assert pg.locator('#bBag').is_enabled()
            assert pg.locator('.utility #backToMenu').is_visible()
            assert pg.evaluate("""async()=> {
              const images=[...document.querySelectorAll('.masthead-art,.profile-art,.gourd-art')];
              await Promise.all(images.map(image=>image.decode()));
              return images.length===3&&images.every(image=>image.naturalWidth>0);
            }""")
            layout = pg.evaluate("""() => {
              const selectors=['.profile','.inventory-panel','.cultivation-actions','.nurture-panel','.trial-panel','.journal'];
              const boxes=selectors.map(selector=>document.querySelector(selector).getBoundingClientRect());
              return {wide:document.documentElement.scrollWidth,valid:boxes.every(b=>b.left>=0&&b.right<=innerWidth),
                columns:getComputedStyle(document.querySelector('.layout-grid')).gridTemplateColumns,
                profileY:boxes[0].top,cultY:boxes[2].top,trialY:boxes[4].bottom,journalY:boxes[5].top};
            }""")
            assert layout['valid'] and layout['wide'] == width, (width, layout)
            portrait, profile_copy = pg.locator('.profile-art').bounding_box(), pg.locator('.profile-copy').bounding_box()
            assert portrait['x'] + portrait['width'] <= profile_copy['x'] + 1, (width, portrait, profile_copy)
            if width >= 860:
                assert len(layout['columns'].split())==2 and layout['trialY']<=900, layout
            else:
                assert len(layout['columns'].split())==1 and layout['journalY']>=layout['trialY'], layout
                for target in ['#saveNow','#gameSettings summary','#backToMenu','#bBag','.journal-filters label']:
                    assert pg.locator(target).first.bounding_box()['height'] >= 44, (width, target)
            measurements.append({'viewport':width,'theme':scheme,'trialBottom':round(layout['trialY'])})
            pg.locator('#bCult').focus()
            pg.keyboard.press('Tab')
            assert pg.evaluate('document.activeElement.id==="bYear"')
            pg.keyboard.press('Tab')
            assert pg.evaluate('document.activeElement.id==="bAuto"')
            assert pg.locator('#autoLabel').inner_text()=='Tạm dừng tự tu luyện'
            if width <= 460:
                assert pg.locator('#bAuto').bounding_box()['y']>pg.locator('#bYear').bounding_box()['y']
            pg.evaluate("say('Dòng tu luyện QA','g');say('Dòng bất lợi QA','b');render()")
            pg.get_by_text('Bất lợi', exact=True).click()
            assert 'Dòng bất lợi QA' in pg.locator('#log').inner_text()
            assert 'Dòng tu luyện QA' not in pg.locator('#log').inner_text()
            assert pg.locator('#journalAnnouncement').text_content()=='Dòng bất lợi QA'
            pg.get_by_text('Tất cả', exact=True).click()
            assert 'Dòng tu luyện QA' in pg.locator('#log').inner_text()
            if width in (1440,360):
                pg.locator('#gameSettings summary').click()
                pg.locator('#reduceFx').check()
                assert pg.evaluate("localStorage.getItem('tutien_reduce_fx')==='1'")
                pg.locator('#gameSettings summary').click()
                pg.locator('#saveNow').click()
                assert pg.locator('#saveStatus').inner_text()=='Đã lưu'
                assert pg.evaluate("JSON.parse(localStorage.getItem(KEY)).name===S.name")
                pg.locator('#bPlant').click()
                assert pg.evaluate('S.herb===2')
                assert pg.locator('#fx').is_hidden()
                assert '2 gốc' in pg.locator('#activityToast').inner_text()
                pg.evaluate('stopAuto(); S.realm=1; S.qi=need(); S.bdp={1:1}; S.boost=1; render()')
                assert pg.locator('#bBreak').is_enabled()
                assert pg.locator('#bBreak').inner_text() == 'Đột phá'
                assert pg.locator('#trialOddsLabel').inner_text() == 'Tỉ lệ thành công'
                assert pg.locator('#trialPill').get_attribute('data-state')=='ready'
                assert pg.locator('#trialFormation').get_attribute('data-state')=='ready'
                if width==1440:
                    pg.evaluate("""() => {
                      globalThis.originalSetItem=Storage.prototype.setItem;
                      Storage.prototype.setItem=function(key,value){
                        if(key===KEY)throw new Error('isolated QA save failure');
                        return originalSetItem.call(this,key,value);
                      };
                    }""")
                    pg.locator('#backToMenu').click()
                    assert pg.locator('#roll').is_hidden()
                    assert pg.locator('#saveStatus').inner_text()=='Chưa thể lưu'
                    pg.evaluate('() => {Storage.prototype.setItem=originalSetItem}')
                pg.locator('#backToMenu').click()
                pg.locator('#continueGame').click()
                assert pg.locator('#realm').inner_text()=='Trúc Cơ'
            assert not errors, errors
    return json.dumps(measurements)


def phase3_quality(browser):
    with browser.new_context(viewport=dict(width=360, height=720), color_scheme='dark', reduced_motion='no-preference') as ctx:
        pg, errors = page(ctx)
        start(pg)
        pg.evaluate("""S.pill=3; S.pillGrades={pill:{supreme:1}}; S.ee.items.mysterySeed=1; render()""")
        pg.locator('#bBag').click()
        pill = pg.locator('.storage-item', has_text='Tụ Linh Đan')
        pill.locator('summary').click()
        assert 'Cực phẩm ×1' in pill.inner_text()
        assert 'Chưa phân phẩm ×2' in pill.inner_text()
        assert pill.locator('img').evaluate('im=>im.decode().then(()=>im.naturalWidth===152)')
        pill.get_by_role('button', name='Dùng').click()
        assert 'Chưa phân phẩm ×1' in pill.inner_text()
        assert 'Cực phẩm ×1' in pill.inner_text()
        seed = pg.locator('.storage-item', has_text='Hạt giống bí ẩn')
        seed.locator('summary').click()
        assert 'Hạt giống · Độc nhất' in seed.inner_text()
        assert pill.evaluate('r=>r.clientWidth>=r.scrollWidth')
        pg.keyboard.press('Escape')
        pg.evaluate('stopAuto(); S.herb=3; S.hqs=3; Math.random=()=>.2; render()')
        pg.locator('#bAlch').click()
        pg.locator('#cfy').click()
        pg.locator('#fxres').wait_for(state='visible', timeout=6500)
        assert 'Phẩm chất: Trung phẩm' in pg.locator('#fxl').inner_text()
        pg.locator('#fxok').click()
        pg.locator('#bBag').click()
        pill.locator('summary').click()
        assert 'Trung phẩm ×1' in pill.inner_text()
        assert not errors, errors


def phase3_art(browser):
    with browser.new_context() as ctx:
        pg, errors = page(ctx)
        data = pg.evaluate("""async()=>{
          const start=performance.now();
          const sizes=await Promise.all(['itemStone','itemHerb','itemPill','itemHeal'].map(async id=>{
            const im=new Image(); im.src=IMG[id]; await im.decode();
            return [id,im.naturalWidth,im.naturalHeight];
          }));
          return {sizes,ms:Math.round(performance.now()-start)};
        }""")
        assert all(row[1:] == [152,152] for row in data['sizes'])
        assert not errors, errors
        return json.dumps(data)


def performance(browser):
    with browser.new_context(reduced_motion='reduce') as ctx:
        pg, errors = page(ctx)
        start(pg)
        assets = pg.evaluate("""async () => {
          const start=performance.now();
          const images=await Promise.all(Object.entries(IMG).map(async ([id,src])=>{
            const im=new Image(); im.src=src;
            await im.decode();
            return [id,im.naturalWidth,im.naturalHeight];
          }));
          return {images,ms:Math.round(performance.now()-start)};
        }""")
        cdp = ctx.new_cdp_session(pg)
        cdp.send('HeapProfiler.collectGarbage')
        before = cdp.send('Runtime.getHeapUsage')['usedSize']
        for _ in range(5):
            pg.evaluate("""() => {
              for(let i=0;i<50;i++){ S.qi=0; bequan(12); if(fxBusy)fxClose(); stopAuto(); }
              for(let i=0;i<50;i++){ openBag(); closeBag(); stopAuto(); }
            }""")
        cdp.send('HeapProfiler.collectGarbage')
        after = cdp.send('Runtime.getHeapUsage')['usedSize']
        assert not errors, errors
        print('[INFO] ' + json.dumps(dict(assets=assets, heapBefore=before, heapAfter=after)), flush=True)
        assert after - before < 4 * 1024 * 1024, (before, after)


with sync_playwright() as playwright:
    if '--performance' in sys.argv:
        checks = {'performance': ('image decode and retained JS heap', lambda: performance(browser))}
    else:
        checks = {
            'desktop': ('desktop gameplay and UI', lambda: visual(browser, 1440, 900)),
            'mobile': ('mobile gameplay and UI', lambda: visual(browser, 360, 740)),
            'save-visibility': ('isolated save visibility and pending event', lambda: saves(browser)),
            'save-reopen': ('reload and close/reopen with isolated profile', lambda: reopen(playwright.chromium)),
            'image-fallback': ('missing event image fallback', lambda: missing_image(browser)),
            'breakthrough': ('retreat confirmation and breakthrough result persists', lambda: breakthrough(browser)),
            'result-crop': ('result artwork marked as full card preserves aspect and content', lambda: result_crop(browser)),
        }
    defaults = list(checks)
    checks.update({
        'retreat-controls': ('Retreat controls layout and contrast in light/dark', lambda: retreat_controls(browser)),
        'cultivation-readability': ('Compact alchemy controls and dark journal', lambda: cultivation_readability(browser)),
        'phase3-mobile': ('Phase 3 mobile inventory and event choices', lambda: phase3_ui(browser, 320, 568)),
        'phase3-desktop': ('Phase 3 desktop inventory and event choices', lambda: phase3_ui(browser, 1440, 900)),
        'phase3-art': ('Phase 3 WebP decode', lambda: phase3_art(browser)),
        'phase3-quality': ('Phase 3 pill grades and treasures in the bag', lambda: phase3_quality(browser)),
        'redesign-ui': ('Redesigned field guide, bottle, journal and utilities', lambda: redesign_ui(browser)),
            'panel-alignment': ('Dashboard panel and action alignment across game states', lambda: panel_alignment(browser)),
            'character-portrait': ('Character selection, portraits, save and reincarnation', lambda: character_portrait(browser)),
            'narrative-art': ('Shared rescue quest and neutral result illustrations', lambda: narrative_and_art(browser)),
            'stability-controls': ('Pause, settings, breakthrough guidance and mobile navigation', lambda: stability_controls(browser)),
            'stability-layout': ('Expanded journal, narrow layout and both visual themes', lambda: stability_layout(browser)),
            'stability-actions': ('Harvest and alchemy batches, stocks and event clarity', lambda: stability_actions(browser)),
            'v241-flow': ('Auto cultivation through garden, alchemy and event transitions', lambda: v241_flow(browser)),
            'v241-responsive': ('Five target viewports, both themes and core panels', lambda: v241_responsive(browser)),
            'v241-awakening': ('Mobile awakening does not move the start button', lambda: v241_awakening(browser)),
            'v241-review-screens': ('Reproduce missing review states 16-34', lambda: v241_review_screens(browser)),
            'v241-expedition': ('Multi-turn expedition encounter preserves batch progress', lambda: v241_expedition(browser)),
            'batch-plant-fx': ('Batch harvest animation and actual yield', lambda: batch_plant_fx(browser)),
            'alchemy-endings': ('Pill, ashes, cracked furnace and mixed batch animations', lambda: alchemy_endings(browser)),
            'recipe-layout': ('Recipe art, result size, stat cards and dashboard scrolling', lambda: recipe_layout(browser)),
            'stability-ascension': ('Ascension, recorded lives, reload and reincarnation', lambda: stability_ascension(browser)),
    })
    requested = [arg.removeprefix('--case=') for arg in sys.argv[1:] if arg.startswith('--case=')]
    if any(case not in checks for case in requested):
        sys.exit('Unknown browser case: ' + ', '.join(requested))
    selected = [checks[case] for case in (requested or defaults)]
    try:
        browser = playwright.chromium.launch(args=['--disable-background-networking'])
    except Exception as exc:
        for label, _ in selected:
            print(f'[BLOCKED] {label} | {exc}')
            counts['BLOCKED'] += 1
    else:
        with browser:
            print(f'[INFO] Chromium {browser.version}', flush=True)
            for label, run in selected:
                check(label, run)

print('PHASE0_COUNTS ' + json.dumps(counts))
sys.exit(1 if counts['FAIL'] else 2 if counts['BLOCKED'] else 0)
