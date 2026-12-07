'use strict';
// Node Playwright equivalent of the eight default release-browser cases in phase0-browser.py.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const DEV=__dirname,ROOT=path.resolve(DEV,'..');
const URL='file:///'+path.join(ROOT,'index.html').replace(/\\/g,'/').replace(/ /g,'%20');
const KEY='tutien_save_v2';
const executablePath='C:/Users/ADMIN/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe';
const counts={PASS:0,FAIL:0,BLOCKED:0,'NOT RUN':0};
async function check(name,run){
  try{const detail=await run();counts.PASS++;console.log('[PASS] '+name+(detail?' | '+detail:''))}
  catch(error){counts.FAIL++;console.log('[FAIL] '+name+' | '+error.stack)}
}
async function page(context,stored){
  const pg=await context.newPage(),errors=[];
  pg.on('pageerror',err=>errors.push(String(err)));
  pg.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
  await pg.route('https://fonts.googleapis.com/**',route=>route.fulfill({body:'',contentType:'text/css'}));
  await pg.addInitScript(({key,value})=>{Math.random=()=>.48;if(value!==null)localStorage.setItem(key,value)}, {key:KEY,value:stored??null});
  await pg.goto(URL,{waitUntil:'load'});pg.setDefaultTimeout(2200);
  return {pg,errors};
}
async function start(pg){
  await pg.locator('#rAuto').click();
  await pg.locator('#nameIn').fill('Kiểm thử Phase 0');
  await pg.locator('#nameIn').press('Enter');
  assert.equal(await pg.locator('#roll').isHidden(),true);
  await pg.evaluate(()=>{stopAuto();S.evT=1e9;S.pT=1e9});
}
async function visual(browser,width,height){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference'});
  try{
    const {pg,errors}=await page(context);
    assert.equal(await pg.locator('#emptySlot').isVisible(),true);
    assert.equal(await pg.locator('#continueGame').isHidden(),true);
    assert.equal(await pg.locator('#rGo').isDisabled(),true);
    assert.equal(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    await start(pg);
    assert.equal(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.equal(await pg.locator('#pname').innerText(),'Kiểm thử Phase 0');
    assert.equal(await pg.locator('#emptyInventory').isVisible(),true);
    for(const button of ['bCult','bYear','bExp','bPlant','bAlch']){
      if(button==='bAlch')await pg.evaluate(()=>{S.herb=5;S.hqs=5;render()});
      const retreatBefore=button==='bYear'?await pg.evaluate(()=>({month:S.m,qi:S.qi})):null;
      await pg.locator('#'+button).click();
      if(button==='bAlch')await pg.locator('#cfy').click();
      if(button==='bYear'){
        const after=await pg.evaluate(()=>({month:S.m,qi:S.qi,summary:S.log[0]?.t||''}));
        assert.ok(after.month>retreatBefore.month,'retreat must spend time');
        assert.ok(after.qi>retreatBefore.qi,'retreat must grant cultivation');
        assert.match(after.summary,/Bế quan/);
        assert.equal(await pg.locator('#fx').isHidden(),true,'short retreat reports inline');
      }
      if(button!=='bCult'&&button!=='bYear'){
        await pg.locator('#fxres').waitFor({state:'visible',timeout:6000});
        assert.ok(await pg.locator('#fxl').innerText());
        assert.equal(await pg.locator('#fxim').evaluate(im=>im.decode().then(()=>im.naturalWidth>0)),true);
        assert.equal(await pg.locator('#fxim').evaluate(im=>im.getBoundingClientRect().right<=innerWidth),true);
        await pg.locator('#fxok').click();
      }
      await pg.evaluate(()=>stopAuto());
      if(await pg.locator('#ev').isVisible()){
        assert.equal(await pg.evaluate(()=>document.querySelector('main').inert),true);
        await pg.locator('#evO button:enabled').first().click();
        await pg.evaluate(()=>stopAuto());
      }
    }
    await pg.locator('#bBag').click();
    assert.equal(await pg.locator('#bag').isVisible(),true);
    assert.equal(await pg.evaluate(()=>document.querySelector('main').inert),true);
    await pg.keyboard.press('Tab');
    assert.equal(await pg.evaluate(()=>$('bag').contains(document.activeElement)),true);
    await pg.keyboard.press('Escape');
    assert.equal(await pg.locator('#bag').isHidden(),true);
    assert.equal(await pg.evaluate(()=>document.activeElement.id),'bBag');
    assert.deepEqual(errors,[]);
    return `${width}x${height}, 5 activities, bag, keyboard focus and decoded result images`;
  }finally{await context.close()}
}
async function saves(browser){
  const fixture=path.join(DEV,'fixtures');
  for(const [source,visible] of [['f10-corrupt-json.txt',false],['f11-invalid-realm.json',false],
    ['f01-choose-screen.json',false],['f08-dead-pending-reincarnation.json',false],
    ['f03-pending-event-numeric.json',true]]){
    const context=await browser.newContext();
    try{
      const {pg,errors}=await page(context,fs.readFileSync(path.join(fixture,source),'utf8'));
      assert.equal(await pg.locator('#continueGame').isVisible(),visible,source);
      if(visible){
        await pg.locator('#continueGame').click();
        assert.equal(await pg.locator('#ev').isVisible(),true);
        await pg.locator('#evO button:enabled').first().click();
        await pg.evaluate(()=>stopAuto());
        assert.equal(await pg.evaluate(()=>S.ev===null),true);
      }
      assert.deepEqual(errors,[]);
    }finally{await context.close()}
  }
  const valid=JSON.parse(fs.readFileSync(path.join(fixture,'f02-early-life.json'),'utf8'));
  delete valid.name;
  const context=await browser.newContext();
  try{
    const {pg,errors}=await page(context,JSON.stringify(valid));
    assert.equal(await pg.locator('#roll').isVisible(),true);
    assert.equal(await pg.locator('#emptySlot').isVisible(),true);
    assert.equal(await pg.locator('#continueGame').isHidden(),true);
    assert.deepEqual(errors,[]);
  }finally{await context.close()}
}
async function reopen(){
  const parent=path.join(DEV,'results','local');fs.mkdirSync(parent,{recursive:true});
  const profile=fs.mkdtempSync(path.join(parent,'phase7-profile-'));
  try{
    for(let opening=0;opening<2;opening++){
      const ctx=await chromium.launchPersistentContext(profile,{headless:true,executablePath,args:['--disable-background-networking']});
      try{
        const {pg,errors}=await page(ctx);
        if(opening===0){await start(pg);await pg.evaluate(()=>{S.stone=42;save()});await pg.reload()}
        await pg.locator('#continueGame').click();
        assert.equal(await pg.evaluate(()=>S.stone===42&&S.name==='Kiểm thử Phase 0'),true);
        await pg.evaluate(()=>{stopAuto();$('backToMenu').click()});
        assert.equal(await pg.locator('#continueGame').isVisible(),true);
        assert.deepEqual(errors,[]);
      }finally{await ctx.close()}
    }
  }finally{
    const resolved=fs.realpathSync(profile);
    if(path.dirname(resolved)!==fs.realpathSync(parent)||!path.basename(resolved).startsWith('phase7-profile-'))
      throw Error('Unsafe profile cleanup path: '+resolved);
    fs.rmSync(resolved,{recursive:true,maxRetries:3,retryDelay:100});
  }
}
async function missingImage(browser){
  const ctx=await browser.newContext();
  try{
    const {pg,errors}=await page(ctx);await start(pg);
    await pg.evaluate(()=>{IMG.bicanh='img/__phase0_missing__.jpg';S.ev=EV.findIndex(e=>e.img==='bicanh');render()});
    await pg.waitForFunction(()=>$('evim').src.endsWith($('evim').dataset.symbol)&&$('evim').naturalWidth>0);
    assert.equal(await pg.locator('#evim').isVisible(),true);
    await pg.evaluate(()=>$('evim').src='img/__missing_symbol__.svg');
    await pg.waitForFunction(()=>$('evim').complete&&$('evim').naturalWidth===0);
    assert.equal(await pg.locator('#evim').isHidden(),true);
    assert.ok(await pg.locator('#evO button:enabled').count()>0);
    assert.ok(errors.every(msg=>msg.includes('ERR_FILE_NOT_FOUND')),JSON.stringify(errors));
  }finally{await ctx.close()}
}
async function breakthrough(browser){
  const ctx=await browser.newContext({reducedMotion:'reduce'});
  try{
    const {pg,errors}=await page(ctx);await start(pg);
    await pg.evaluate(()=>{S.life=17;S.m=203;render()});
    await pg.locator('#bYear').click();
    assert.equal(await pg.locator('#cf').isVisible(),true);
    await pg.keyboard.press('Escape');await pg.evaluate(()=>stopAuto());
    assert.equal(await pg.locator('#cf').isHidden(),true);
    assert.equal(await pg.evaluate(()=>S.m===203&&!S.dead),true);
    await pg.evaluate(()=>{S.life=LIFE[0];S.qi=need();S.bdp={0:1};render()});
    await pg.locator('#bBreak').click();
    assert.equal(await pg.locator('#tribu').isHidden(),true);
    await pg.locator('#fxres').waitFor({state:'visible',timeout:10000});
    assert.equal(await pg.evaluate(()=>S.realm===1&&S.bdp[0]===0&&JSON.parse(localStorage.getItem(KEY)).realm===1),true);
    assert.deepEqual(errors,[]);
  }finally{await ctx.close()}
}
async function resultCrop(browser){
  const ctx=await browser.newContext({viewport:{width:720,height:420},reducedMotion:'no-preference'});
  try{
    const {pg,errors}=await page(ctx);await start(pg);
    await pg.locator('#bPlant').click();await pg.locator('#fxres').waitFor({state:'visible',timeout:6500});
    const details=await pg.locator('#fxim').evaluate(async im=>{await im.decode();const {width,height}=im.getBoundingClientRect();const style=getComputedStyle(im);return{source:[im.naturalWidth,im.naturalHeight],bounds:[width,height],fit:style.objectFit}});
    assert.deepEqual(errors,[]);
    const [natural,bounds]=[details.source,details.bounds];
    const crop=1-Math.min(natural[0]/natural[1],bounds[0]/bounds[1])/Math.max(natural[0]/natural[1],bounds[0]/bounds[1]);
    if(details.fit==='cover'&&crop>.05)throw Error(`Card art loses ${Math.round(crop*100)}% of one axis | ${JSON.stringify(details)}`);
    assert.ok(['contain','cover'].includes(details.fit)&&(details.fit==='contain'||crop<=.05));
    await pg.locator('#fxok').click();await pg.locator('#bYear').click();
    assert.equal(await pg.locator('#fxim').evaluate(im=>getComputedStyle(im).objectFit),'cover');
    return JSON.stringify(details);
  }finally{await ctx.close()}
}
async function performance(browser){
  const ctx=await browser.newContext({reducedMotion:'reduce'});
  try{
    const {pg,errors}=await page(ctx);await start(pg);
    const assets=await pg.evaluate(async()=>{const start=performance.now();const images=await Promise.all(Object.entries(IMG).map(async([id,src])=>{const im=new Image();im.src=src;await im.decode();return[id,im.naturalWidth,im.naturalHeight]}));return{images,ms:Math.round(performance.now()-start)}});
    const cdp=await ctx.newCDPSession(pg);
    await cdp.send('HeapProfiler.collectGarbage');const before=(await cdp.send('Runtime.getHeapUsage')).usedSize;
    for(let round=0;round<5;round++)await pg.evaluate(()=>{for(let i=0;i<50;i++){S.qi=0;bequan(12);if(fxBusy)fxClose();stopAuto()}for(let i=0;i<50;i++){openBag();closeBag();stopAuto()}});
    await cdp.send('HeapProfiler.collectGarbage');const after=(await cdp.send('Runtime.getHeapUsage')).usedSize;
    assert.deepEqual(errors,[]);console.log('[INFO] '+JSON.stringify({assets,heapBefore:before,heapAfter:after}));
    assert.ok(after-before<4*1024*1024,`retained heap ${after-before}`);
  }finally{await ctx.close()}
}
async function main(){
  const requested=process.argv.slice(2).filter(arg=>arg.startsWith('--case=')).map(arg=>arg.slice(7));
  const cases={desktop:['desktop gameplay and UI',b=>visual(b,1440,900)],mobile:['mobile gameplay and UI',b=>visual(b,360,740)],
    'save-visibility':['isolated save visibility and pending event',saves],
    'save-reopen':['reload and close/reopen with isolated profile',()=>reopen()],
    'image-fallback':['missing event image fallback',missingImage],
    breakthrough:['retreat confirmation and breakthrough result persists',breakthrough],
    'result-crop':['result artwork marked as full card preserves aspect and content',resultCrop],
    performance:['image decode and retained JS heap',performance]};
  const keys=process.argv.includes('--performance')?['performance']:requested.length?requested:
    ['desktop','mobile','save-visibility','save-reopen','image-fallback','breakthrough','result-crop'];
  for(const key of keys)if(!cases[key])throw Error('Unknown browser case: '+key);
  const browser=await chromium.launch({executablePath,args:['--disable-background-networking']});
  console.log('[INFO] Chromium '+browser.version());
  try{for(const key of keys)await check(cases[key][0],()=>cases[key][1](browser))}
  finally{await browser.close()}
  console.log('PHASE0_COUNTS '+JSON.stringify(counts));
  process.exitCode=counts.FAIL?1:0;
}
main().catch(error=>{counts.FAIL++;console.log('[FAIL] runner | '+error.stack);console.log('PHASE0_COUNTS '+JSON.stringify(counts));process.exitCode=1});
