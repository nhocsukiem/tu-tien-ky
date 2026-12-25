'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const production=process.env.V272_PROD==='1';
const root=path.resolve(__dirname,'../..'),site=production?'https://tham-uyen.vercel.app/':'https://tu-tien-ky-omega.vercel.app/';
const live=production||process.env.V272_LIVE==='1';
const environment=production?'production':live?'staging':'local-route';
const fixtures=path.join(root,'qa/fixtures/v272-final');
const results=[];

async function session(engine,fixture,viewport){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport});
  const raw=fs.readFileSync(path.join(fixtures,fixture),'utf8');
  await context.addInitScript(value=>{
    if(!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',value);
    if(!localStorage.getItem('thamuyen_analytics_choice'))localStorage.setItem('thamuyen_analytics_choice','declined');
  },raw);
  if(!live)await context.route(site+'**',route=>{
    const u=new URL(route.request().url());
    const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
    const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
    return route.fulfill({status:200,contentType:mime,body:fs.readFileSync(file)});
  });
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(site,{waitUntil:'domcontentloaded',timeout:15000});
  await page.waitForFunction(()=>SaveManager.hasWriter());
  if(await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();
  return {browser,context,page,errors};
}

(async()=>{
  for(const [engineName,engine] of [['chromium',chromium],['webkit',webkit]]){
    for(const [name,fixture] of [['failure','FX-05-breakthrough-fail.json'],['injury','FX-16-third-failure.json'],
      ['refinement','FX-17-refinement.json'],['duration','FX-01-valid-v271.json'],['no-pill-refine','FX-17-refinement.json']]){
      let s;
      try{
        s=await session(engine,fixture,{width:390,height:844});
        const {page}=s;
        if(await page.evaluate(()=>ScreenManager.current()==='start'))await page.locator('#continueGame').click();
        await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false);render();save()});
        if(name==='failure'){
          await page.locator('#trialPrepare').click();
          assert.equal(await page.locator('#scDuration').inputValue(),'3');
          await page.locator('#scStart').click();
          await page.evaluate(()=>{stopAuto();Math.random=()=>1;for(let i=0;i<3;i++)seclusionTick();render();save()});
          await page.locator('#scAttempt').click();
          assert.match(await page.locator('#scOutcome').innerText(),/Đột phá thất bại.*tu vi.*năm thọ nguyên/);
          await page.locator('#scExit').click();
          assert.match(await page.locator('#scSummaryRows').innerText(),/Kết quả đột phá.*Thất bại/s);
        }else if(name==='injury'){
          await page.locator('#trialPrepare').click();
          assert.match(await page.locator('#scBreakthroughPlan').innerText(),/Đã thất bại 2\/3.*Thất bại lần này sẽ tọa hóa/);
          await page.locator('#scStart').click();
          await page.evaluate(()=>{stopAuto();seclusionTick();render();save()});
          assert.equal(await page.evaluate(()=>S.seclusion.stopReason),null);
        }else if(name==='duration'){
          await page.evaluate(()=>{S.qi=need();S.seclusion.stageCleared=8;S.bdp[S.realm]=1;render();save()});
          await page.evaluate(()=>SeclusionUI.prepare());
          assert.equal(await page.locator('#scDuration').inputValue(),'12');
          await page.locator('#scClose').click();
          await page.evaluate(()=>{S.realm=2;S.qi=need();S.bdp[2]=1;render();save()});
          await page.evaluate(()=>SeclusionUI.prepare());
          assert.equal(await page.locator('#scDuration').inputValue(),'custom');
          assert.equal(await page.locator('#scCustomMonths').inputValue(),'24');
        }else if(name==='no-pill-refine'){
          await page.evaluate(()=>{S.qi=need();S.bdp={};render();save()});
          await page.evaluate(()=>SeclusionUI.prepare());
          await page.locator('#scAdvanced summary').click();
          await page.locator('[data-sc-mode="refine"]').click();
          assert.equal(await page.locator('#scStart').isEnabled(),true);
          await page.locator('#scDuration').selectOption('condition');
          assert.equal(await page.locator('#scStopFull').isChecked(),true);
        }else{
          const before=await page.evaluate(()=>({m:S.m,purity:S.daoCo.preparation.purity}));
          await page.locator('#daoCoToggle').click();
          await page.locator('#daoCoPurity').dblclick();
          const after=await page.evaluate(()=>({m:S.m,purity:S.daoCo.preparation.purity}));
          assert.equal(after.m-before.m,3);
          assert.equal(after.purity-before.purity,15);
        }
        assert.deepEqual(s.errors,[]);
        results.push({engine:engineName,environment,scenario:name,status:'PASS'});
        console.log(engineName,name,'PASS');
      }catch(e){results.push({engine:engineName,environment,scenario:name,status:'FAIL',error:e.message,errors:s?.errors});console.log(engineName,name,'FAIL',e.message);process.exitCode=1}
      finally{await s?.browser.close()}
    }
  }
  if(live)fs.writeFileSync(path.join(root,`qa/evidence/v272-release/${environment}-gameplay.json`),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
