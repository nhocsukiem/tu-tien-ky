'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const path=require('node:path');
const os=require('node:os');
const root=path.resolve(__dirname,'..');
const url='file:///'+path.join(root,'index.html').replace(/\\/g,'/').replace(/ /g,'%20');
const chromiumPath='C:/Users/ADMIN/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe';
let browser;
test.before(async()=>{browser=await chromium.launch({executablePath:chromiumPath})});
test.after(async()=>{await browser?.close()});
async function pageAt(width,height,theme='dark',motion='no-preference'){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:motion});
  const errors=[];page.on('pageerror',e=>errors.push(e.stack));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await page.goto(url);
  await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;S.rolling=false;S.paused=true;S.realm=0;S.life=5000;S.qi=need()*.76;S.evT=1e9;S.pT=1e9;render()},theme);
  return {page,errors};
}
test('Dao Co help closes other hints, outside click and Escape on desktop/mobile',async()=>{
  for(const [width,height] of [[1280,900],[375,812]]){
    const {page,errors}=await pageAt(width,height,width===375?'light':'dark');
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
test('mobile journal stays compact, scrolls in place and opens the complete reader',async()=>{
  for(const [width,height] of [[375,812],[768,812]]){
    const {page,errors}=await pageAt(width,height);
    await page.evaluate(()=>{
      S.log=Array.from({length:20},(_,i)=>({t:'Ghi chép kiểm thử '+i,c:i%2?'y':'g',kind:'cultivation'}));
      render();
    });
    assert.equal(await page.locator('#log p').count(),20);
    const log=page.locator('#log');
    assert.deepEqual(await log.evaluate(el=>({overflow:getComputedStyle(el).overflowY,scrollable:el.scrollHeight>el.clientHeight})),{overflow:'auto',scrollable:true});
    if(width===375){
      await log.scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-journal-preview-375.png')});
    }
    await log.hover();
    await page.mouse.wheel(0,260);
    await page.waitForFunction(()=>$('log').scrollTop>0);
    const offset=await log.evaluate(el=>el.scrollTop);
    if(width===375)await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-journal-scrolled-375.png')});
    await page.locator('#expandJournal').click();
    assert.equal(await page.locator('#readerLog p:visible').count(),20);
    if(width===375)await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-journal-expanded-375.png')});
    await page.locator('#closeJournal').click();
    assert.equal(await log.evaluate(el=>el.scrollTop),offset);
    await page.locator('#journalNotes').check({force:true});
    assert.equal(await page.locator('#log p').count(),10);
    await page.locator('#expandJournal').click();
    assert.equal(await page.locator('#readerLog p:visible').count(),10);
    await page.locator('#closeJournal').click();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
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
    await page.goto(url);
    await page.evaluate(()=>{
      stopAuto();S.rolling=false;S.paused=true;S.life=5000;
      S.log=Array.from({length:20},(_,i)=>({t:'Ghi chép vuốt '+i,c:'g',kind:'cultivation'}));render();
    });
    const log=page.locator('#log');
    await log.scrollIntoViewIfNeeded();
    const box=await log.boundingBox(),x=box.x+box.width/2,start=box.y+box.height-25,end=box.y+30;
    const cdp=await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y:start,id:1}]});
    for(let step=1;step<=6;step++){
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:start+(end-start)*step/6,id:1}]});
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(()=>$('log').scrollTop>0);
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
    assert.ok((await page.locator('#daoCoPanel').boundingBox()).height<420,'Dao Co panel should stay compact');
    if(name==='desktop-dark'||name==='mobile-light'){
      await page.locator('#daoCoPanel').scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(root,'dev','results','local','phase5-after-'+name+'.png'),fullPage:true});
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
        cultivation:style('#bCult').color,
        retreat:style('#bYear').color,
        cultivationArt:style('#bCult').backgroundImage,
        retreatArt:style('#bYear').backgroundImage
      };
    });
    const channels=color=>color.match(/\d+/g).slice(0,3).map(Number);
    assert.ok(channels(colors.panel).every(value=>value>200),`Dao Co panel should be light: ${JSON.stringify(colors)}`);
    assert.ok(channels(colors.text).every(value=>value<100),'Dao Co text should remain dark');
    assert.ok(channels(colors.disabled).every(value=>value>200),'disabled preparation should match the light theme');
    assert.ok(channels(colors.cultivation).every(value=>value<100),'cultivation label should contrast with its light image overlay');
    assert.ok(channels(colors.retreat).every(value=>value<100),'retreat label should contrast with its light image overlay');
    assert.match(colors.cultivationArt,/be-quan-tu-luyen\.jpg/);
    assert.match(colors.retreatArt,/retreat-cave\.webp/);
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
    const layout=await body.evaluate(el=>{
      const css=getComputedStyle(el),box=el.getBoundingClientRect();
      const children=[...el.children].map(item=>item.getBoundingClientRect());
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
  assert.match(await page.locator('.dao-co-result-rows').innerText(),/95 → 100 \+5/);
  assert.equal(await page.locator('#fxim').getAttribute('src'),'img/dao-co/purity.webp');
  assert.equal(await page.locator('#fxim').evaluate(i=>i.decode().then(()=>i.naturalWidth)),360);
  await page.locator('#fxok').click();
  assert.equal(await page.locator('#fx').isHidden(),true);
  assert.equal(await page.locator('#daoCoPurity').isDisabled(),true);
  assert.equal(await page.locator('#daoCoCompression').isEnabled(),true);
  assert.deepEqual(errors,[]);await page.close();
});
test('all four Dao Co cinematics fit desktop and mobile, then restore the two-column controls',async()=>{
  const sequence=[
    ['Purity','purity',3,[55,0,35,0],['40 → 55 +15']],
    ['Compression','compression',2,[55,20,35,12],['0 → 20 +20','0 → 12 +12']],
    ['Meridians','meridians',3,[55,20,50,0],['35 → 50 +15','12 → 0 −12']],
    ['Stability','stability',2,[55,40,50,0],['12 → 0 −12']]
  ];
  for(const [width,height] of [[1920,900],[390,844],[320,568]]){
    const {page,errors}=await pageAt(width,height,width===390?'light':'dark');
    assert.equal(await page.title(),'Tu Tiên Ký');
    assert.equal(page.url(),url);
    const panel=page.locator('#daoCoPanel'),overlay=page.locator('#fx');
    const art=overlay.locator('#fxim');
    const initialMonth=await page.evaluate(()=>S.m);
    await page.evaluate(()=>{
      window.daoCoTestWrites=0;
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key===KEY)window.daoCoTestWrites++;
        return write.call(this,key,value);
      };
    });
    let elapsed=0;
    let writes=0;
    const labels=await panel.locator('.dao-co-stat span').allTextContents();
    assert.deepEqual(labels,['Tinh thuần','Mức nén tu vi','Kinh mạch','Bất ổn']);
    const colors=await panel.locator('.dao-co-stat strong').evaluateAll(items=>items.map(i=>getComputedStyle(i).color));
    const expectedColors=width===390
      ? ['rgb(33, 107, 86)','rgb(128, 93, 28)','rgb(40, 103, 140)','rgb(162, 63, 50)']
      : ['rgb(83, 214, 173)','rgb(233, 187, 89)','rgb(114, 185, 233)','rgb(217, 119, 87)'];
    assert.deepEqual(colors,expectedColors);
    for(const summary of await panel.locator('.dao-co-help summary').all()){
      await summary.focus();
      await page.keyboard.press('Enter');
      const tooltip=await summary.locator('..').locator('p').boundingBox();
      assert.ok(tooltip&&tooltip.x>=0&&tooltip.x+tooltip.width<=width);
      await summary.click();
    }
    async function assertPanelLayout(){
      assert.equal(await panel.evaluate(el=>{
        const within=(rect,bounds)=>rect.left>=bounds.left&&rect.right<=bounds.right&&
          rect.top>=bounds.top&&rect.bottom<=bounds.bottom;
        const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
        const bounds=el.getBoundingClientRect();
        const stats=[...el.querySelectorAll('.dao-co-stat')];
        const buttons=[...el.querySelectorAll('.dao-co-actions button')];
        const rects=[...stats,...buttons].map(item=>item.getBoundingClientRect());
        const words=[...el.querySelectorAll('.dao-co-stat span,.dao-co-actions button strong,.dao-co-actions small')];
        return rects.every((rect,i)=>within(rect,bounds)&&!rects.slice(i+1).some(next=>overlaps(rect,next)))&&
          words.every(item=>item.scrollWidth<=item.clientWidth&&item.scrollHeight<=item.clientHeight)&&
          buttons[0].offsetTop===buttons[1].offsetTop&&buttons[2].offsetTop===buttons[3].offsetTop&&
          stats[0].offsetTop===stats[1].offsetTop&&stats[2].offsetTop===stats[3].offsetTop&&
          buttons.every(item=>item.querySelector('img').getBoundingClientRect().width>0)&&
          document.documentElement.scrollWidth<=innerWidth;
      }),true,'no overlap, clipping, or overflow at '+width+' px');
    }
    assert.equal(await page.locator('#daoCoCompression').isDisabled(),true);
    assert.equal(await page.locator('#daoCoStability').isDisabled(),true);
    for(const [suffix,asset,months,expected,changes] of sequence){
      // Nén thêm một lần để tạo bất ổn sau khi Cường hóa đã đưa chỉ số về 0.
      if(suffix==='Stability'){
        await page.locator('#daoCoCompression').click();
        await overlay.locator('#fxok').click();
        elapsed+=2;
        writes++;
      }
      const button=page.locator('#daoCo'+suffix);
      await assertPanelLayout();
      const panelHeight=(await panel.boundingBox()).height;
      assert.equal(await button.isEnabled(),true);
      await button.click();
      const committedSave=await page.evaluate(()=>localStorage.getItem(KEY));
      assert.equal(await overlay.isVisible(),true);
      assert.equal(await overlay.getAttribute('data-tier'),'dao-co');
      assert.equal(await art.getAttribute('src'),'img/dao-co/'+asset+'-motion.webp');
      assert.deepEqual(await art.evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight]}),[540,324]);
      const box=await overlay.locator('#fxres').boundingBox(),image=await art.boundingBox();
      assert.ok(Math.abs(box.x+box.width/2-width/2)<2&&Math.abs(box.y+box.height/2-height/2)<2);
      assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height);
      assert.ok(Math.abs(image.width/image.height-16/9)<.01&&image.width>=Math.min(width-70,530));
      assert.ok(image.width<=576&&await art.evaluate(el=>getComputedStyle(el).objectFit)==='scale-down');
      if(width>1000)assert.ok(box.width>=640&&box.width<=720);
      assert.ok((await overlay.locator('.dao-co-result-description').innerText()).endsWith('.'));
      assert.deepEqual(await overlay.locator('.dao-co-result-rows dd').allTextContents(),[...changes,months+' tháng']);
      assert.equal(await overlay.locator('.dao-co-loss').count(),suffix==='Compression'?1:0);
      assert.equal(await overlay.locator('#fxres').evaluate(el=>el.scrollHeight<=el.clientHeight),true);
      assert.equal(await page.locator('main').evaluate(el=>el.inert),true);
      assert.equal(await panel.locator('button:enabled').count(),0);
      assert.equal(await page.evaluate(()=>prepareDaoCo('purity')),false);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'fxok');
      if(suffix==='Compression'&&width!==320){
        await page.screenshot({path:path.join(os.tmpdir(),'tu-tien-ky-phase5-'+width+'.png')});
      }
      if(suffix==='Meridians')await page.keyboard.press('Escape');
      else await overlay.locator('#fxok').click();
      await overlay.waitFor({state:'hidden'});
      assert.equal(await art.getAttribute('src'),null);
      assert.equal(await page.locator('main').evaluate(el=>el.inert),false);
      assert.equal(await page.evaluate(()=>localStorage.getItem(KEY)),committedSave);
      assert.equal(await page.evaluate(()=>window.daoCoTestWrites),++writes);
      assert.equal(await page.evaluate(()=>document.activeElement.id),
        suffix==='Stability'?'daoCoPurity':'daoCo'+suffix);
      elapsed+=months;
      assert.equal(await page.evaluate(()=>S.m),initialMonth+elapsed);
      assert.deepEqual(await panel.locator('meter').evaluateAll(items=>items.map(item=>item.value)),expected);
      assert.ok(Math.abs(panelHeight-(await panel.boundingBox()).height)<=20,'no permanent height increase from the cinematic');
      await assertPanelLayout();
    }
    assert.equal(await page.locator('#daoCoStability').isDisabled(),true);
    assert.equal(await page.locator('#daoCoCompression').isEnabled(),true);
    assert.match(await page.locator('#log').innerText(),/Mức nén tu vi 20 → 40/);
    assert.doesNotMatch(await page.locator('#log').innerText(),/\b(purity|compression|meridians|instability)\b/);
    assert.deepEqual(errors,[]);await page.close();
  }
});
test('legacy Dao Co entries are translated in both journal views without changing stored text',async()=>{
  const {page,errors}=await pageAt(1280,900);
  const old='Nén tu vi · 2 tháng · compression 20 → 40 · instability 0 → 12.';
  await page.evaluate(text=>{S.log.unshift({t:text,c:'g',kind:'cultivation'});render()},old);
  const translated=/Nén tu vi · 2 tháng · Mức nén tu vi 20 → 40 · Bất ổn 0 → 12/;
  assert.match(await page.locator('#log').innerText(),translated);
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
    if(realm<2)await page.locator('#ev').screenshot({path:path.join(root,'dev','results','local','phase5-event-'+(realm?'cave':'spring')+'.png')});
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
  await page.locator('#fx').screenshot({path:path.join(root,'dev','results','local','phase5-result-truc-co.png')});
  assert.deepEqual(errors,[]);await page.close();
});
test('keyboard skips locked actions and 375 CSS px keeps controls visible',async()=>{
  const {page,errors}=await pageAt(375,812,'dark');
  await page.locator('#daoCoPurity').focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'daoCoMeridians');
  const boxes=await page.locator('.dao-co-actions button').evaluateAll(items=>items.map(i=>i.getBoundingClientRect().toJSON()));
  assert.ok(boxes.every(box=>box.left>=0&&box.right<=375),'all actions remain within viewport');
  assert.deepEqual(errors,[]);await page.close();
});
test('breakthrough preview keeps grade together and mobile action spans row',async()=>{
  for(const width of [1920,390]){
    const {page,errors}=await pageAt(width,900);
    await page.evaluate(()=>{S.qi=832;S.boost=1;render()});
    const grade=await page.locator('#trialQualityName').evaluate(el=>({height:el.getBoundingClientRect().height,line:parseFloat(getComputedStyle(el).lineHeight)}));
    assert.ok(grade.height<=grade.line+2,'quality name should occupy one line at '+width+' px');
    if(width===390){
      const call=await page.locator('.trial-call').boundingBox(),button=await page.locator('#bBreak').boundingBox();
      assert.ok(Math.abs(call.width-button.width)<2,'mobile breakthrough button should span the call area');
    }
    assert.deepEqual(errors,[]);await page.close();
  }
});
test('empty quality history adds no gap before breakthrough tools',async()=>{
  const {page,errors}=await pageAt(1920,900);
  await page.evaluate(()=>{S.qi=832;S.boost=1;render()});
  assert.equal(await page.locator('#daoCoHistory').isHidden(),true);
  const gap=await page.evaluate(()=>document.getElementById('trialTools').getBoundingClientRect().top-document.querySelector('#trialPanel .trial-body').getBoundingClientRect().bottom);
  assert.ok(gap<=8,'empty history should not reserve vertical space');
  await page.evaluate(()=>{S.realm=1;DaoCo.restore(S);render()});
  assert.equal(await page.locator('#daoCoHistory').isVisible(),true);
  assert.match(await page.locator('#daoCoHistory').innerText(),/Chưa phân phẩm/);
  assert.deepEqual(errors,[]);await page.close();
});
test('restored panel order keeps preparation actions visible and breakthrough last',async()=>{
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
        const box=id=>{const r=document.getElementById(id).getBoundingClientRect();return {top:r.top,bottom:r.bottom}};
        const log=document.getElementById('log');
        return {scroll:document.documentElement.scrollHeight,horizontal:document.documentElement.scrollWidth-innerWidth,
          dao:box('daoCoPanel'),trial:box('trialPanel'),explore:box('explorePanel'),alchemy:box('alchemyPanel'),
          journalOverflow:getComputedStyle(log).overflowY,logScroll:log.scrollHeight,logClient:log.clientHeight};
      });
      assert.equal(layout.horizontal,0);
      assert.equal(await page.locator('#daoCoStats .dao-co-stat').count(),4);
      assert.equal(await page.locator('.dao-co-actions button').count(),4);
      for(const img of await page.locator('.dao-co-actions img').all()){
        assert.deepEqual(await img.evaluate(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight,getComputedStyle(el).objectFit]}),[360,215,'cover']);
      }
      assert.ok(layout.dao.bottom<layout.explore.top&&layout.alchemy.bottom<layout.trial.top,'breakthrough must follow alchemy');
      if(width>=860){
        assert.equal(layout.journalOverflow,'auto');
        assert.ok(layout.logScroll>layout.logClient,'journal must retain internal scrolling');
      }else{
        assert.ok(layout.scroll>height,'mobile should scroll naturally');
        assert.equal(layout.journalOverflow,'auto');
        assert.ok(layout.logScroll>layout.logClient,'mobile journal preview should scroll internally');
      }
      if(theme==='dark'||width===375||width===1920)await page.screenshot({path:path.join(root,'dev','results','local',`phase5-restored-${width}-${theme}.png`)});
      if(width===375){
        await page.locator('#daoCoPanel').scrollIntoViewIfNeeded();
        await page.screenshot({path:path.join(root,'dev','results','local',`phase5-restored-panel-375-${theme}.png`)});
      }
      assert.deepEqual(errors,[]);await page.close();
    }
  }
});
