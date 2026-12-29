'use strict';
const {seedGameplayPreferences}=require('./gameplay-browser-fixture.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const root=path.resolve(__dirname,'..');
const url=process.env.QA_BASE_URL||'file:///'+path.join(root,'index.html').replace(/\\/g,'/').replace(/ /g,'%20');
const evidenceDir=process.env.QA_EVIDENCE_DIR?path.join(path.resolve(process.env.QA_EVIDENCE_DIR),'phase5-ui'):path.join(os.tmpdir(),'tham-uyen-phase5-ui');
fs.mkdirSync(evidenceDir,{recursive:true});
let browser;
test.before(async()=>{browser=await chromium.launch({executablePath})});
test.after(async()=>{await browser?.close()});
async function pageAt(width,height,theme='dark',motion='no-preference'){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:motion});
  const errors=[];page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await seedGameplayPreferences(page);
  await page.goto(url);
  await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;S.rolling=false;S.paused=true;S.realm=0;S.life=5000;S.qi=need()*.76;S.evT=1e9;S.pT=1e9;ScreenManager.navigate('cultivation',{force:true});render()},theme);
  return {page,errors};
}
test('Dao Co help closes other hints, outside click and Escape on desktop/mobile',async()=>{
  for(const [width,height] of [[1280,900],[375,812]]){
    const {page,errors}=await pageAt(width,height,width===375?'light':'dark');
    await page.locator('#daoCoToggle').click();
    const help=page.locator('#daoCoStats .dao-co-help');
    await help.nth(0).locator('summary').click();
    assert.equal(await page.locator('#daoCoStats .dao-co-help[open]').count(),1);
    await help.nth(1).locator('summary').click();
    assert.equal(await page.locator('#daoCoStats .dao-co-help[open]').count(),1);
    assert.equal(await help.nth(1).evaluate(el=>el.open),true);
    await page.locator('#daoCoPanel').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-dao-co-help-'+width+'.png')});
    await page.locator('#daoCoForecast').click();
    assert.equal(await page.locator('#daoCoStats .dao-co-help[open]').count(),0);
    await help.nth(2).locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await help.nth(2).evaluate(el=>el.open),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#daoCoStats .dao-co-help[open]').count(),0);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    await page.close();
  }
});
test('mobile journal window scrolls, filters and restores its place',async()=>{
  for(const [width,height] of [[375,812],[768,812]]){
    const {page,errors}=await pageAt(width,height);
    await page.evaluate(()=>{
      S.log=Array.from({length:20},(_,i)=>({t:'Ghi chép kiểm thử '+i,c:i%2?'y':'g',kind:'cultivation'}));
      render();
    });
    assert.equal(await page.locator('#log p').count(),20);
    assert.match(await page.locator('#log').innerText(),/0/);
    await page.locator('#expandJournal').click();
    const log=page.locator('#readerLog');
    assert.deepEqual(await log.evaluate(el=>({overflow:getComputedStyle(el).overflowY,scrollable:el.scrollHeight>el.clientHeight})),{overflow:'auto',scrollable:true});
    if(width===375){
      await log.scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-journal-preview-375.png')});
    }
    await log.hover();
    await page.mouse.wheel(0,260);
    await page.waitForFunction(()=>$('readerLog').scrollTop>0);
    const offset=await log.evaluate(el=>el.scrollTop);
    if(width===375)await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-journal-scrolled-375.png')});
    assert.equal(await page.locator('#readerLog p:visible').count(),20);
    if(width===375)await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-journal-expanded-375.png')});
    await page.locator('#closeJournal').click();
    await page.locator('#expandJournal').click();
    assert.equal(await log.evaluate(el=>el.scrollTop),offset);
    await page.locator('#closeJournal').click();
    await page.locator('#expandJournal').click();
    await page.locator('#readerFilters label').nth(2).click();
    assert.equal(await page.locator('#log p').count(),10);
    assert.equal(await page.locator('#readerLog p:visible').count(),10);
    await page.locator('#closeJournal').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    await page.close();
  }
});
test('persistent timeline groups routine entries, keeps time and scroll position, and expands without losing records',async()=>{
  for(const [width,height] of [[1600,900],[390,844]]){
    const {page,errors}=await pageAt(width,height,'light');
    await page.evaluate(()=>{
      stopAuto();S.paused=true;S.m=200;
      S.log=[...Array.from({length:3},(_,i)=>({t:'Tu vi tăng thêm 12 điểm.',c:'g',kind:'cultivation',m:200-i})),
        {t:'Đột phá thành công lên tầng mới.',c:'y',kind:'breakthrough',m:197},
        ...Array.from({length:20},(_,i)=>({t:'Ghi chép tu hành '+i,c:'g',kind:'cultivation',m:196-i})),
        {t:'Ghi chép từ bản lưu cũ',c:'',kind:'ordinary'}];
      render();
    });
    const log=page.locator('#log');
    const metrics=await page.evaluate(()=>{
      const panel=document.querySelector('.layout-grid .journal'),host=$('log');
      return {height:panel.getBoundingClientRect().height,bottom:panel.getBoundingClientRect().bottom,
        rightBottom:document.querySelector('#daoCoPanel').getBoundingClientRect().bottom,
        scrollable:host.scrollHeight>host.clientHeight,top:host.scrollTop};
    });
    if(width<700)assert.ok(metrics.height>=180&&metrics.height<=240);
    else{
      assert.ok(metrics.height>=280,'desktop journal fills the available column height');
      assert.ok(Math.abs(metrics.bottom-metrics.rightBottom)<=2,'desktop content columns end together');
    }
    assert.equal(metrics.scrollable,true,JSON.stringify({width,height,metrics}));
    assert.equal(metrics.top,0,'newest entries remain at the top');
    assert.match(await log.locator('.journal-entry').first().innerText(),/16 tuổi · Tháng 9/);
    assert.match(await log.locator('.journal-entry').first().innerText(),/×3 lần/);
    assert.equal(await log.locator('.journal-entry.journal-important').count()>=1,true);
    assert.equal(await log.locator('.journal-entry').last().locator('.journal-time').count(),0,'old saves do not receive invented dates');
    await log.evaluate(host=>{host.scrollTop=190});
    const visible=()=>page.evaluate(()=>{
      const host=$('log'),top=host.getBoundingClientRect().top;
      return [...host.querySelectorAll('.journal-entry')].find(row=>row.getBoundingClientRect().bottom>top)?.querySelector('.journal-text')?.textContent;
    });
    const anchor=await visible();
    await page.evaluate(()=>{S.m++;say('Cơ duyên mới được phát hiện.','y','fortune');renderJournal()});
    assert.equal(await visible(),anchor,'live update must keep the older entry being read in place');
    assert.ok(await log.evaluate(host=>host.scrollTop)>0);
    await log.evaluate(host=>{host.scrollTop=0});
    assert.match(await log.locator('.journal-entry').first().innerText(),/Cơ duyên mới/);
    await page.locator('#expandJournal').click();
    assert.equal(await page.locator('#readerLog .journal-entry').count(),26,'full journal retains every raw entry');
    await page.keyboard.press('Escape');
    const month=await page.evaluate(()=>{S.paused=false;startAuto();return S.m});
    await page.waitForFunction(before=>S.m>before,month,{timeout:6000});
    await page.evaluate(()=>{stopAuto();S.paused=true});
    assert.deepEqual(errors,[]);
    await page.close();
  }
});
test('compact lifespan card keeps hourglass clear of age on narrow screens',async()=>{
  for(const [width,height] of [[768,812],[375,812]]){
    const {page,errors}=await pageAt(width,height);
    await page.evaluate(()=>{S.m=89*12;S.life=120;render()});
    const gap=await page.locator('#lifeStat').evaluate(stat=>{
      const icon=getComputedStyle(stat.querySelector('span'),'::before');
      return stat.querySelector('b').getBoundingClientRect().top-
        (stat.getBoundingClientRect().top+parseFloat(icon.top)+parseFloat(icon.height));
    });
    assert.ok(gap>=6,`hourglass-to-age gap ${gap}px at ${width}px`);
    await page.locator('.profile .stats').screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-life-card-'+width+'.png')});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    await page.close();
  }
});
test('mobile journal responds to a real touch swipe',async()=>{
  const context=await browser.newContext({viewport:{width:375,height:812},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  try{
    await seedGameplayPreferences(page);
    await page.goto(url);
    await page.evaluate(()=>{
      stopAuto();S.rolling=false;S.paused=true;S.life=5000;
      S.log=Array.from({length:20},(_,i)=>({t:'Ghi chép vuốt '+i,c:'g',kind:'cultivation'}));ScreenManager.navigate('cultivation',{force:true});render();
    });
    await page.locator('#expandJournal').click();
    const log=page.locator('#readerLog');
    await log.scrollIntoViewIfNeeded();
    const box=await log.boundingBox(),x=box.x+box.width/2,start=box.y+box.height-25,end=box.y+30;
    const cdp=await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start,id:1}]});
    for(let step=1;step<=6;step++){
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:start+(end-start)*step/6,id:1}]});
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(()=>$('readerLog').scrollTop>0);
    assert.ok(await log.evaluate(el=>el.scrollTop)>0);
    assert.deepEqual(errors,[]);
  }finally{await context.close()}
});
test('desktop/mobile: compact Dao Co, both themes, quality distinct from probability',async()=>{
  for(const [name,width,height,theme] of [['desktop-dark',1280,900,'dark'],['tablet-light',768,1024,'light'],['mobile-light',390,844,'light'],['mobile-dark',375,812,'dark']]){
    const {page,errors}=await pageAt(width,height,theme);
    assert.equal(await page.locator('#daoCoStats .dao-co-stat').count(),4);
    assert.match(await page.locator('#daoCoForecast').innerText(),/Phàm Đạo/);
    assert.match(await page.locator('.dao-co-forecast').innerText(),/Phẩm dự kiến nếu đột phá thành công/);
    assert.match(await page.locator('#trialPercent').innerText(),/%/);
    assert.match(await page.locator('#trialQuality').innerText(),/Phẩm dự kiến nếu thành công/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.ok((await page.locator('#daoCoPanel').boundingBox()).height<(width<500?550:450),'Dao Co panel should stay compact in the current layout');
    if(name==='desktop-dark'||name==='mobile-light'){
      await page.locator('#daoCoPanel').scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(evidenceDir,'phase5-after-'+name+'.png'),fullPage:true});
    }
    assert.deepEqual(errors,[]);await page.close();
  }
});
test('light theme cultivation and Dao Co surfaces match parchment panels',async()=>{
  for(const [width,height] of [[1920,1080],[390,844]]){
    const {page,errors}=await pageAt(width,height,'light');
    const colors=await page.evaluate(()=>{
      const style=selector=>getComputedStyle(document.querySelector(selector));
      return {
        panel:style('#daoCoPanel').backgroundColor,
        text:style('#daoCoPanel').color,
        stat:style('#daoCoPurity').backgroundColor,
        disabled:style('#daoCoCompression').backgroundColor,
        cultivation:style('#cultivationPanel').backgroundColor,
        retreat:style('#bYear').color,
        retreatBackground:style('#bYear').backgroundColor
      };
    });
    const channels=color=>color.match(/\d+/g).slice(0,3).map(Number);
    assert.ok(channels(colors.panel).every(value=>value>200),`Dao Co panel should be light: ${JSON.stringify(colors)}`);
    assert.ok(channels(colors.text).every(value=>value<100),'Dao Co text should remain dark');
    assert.ok(channels(colors.disabled).every(value=>value>200),'disabled preparation should match the light theme');
    assert.ok(channels(colors.cultivation).every(value=>value>200),'cultivation panel should match the parchment theme');
    assert.ok(channels(colors.retreat).every(value=>value>200),'retreat label should contrast with the jade action');
    assert.ok(channels(colors.retreatBackground).every(value=>value<130),'retreat action should remain visually primary');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await page.locator('#cultivationPanel').scrollIntoViewIfNeeded();
    await page.screenshot({path:path.join(os.tmpdir(),`tu-tien-ky-light-format-${width}.png`)});
    if(width===390){
      await page.locator('#daoCoPanel').scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-light-dao-co-mobile.png')});
    }
    assert.deepEqual(errors,[]);await page.close();
  }
});
test('nurture controls use the panel surface without a second frame in both themes',async()=>{
  for(const [theme,width,height] of [['light',1920,1080],['dark',1920,1080],['light',390,844],['dark',390,844]]){
    const {page,errors}=await pageAt(width,height,theme);
    const panel=page.locator('#nurturePanel'),body=panel.locator('.nurture-body');
    await page.locator('#shortcutGarden').click();
    await page.locator('#gardenDialog .secondary-quick summary').click();
    const layout=await body.evaluate(el=>{
      const css=getComputedStyle(el),box=el.getBoundingClientRect();
      const children=[...el.children].filter(item=>getComputedStyle(item).display!=='none').map(item=>item.getBoundingClientRect());
      return {
        background:css.backgroundColor,border:css.borderInlineStartWidth,
        padding:[css.paddingTop,css.paddingRight,css.paddingBottom,css.paddingLeft],
        contained:children.every(rect=>rect.left>=box.left&&rect.right<=box.right&&rect.top>=box.top&&rect.bottom<=box.bottom)
      };
    });
    assert.equal(layout.background,'rgba(0, 0, 0, 0)',`${theme} should use the outer panel surface`);
    assert.equal(layout.border,'0px',`${theme} should have no nested accent frame`);
    assert.deepEqual(layout.padding,['0px','0px','0px','0px']);
    assert.equal(layout.contained,true,`nurture content should fit at ${width}px`);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await panel.screenshot({path:path.join(os.tmpdir(),`tu-tien-ky-nurture-${theme}-${width}.png`)});
    assert.deepEqual(errors,[]);await page.close();
  }
});
test('disabled reasons, instability warning, and action feedback with reduced motion',async()=>{
  const {page,errors}=await pageAt(390,844,'dark','reduce');
  await page.locator('#daoCoToggle').click();
  assert.equal(await page.locator('#daoCoCompression').isDisabled(),true);
  assert.match(await page.locator('#daoCoCompression small').innerText(),/55/);
  assert.match(await page.locator('#daoCoStability small').innerText(),/bằng 0/);
  assert.doesNotMatch(await page.locator('#daoCoMeridians small').innerText(),/Bất ổn/);
  await page.evaluate(()=>{S.daoCo.preparation.instability=40;render()});
  assert.equal(await page.locator('#daoCoWarning').isVisible(),true);
  assert.match(await page.locator('#daoCoForecast').innerText(),/Phàm Đạo/);
  await page.evaluate(()=>{S.daoCo.preparation.purity=95;render()});
  assert.match(await page.locator('#daoCoPurity small').innerText(),/Tinh thuần \+5$/);
  await page.locator('#daoCoPurity').click();
  assert.equal(await page.evaluate(()=>S.daoCo.preparation.purity),100);
  assert.equal(await page.evaluate(()=>S.log.some(entry=>String(entry.t).includes('95 → 100'))),true);
  assert.equal(await page.locator('#fx').isHidden(),true);
  assert.equal(await page.locator('#daoCoPurity').isDisabled(),true);
  assert.equal(await page.locator('#daoCoCompression').isEnabled(),true);
  assert.deepEqual(errors,[]);await page.close();
});
test('all four Dao Co actions update state inline and persist once on desktop and mobile',async()=>{
  for(const [width,height] of [[1920,900],[390,844],[320,568]]){
    const {page,errors}=await pageAt(width,height,width===390?'light':'dark');
    await page.locator('#daoCoToggle').click();
    const initialMonth=await page.evaluate(()=>S.m);
    await page.evaluate(()=>{
      window.daoCoTestWrites=0;
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key===KEY)window.daoCoTestWrites++;
        return write.call(this,key,value);
      };
    });
    const steps=[
      ['Purity',3,[55,0,35,0]],
      ['Compression',2,[55,20,35,12]],
      ['Meridians',3,[55,20,50,0]],
      ['Compression',2,[55,40,50,12]],
      ['Stability',2,[55,40,50,0]]
    ];
    let months=0,writes=0;
    for(const [suffix,cost,expected] of steps){
      const button=page.locator('#daoCo'+suffix);
      assert.equal(await button.isEnabled(),true);
      await button.click();
      months+=cost;writes++;
      assert.deepEqual(await page.locator('#daoCoPanel meter').evaluateAll(items=>items.map(item=>item.value)),expected);
      assert.equal(await page.evaluate(()=>S.m),initialMonth+months);
      assert.equal(await page.evaluate(()=>window.daoCoTestWrites),writes,'one save per action');
      assert.equal(await page.locator('#fx').isHidden(),true,'ordinary action has inline feedback');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      assert.equal(await page.evaluate(()=>S.log.some(entry=>String(entry.t).includes('→'))),true,'journal records actual stat change');
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
});
test('legacy Dao Co entries are translated in both journal views without changing stored text',async()=>{
  const {page,errors}=await pageAt(1280,900);
  const old='Nén tu vi · 2 tháng · compression 20 → 40 · instability 0 → 12.';
  await page.evaluate(text=>{S.log.unshift({t:text,c:'g',kind:'cultivation'});render()},old);
  const translated=/Nén tu vi · 2 tháng · Mức nén tu vi 20 → 40 · Bất ổn 0 → 12/;
  assert.match(await page.locator('#log').textContent(),translated);
  await page.locator('#expandJournal').click();
  assert.match(await page.locator('#readerLog').innerText(),translated);
  assert.equal(await page.evaluate(()=>S.log[0].t),old);
  assert.deepEqual(errors,[]);await page.close();
});
test('opportunity art, pending event overlay, and three milestone illustrations',async()=>{
  const {page,errors}=await pageAt(1024,812);
  for(const [realm,key,art] of [[0,'ee_dao_co_spring','spring.webp'],[1,'ee_dao_co_cave','cave.webp'],[2,'ee_dao_co_spring','spring.webp']]){
    await page.evaluate(({realm,key})=>{S.realm=realm;DaoCo.restore(S);S.qi=need()*.76;S.life=5000;S.evT=1e9;S.pT=1e9;EventEngine.ensureState(S).pending=key;EventEngine.ensureState(S).pendingActivity=key.endsWith('spring')?'explore':'quan';render()},{realm,key});
    assert.equal(await page.locator('#ev').isVisible(),true);
    assert.match(await page.locator('#evO').innerText(),realm===1?/Kinh mạch \+15/:/Tinh thuần \+15/);
    assert.match(await page.locator('#evim').getAttribute('src'),new RegExp(art.replace('.','\\.')));
    assert.equal(await page.locator('#evim').evaluate(i=>i.decode().then(()=>i.naturalWidth)),720);
    assert.match(await page.locator('.formation-art').getAttribute('src'),new RegExp(['truc-co','kim-dan','nguyen-anh'][realm]));
    if(realm<2)await page.locator('#ev').screenshot({path:path.join(evidenceDir,'phase5-event-'+(realm?'cave':'spring')+'.png')});
    await page.evaluate(()=>{EventEngine.clearPending(S);render()});
  }
  assert.deepEqual(errors,[]);await page.close();
});
test('four animated WebPs decode at the full cinematic resolution of 540 by 324',async()=>{
  const {page,errors}=await pageAt(390,844);
  for(const name of ['purity','compression','meridians','stability']){
    const dims=await page.evaluate(async name=>{const image=new Image();image.src='img/dao-co/'+name+'-motion.webp';await image.decode();return [image.naturalWidth,image.naturalHeight]},name);
    assert.deepEqual(dims,[540,324],name);
  }
  assert.deepEqual(errors,[]);await page.close();
});
test('milestone result screen shows art and achieved quality separately',async()=>{
  const {page,errors}=await pageAt(1024,812);
  await page.evaluate(()=>{S.realm=1;DaoCo.restore(S);S.daoCo.quality.trucCo='thien';fxCard({img:'daoTruc',title:'Đột Phá Thành Công',card:true,lines:['Đạo Cơ đã đạt: Thiên Đạo Trúc Cơ']})});
  assert.equal(await page.locator('#fx').isVisible(),true);
  assert.match(await page.locator('#fxim').getAttribute('src'),/truc-co\.webp/);
  assert.match(await page.locator('#fxl').innerText(),/Thiên Đạo Trúc Cơ/);
  assert.equal(await page.locator('#fxim').evaluate(i=>i.decode().then(()=>i.naturalWidth)),540);
  await page.locator('#fx').screenshot({path:path.join(evidenceDir,'phase5-result-truc-co.png')});
  assert.deepEqual(errors,[]);await page.close();
});
test('keyboard skips locked actions and 375 CSS px keeps controls visible',async()=>{
  const {page,errors}=await pageAt(375,812,'dark');
  await page.locator('#daoCoToggle').click();
  await page.locator('#daoCoPurity').focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'daoCoMeridians');
  const boxes=await page.locator('.dao-co-actions button').evaluateAll(items=>items.map(i=>i.getBoundingClientRect().toJSON()));
  assert.ok(boxes.every(box=>box.left>=0&&box.right<=375),'all actions remain within viewport');
  assert.deepEqual(errors,[]);await page.close();
});
test('breakthrough preview keeps grade together and mobile seclusion action spans row',async()=>{
  for(const width of [1920,390]){
    const {page,errors}=await pageAt(width,900);
    await page.evaluate(()=>{S.qi=832;S.boost=1;render()});
    const grade=await page.locator('#trialQualityName').evaluate(el=>({height:el.getBoundingClientRect().height,line:parseFloat(getComputedStyle(el).lineHeight)}));
    assert.ok(grade.height<=grade.line+2,'quality name should occupy one line at '+width+' px');
    if(width===390){
      const dashboard=await page.locator('#cultivationPanel .cultivation-dashboard').boundingBox(),button=await page.locator('#bYear').boundingBox();
      assert.equal(await page.locator('#bBreak').isHidden(),true);
      assert.ok(button.width>=dashboard.width*.9,'mobile seclusion breakthrough action should span its row');
    }
    assert.deepEqual(errors,[]);await page.close();
  }
});
test('empty quality history adds no gap before breakthrough tools',async()=>{
  const {page,errors}=await pageAt(1920,900);
  await page.evaluate(()=>{S.qi=832;S.boost=1;render()});
  assert.equal(await page.locator('#daoCoHistory').isHidden(),true);
  const gap=await page.evaluate(()=>document.getElementById('trialTools').getBoundingClientRect().top-document.getElementById('brkFailureWarning').getBoundingClientRect().bottom);
  assert.ok(gap<=16,'empty history should not reserve vertical space after the failure warning');
  await page.evaluate(()=>{S.realm=1;DaoCo.restore(S);render()});
  assert.equal(await page.locator('#daoCoHistory').isVisible(),true);
  assert.match(await page.locator('#daoCoHistory').innerText(),/Chưa phân phẩm/);
  assert.deepEqual(errors,[]);await page.close();
});
test('primary cultivation and breakthrough precede optional activities',async()=>{
  const viewports=[[1920,1080],[1600,900],[1366,768],[1024,812],[375,812]];
  for(const [width,height] of viewports){
    for(const theme of ['dark','light']){
      const motion=theme==='light'?'reduce':'no-preference';
      const {page,errors}=await pageAt(width,height,theme,motion);
      await page.evaluate(()=>{
        Object.assign(S.daoCo.preparation,{purity:100,compression:100,meridians:100,instability:0});
        S.log=Array.from({length:20},(_,i)=>({t:'Nén tu vi và dưỡng mạch '+i,c:'g'}));render();
      });
      const layout=await page.evaluate(()=>{
        const box=id=>{const r=document.querySelector(id.startsWith('.')?id:'#'+id).getBoundingClientRect();return {top:r.top,bottom:r.bottom}};
        return {scroll:document.documentElement.scrollHeight,horizontal:document.documentElement.scrollWidth-innerWidth,
          dao:box('daoCoPanel'),trial:box('trialPanel'),inventory:box('.inventory-panel'),
          journal:box('.layout-grid .journal'),shortcuts:box('secondaryShortcuts')};
      });
      assert.equal(layout.horizontal,0);
      assert.equal(await page.locator('#daoCoStats .dao-co-stat').count(),4);
      assert.equal(await page.locator('.dao-co-actions button').count(),4);
      for(const img of await page.locator('.dao-co-actions img').all()){
        assert.deepEqual(await img.evaluate(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight,getComputedStyle(el).objectFit]}),[360,215,'cover']);
      }
      assert.equal(await page.evaluate(()=>{
        const ids=['cultivationPanel','trialPanel','daoCoPanel','secondaryActivities'];
        return ids.every((id,i)=>i===ids.length-1||Boolean(document.getElementById(id).compareDocumentPosition(document.getElementById(ids[i+1]))&Node.DOCUMENT_POSITION_FOLLOWING));
      }),true,'source order must keep primary progression before optional activities');
      if(width<860)assert.ok(layout.trial.bottom<layout.dao.top&&layout.dao.bottom<layout.inventory.top&&
        layout.inventory.bottom<layout.journal.top&&layout.journal.bottom<layout.shortcuts.top,
        'mobile order must keep progression first, then inventory, journal and secondary windows');
      await page.locator('#expandJournal').click();
      const reader=await page.locator('#readerLog').evaluate(el=>({overflow:getComputedStyle(el).overflowY,scroll:el.scrollHeight,client:el.clientHeight}));
      assert.equal(reader.overflow,'auto');
      assert.ok(reader.scroll>reader.client,'journal window must scroll internally');
      await page.locator('#closeJournal').click();
      if(width>=860){
      }else{
        assert.ok(layout.scroll>height,'mobile should scroll naturally');
      }
      if(theme==='dark'||width===375||width===1920)await page.screenshot({path:path.join(evidenceDir,`phase5-restored-${width}-${theme}.png`)});
      if(width===375){
        await page.locator('#daoCoPanel').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(evidenceDir,`phase5-restored-panel-375-${theme}.png`)});
      }
      assert.deepEqual(errors,[]);await page.close();
    }
  }
});
