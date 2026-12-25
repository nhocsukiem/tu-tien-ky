'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const base=process.env.V280_TARGET_URL||'http://127.0.0.1:8765/';
const evidence=path.join(root,'qa/evidence/v280-final');
fs.mkdirSync(evidence,{recursive:true});
const fixture=fs.readFileSync(path.join(root,'qa/fixtures/final/QA-ascension-ready.save'),'utf8');
const v272=fs.readFileSync(path.join(root,'qa/fixtures/final/generated-v272.save'),'utf8');
const results=[];
async function session(engine,options={}){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport:options.viewport||{width:1280,height:800},reducedMotion:options.reducedMotion||'no-preference'});
  await context.addInitScript(({raw,ack,backup})=>{
    localStorage.setItem('thamuyen_analytics_choice','declined');
    if(raw&&!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',raw);
    if(ack&&!localStorage.getItem('tutien_changelog_ack_v1'))localStorage.setItem('tutien_changelog_ack_v1',ack);
    if(backup&&!localStorage.getItem('tutien_save_v2_recovery_backup'))localStorage.setItem('tutien_save_v2_recovery_backup',backup);
  },{raw:options.save||null,ack:options.ack||null,backup:options.backup||null});
  if(base.startsWith('http://127.0.0.1:8765/'))await context.route(base+'**',route=>{
    const url=new URL(route.request().url());
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
    const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
    return route.fulfill({status:200,contentType:mime,body:fs.readFileSync(file)});
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(7000);
  await page.goto(base,{waitUntil:'load',timeout:20000});
  await page.waitForFunction(()=>typeof showMenu==='function'&&typeof APP_VERSION==='string',null,{timeout:10000});
  if(await page.locator('#analyticsConsent').isVisible())await page.locator('#declineAnalyticsConsent').click();
  if(!options.keepNotice&&await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();
  if(options.save)await page.locator('#continueGame').click();
  return {browser,context,page,errors};
}
async function run(name,engine,fn,options){
  if(process.env.V280_ONLY&&!name.includes(process.env.V280_ONLY))return;
  let s;
  try{s=await session(engine,options);const detail=await fn(s);assert.deepEqual(s.errors,[]);results.push({name,status:'PASS',detail});}
  catch(error){results.push({name,status:'FAIL',detail:error.stack||String(error)});}
  finally{await s?.browser.close()}
}
async function main(){
  for(const [engineName,engine] of [['chromium',chromium],['webkit',webkit]]){
    await run(engineName+' genuine V2.7.2 save',engine,async({page})=>{
      assert.equal(await page.evaluate(()=>S.name),'QA V272 Goc');
      assert.equal(await page.evaluate(()=>S.rolling),false);
      await page.reload({waitUntil:'load'});
      await page.waitForFunction(()=>SaveManager.isCurrent());
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'start');
      await page.locator('#continueGame').click();
      await page.waitForFunction(()=>S.name==='QA V272 Goc');
      assert.equal(await page.evaluate(()=>S.name),'QA V272 Goc');
      return 'V2.7.2 tag generated save loaded and reloaded';
    },{save:v272});
    await run(engineName+' ascension and reload',engine,async({page,context})=>{
      if(await page.evaluate(()=>ScreenManager.current()==='start'))await page.locator('#continueGame').click();
      await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false);render();save()});
      assert.equal(await page.evaluate(()=>S.realm),8);
      await page.locator('#trialPrepare').click();
      await page.locator('#scStart').click();
      await page.evaluate(()=>{stopAuto();Math.random=()=>0;for(let i=0;i<30&&!S.seclusion.breakthrough?.resolved;i++)seclusionTick();render();save()});
      assert.equal(await page.evaluate(()=>!!S.seclusion?.breakthrough?.resolved),true);
      await page.locator('#scAttempt').click();
      await page.waitForTimeout(150);
      assert.equal(await page.evaluate(()=>S.dead&&S.realm===TOP),true);
      assert.equal(await page.locator('#fx').isVisible(),true);
      const legacy=await page.evaluate(()=>S.legacy);
      await page.reload({waitUntil:'load'});
      assert.ok(await page.locator('#fx').isVisible(),JSON.stringify(await page.evaluate(()=>({dead:S.dead,realm:S.realm,reviewed:S.ascensionReviewed,deathShown:S.deathShown,screen:ScreenManager.current(),fx:$("fx").hidden,conflict:$("saveConflict").hidden}))));
      assert.equal(await page.evaluate(()=>S.legacy),legacy);
      await page.locator('#fxok').click();
      assert.equal(await page.locator('#journeySummary').isVisible(),true);
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#journeySummary').isVisible(),true);
      await page.locator('#journeyRebirth').click();
      assert.equal(await page.evaluate(()=>S.gen),2);
      assert.equal(await page.evaluate(()=>S.legacy),legacy);
      await page.reload({waitUntil:'load'});
      assert.equal(await page.evaluate(()=>S.gen),2);
      return {legacy,generation:2};
    },{save:fixture});
    await run(engineName+' import validation and first import',engine,async({page})=>{
      const before=await page.evaluate(()=>localStorage.getItem(SaveManager.key));
      const invalid=JSON.parse(fixture);invalid.name='   ';
      await page.locator('#importSave').setInputFiles({name:'invalid.save',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
      assert.equal(await page.evaluate(()=>localStorage.getItem(SaveManager.key)),before);
      await page.waitForFunction(()=>document.getElementById('saveRecoveryStatus').textContent.includes('Danh xưng'));
      delete invalid.name;
      await page.locator('#importSave').setInputFiles({name:'missing.save',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(invalid))});
      assert.equal(await page.evaluate(()=>localStorage.getItem(SaveManager.key)),before);
      await page.waitForFunction(()=>document.getElementById('saveRecoveryStatus').textContent.includes('Danh xưng'));
      await page.evaluate(()=>{localStorage.removeItem(SaveManager.key);showMenu()});
      await page.locator('#importSave').setInputFiles({name:'valid.save',mimeType:'application/json',buffer:Buffer.from(fixture)});
      await page.waitForFunction(()=>document.getElementById('saveRecoveryStatus').textContent==='Đã nhập bản lưu.');
      assert.match(await page.locator('#saveRecoveryStatus').innerText(),/^Đã nhập bản lưu\.$/);
      return 'invalid import preserved save; first import message accurate';
    },{save:fixture});
    await run(engineName+' changelog focus and persistence',engine,async({page})=>{
      await page.evaluate(()=>showMenu());
      await page.locator('#openChangelogMenu').click();
      await page.locator('#closeChangelog').click();
      await page.waitForTimeout(50);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'openChangelogMenu');
      assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_changelog_ack_v1')),'v2.8.0');
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#changelogDialog').isVisible(),false);
      return 'focus restored and acknowledgement persisted';
    });
    await run(engineName+' low-life preparation and final-realm failure',engine,async({page})=>{
      await page.evaluate(()=>{stopAuto();S.paused=true;S.life=Math.floor(S.m/12)+100;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false);render();save()});
      await page.locator('#trialPrepare').click();
      await page.locator('#scStart').click();
      await page.evaluate(()=>{stopAuto();for(let i=0;i<30&&!S.seclusion.breakthrough?.resolved;i++)seclusionTick();render();save()});
      assert.equal(await page.evaluate(()=>!!S.seclusion?.breakthrough?.resolved),true);
      assert.equal(await page.evaluate(()=>S.seclusion.months>=24),true);
      await page.evaluate(()=>{Math.random=()=>1});
      await page.locator('#scAttempt').click();
      assert.equal(await page.evaluate(()=>S.realm),8);
      assert.equal(await page.evaluate(()=>S.fails),1);
      assert.match(await page.locator('#scOutcome').innerText(),/Đột phá thất bại.*tu vi.*năm thọ nguyên/);
      return '24-month preparation retained below 10% life; final realm failure shown';
    },{save:fixture});
    await run(engineName+' reduced-effects single alchemy',engine,async({page})=>{
      await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false);$('reduceFx').checked=true;applyMotionSetting();render()});
      await page.locator('#shortcutAlchemy').click();
      await page.locator('.secondary-quick').first().locator('summary').click();
      await page.locator('#bAlch').click();
      assert.equal(await page.locator('#cf').isVisible(),true);
      await page.locator('#cfy').click();
      assert.ok(await page.locator('#fx').isVisible(),JSON.stringify(await page.evaluate(()=>({quote:DanDao.quote(S,'qi'),herb:S.herb,dead:S.dead,fxHidden:$('fx').hidden,reduced:reducedEffects(),ddHidden:$('ddPanel').hidden}))));
      assert.match(await page.locator('#fxl').innerText(),/Tụ Linh Đan/);
      await page.locator('#fxok').click();
      return 'single result card visible with reduced effects';
    },{save:fixture});
    await run(engineName+' old acknowledgement and history',engine,async({page})=>{
      await page.evaluate(()=>showMenu());
      assert.equal(await page.locator('#changelogDialog').isVisible(),true);
      await page.locator('#changelogHistory').click();
      assert.equal(await page.locator('.changelog-history-list button').count(),4);
      await page.locator('.changelog-history-list [data-version="v2.7.2"]').click();
      assert.match(await page.locator('#changelogSubtitle').innerText(),/V2.7.2/);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#changelogDialog').isVisible(),false);
      return 'prior acknowledgement reopened current notice; history navigable';
    },{ack:'v2.7.2',keepNotice:true});
    await run(engineName+' settings changelog focus',engine,async({page})=>{
      await page.locator('#openSettings').click();
      await page.locator('#openChangelogSettings').click();
      assert.equal(await page.locator('#changelogDialog').isVisible(),true);
      await page.locator('#continueFromChangelog').click();
      await page.waitForTimeout(50);
      assert.equal(await page.evaluate(()=>document.activeElement.id),'openSettings');
      return 'Settings opener restored';
    },{save:fixture});
  }
  await run('chromium failed Dan Kiep consequences',chromium,async({page})=>{
    await page.evaluate(()=>{stopAuto();S.paused=true;S.realm=1;DaoCo.restore(S);Seclusion.restore(S);S.seclusion.stageCleared=8;S.qi=need();(S.bdp??={})[1]=8;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false);render();save()});
    assert.ok(await page.evaluate(()=>canBreak()),JSON.stringify(await page.evaluate(()=>({qi:S.qi,need:need(),bd:bdHave(),boost:S.boost,insight:needsInsight(S),dead:S.dead,rolling:S.rolling,realm:S.realm}))));
    await page.locator('#trialPrepare').click();
    await page.locator('#scStart').click();
    await page.evaluate(()=>{stopAuto();for(let i=0;i<30&&!S.seclusion.breakthrough?.resolved;i++)seclusionTick();render();save();Math.random=()=>1});
    await page.locator('#scAttempt').click();
    for(let i=0;i<3;i++)await page.locator('#daoTribulationChoices button:not([disabled])').first().click();
    assert.match(await page.locator('#daoTribulationTitle').innerText(),/Đan Kiếp chưa thành/);
    assert.match(await page.locator('#daoTribulationText').innerText(),/năm thọ nguyên.*tu vi.*đan đột phá/);
    await page.screenshot({path:path.join(evidence,'dan-kiep-failure.png')});
    return await page.locator('#daoTribulationText').innerText();
  },{save:fixture});
  await run('chromium mobile inventory and touch targets',chromium,async({page})=>{
    await page.evaluate(()=>{stopAuto();S.paused=true;S.pill=2;S.heal=2;Math.random=()=>0;DaoNghiep.refine(S,Object.keys(DaoNghiep.recipes)[0]);render()});
    await page.locator('#bBag').click();
    const dimensions=await page.evaluate(()=>({filterWidth:document.getElementById('bagFilter').clientWidth,scrollWidth:document.getElementById('bagFilter').scrollWidth,tabs:[...document.querySelectorAll('#bagFilter button')].map(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height})),sort:document.querySelector('.bag-sort').getBoundingClientRect().width}));
    assert.ok(dimensions.tabs.length>=6&&dimensions.scrollWidth<=dimensions.filterWidth+1&&dimensions.tabs.every(tab=>tab.height>=44)&&dimensions.sort>=44);
    await page.screenshot({path:path.join(evidence,'inventory-mobile-360.png')});
    return dimensions;
  },{save:fixture,viewport:{width:360,height:640}});
  await run('chromium mobile entry with backup',chromium,async({page})=>{
    await page.evaluate(()=>showMenu());
    assert.equal(await page.locator('#restoreBackup').isVisible(),false);
    assert.equal(await page.locator('.entry-utilities').evaluate(el=>el.open),false);
    const name=await page.locator('#nameIn').boundingBox();
    assert.ok(name&&name.width>0&&name.y<568);
    await page.screenshot({path:path.join(evidence,'entry-backup-mobile-320.png')});
    return 'backup panel collapsed; character name accessible';
  },{save:fixture,backup:v272,viewport:{width:320,height:568}});
  await run('chromium light alchemy title',chromium,async({page})=>{
    await page.evaluate(()=>{stopAuto();S.paused=true;applyTheme('light');render()});
    await page.locator('#shortcutAlchemy').click();
    await page.locator('.secondary-quick').first().locator('summary').click();
    const colors=await page.evaluate(()=>({heading:getComputedStyle($('alchemyHeading')).color,background:getComputedStyle($('alchemyPanel')).backgroundColor}));
    assert.notEqual(colors.heading,colors.background);
    await page.screenshot({path:path.join(evidence,'alchemy-light-mobile-360.png')});
    return colors;
  },{save:fixture,viewport:{width:360,height:640}});
  await run('chromium light world labels',chromium,async({page})=>{
    await page.evaluate(()=>{stopAuto();S.paused=true;applyTheme('light');render()});
    await page.locator('#openWorld').click();
    const labels=await page.evaluate(()=>[...document.querySelectorAll('.world-kicker,.world-breadcrumb,.world-map-foot')].filter(el=>el.getClientRects().length).map(el=>({name:el.className,color:getComputedStyle(el).color,size:getComputedStyle(el).fontSize})));
    assert.ok(labels.length>=2&&labels.every(row=>row.color==='rgb(54, 82, 71)'));
    await page.screenshot({path:path.join(evidence,'world-light-mobile-360.png')});
    return labels;
  },{save:fixture,viewport:{width:360,height:640}});
  for(const [label,viewport] of [['desktop',{width:1280,height:800}],['mobile-360',{width:360,height:640}],['mobile-320',{width:320,height:568}],['landscape',{width:640,height:360}]]){
    await run('chromium layout '+label,chromium,async({page})=>{
      await page.evaluate(()=>showMenu());
      if(viewport.width<=680){
        assert.equal(await page.locator('.entry-utilities').evaluate(el=>el.open),false);
        await page.locator('.entry-utilities > summary').click();
      }
      await page.locator('#openChangelogMenu').click();
      const layout=await page.evaluate(()=>{const shell=document.querySelector('.changelog-shell').getBoundingClientRect(),body=document.querySelector('.changelog-body').getBoundingClientRect(),primary=document.getElementById('continueFromChangelog').getBoundingClientRect(),history=document.getElementById('changelogHistory').getBoundingClientRect();return {shell:{x:shell.x,y:shell.y,width:shell.width,height:shell.height},bodyHeight:body.height,footerVisible:primary.bottom<=innerHeight,footerOneRow:Math.abs(primary.top-history.top)<2}});
      assert.ok(layout.bodyHeight>80&&layout.footerVisible);
      if(label==='landscape')assert.ok(layout.footerOneRow&&layout.bodyHeight>180);
      await page.screenshot({path:path.join(evidence,'changelog-'+label+'.png')});
      return layout;
    },{viewport});
  }
  fs.writeFileSync(path.join(evidence,'targeted-results.json'),JSON.stringify({base,results},null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(result=>result.status==='FAIL'))process.exitCode=1;
}
main().catch(error=>{console.error(error);process.exitCode=2});
