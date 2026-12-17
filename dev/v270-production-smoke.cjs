'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const url=process.env.QA_BASE_URL||'https://tham-uyen.vercel.app/';
const output=path.resolve(__dirname,'../qa/evidence/v270-release/production-smoke.json');

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath});
  const rows=[];
  try{
    for(const viewport of [{width:1280,height:800},{width:320,height:568},{width:360,height:640}]){
      const context=await browser.newContext({viewport,reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[],failed=[],aborted=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
      page.on('requestfailed',request=>{const error=request.failure()?.errorText||JSON.stringify(request.failure());
        if(error==='net::ERR_ABORTED')aborted.push(request.url());
        else failed.push({url:request.url(),error})});
      try{
        const response=await page.goto(url,{waitUntil:'networkidle'});
        assert.equal(response.status(),200);
        assert.equal(await page.locator('#verBadge').textContent(),'v2.7.0');
        await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
        await page.locator('#rAuto').click();
        await page.locator('#nameIn').fill('V2.7.0 Production QA');
        await page.locator('#rGo').click();
        await page.evaluate(()=>{stopAuto();S.paused=true;EventEngine.setEnabled(false);S.qi=need();S.bdp[S.realm]=1;
          S.insightRealm=S.realm;S.evT=1e9;S.pT=1e9;render();save()});
        await page.locator('#bYear').click();
        assert.equal(await page.locator('#scPrepare').isVisible(),true);
        await page.locator('#scStart').click();
        assert.equal(await page.evaluate(()=>S.seclusion.active),true);
        await page.evaluate(()=>{stopAuto();S.evT=1e9;S.pT=1e9;
          for(let i=0;i<3;i++)seclusionTick();render();save()});
        assert.equal(await page.locator('#scAttempt').isVisible(),true);
        await page.waitForLoadState('networkidle');
        await page.reload({waitUntil:'networkidle'});
        await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
        assert.equal(await page.evaluate(()=>S.seclusion.active),true);
        await page.locator('#seclusionDialog').waitFor({state:'visible'});
        await page.locator('#scAttempt').waitFor({state:'visible'});
        await page.evaluate(()=>{Math.random=()=>0});
        await page.locator('#scAttempt').click();
        await page.locator('#scExit').click();
        assert.equal(await page.locator('#scSummary').isVisible(),true);
        await page.locator('#scExit').click();
        await page.waitForLoadState('networkidle');
        await page.reload({waitUntil:'networkidle'});
        await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
        const result=await page.evaluate(()=>({name:S.name,active:S.seclusion.active,
          summary:!!S.seclusion.lastSummary,overflow:document.documentElement.scrollWidth-innerWidth,
          version:document.querySelector('#verBadge').textContent}));
        assert.equal(result.name,'V2.7.0 Production QA');
        assert.equal(result.active,false);
        assert.equal(result.summary,true);
        assert.equal(result.overflow,0);
        assert.equal(result.version,'v2.7.0');
        assert.deepEqual(errors,[]);
        assert.deepEqual(failed,[]);
        rows.push({viewport,...result,errors:0,failed:0,aborted:aborted.length});
      }finally{await context.close()}
    }
  }finally{await browser.close()}
  fs.writeFileSync(output,JSON.stringify({status:'PASS',url,rows},null,2));
  console.log(JSON.stringify({status:'PASS',url,rows}));
})().catch(error=>{console.error(error);process.exitCode=1});
