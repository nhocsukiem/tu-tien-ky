'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const bundle=require('./static-bundle-route.cjs');
const out=path.resolve(__dirname,'../evidence/v272-remediation');
fs.mkdirSync(out,{recursive:true});
const results=[];
(async()=>{
  for(const [name,engine] of [['chromium',chromium],['webkit',webkit]].filter(([name])=>!process.env.V272_ENGINE||process.env.V272_ENGINE===name)){
    const browser=await engine.launch({headless:true});
    for(const limitMonths of [null,6000]){
      const context=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});
      await bundle.install(context);
      await context.addInitScript(()=>{
        localStorage.setItem('thamuyen_analytics_choice','declined');
        if(!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',JSON.stringify({root:'Ngụy linh căn',m:1046,qi:959,stone:10,life:250,realm:1,log:[],name:'QA disposable',paused:true,mult:.85}));
      });
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      try{
        await page.goto(bundle.host+'/',{waitUntil:'domcontentloaded'});
        if(await page.locator('#continueGame').isVisible())await page.locator('#continueGame').click();
        await page.locator('#bYear').click();
        await page.locator('#scDuration').selectOption(limitMonths===null?'condition':'custom');
        if(limitMonths!==null)await page.locator('#scCustomMonths').fill(String(limitMonths));
        await page.locator('#scStopLife').uncheck();
        await page.locator('#scStart').click();
        await page.waitForFunction(()=>S.seclusion?.paused&&S.seclusion?.stopReason?.includes('bình cảnh tiểu'),{timeout:12000});
        const before=await page.evaluate(()=>({m:S.m,qi:S.qi,rev:JSON.parse(localStorage.getItem('tutien_save_v2'))._saveRevision}));
        assert.match(await page.locator('#scState').innerText(),/bình cảnh tiểu/);
        assert.equal(await page.locator('#scContinue').isDisabled(),true);
        await page.waitForTimeout(1300);
        const after=await page.evaluate(()=>({m:S.m,qi:S.qi,rev:JSON.parse(localStorage.getItem('tutien_save_v2'))._saveRevision}));
        assert.deepEqual(after,before);
        await page.screenshot({path:path.join(out,`${name}-${limitMonths===null?'condition':'custom'}-stopped.png`)});
        await page.reload({waitUntil:'domcontentloaded'});
        await page.waitForFunction(()=>S?.seclusion?.active&&S.seclusion.paused,{timeout:5000});
        const restored=await page.evaluate(()=>({paused:S.seclusion.paused,reason:S.seclusion.stopReason,m:S.m}));
        assert.equal(restored.paused,true);
        assert.equal(restored.m,before.m);
        assert.match(restored.reason,/Xuất quan/);
        await page.locator('#scExit').waitFor({state:'visible'});
        await page.locator('#scExit').click();
        assert.match(await page.locator('#scSummary').innerText(),/Tổng kết xuất quan/);
        await page.locator('#scBreakthrough').click();
        await page.locator('#scStart').click();
        await page.waitForFunction(()=>S.seclusion?.breakthrough?.resolved,{timeout:8000});
        assert.equal(await page.evaluate(()=>S.seclusion.breakthrough.months),1);
        await page.locator('#scAttempt').click();
        assert.equal(await page.evaluate(()=>S.seclusion.stageCleared),1);
        assert.match(await page.locator('#scOutcome').innerText(),/Vượt qua bình cảnh/);
        assert.deepEqual(errors,[]);
        results.push({engine:name,limitMonths,status:'PASS',before,after,restored});
      }catch(error){results.push({engine:name,limitMonths,status:'FAIL',error:error.stack,errors})}
      await context.close();
    }
    await browser.close();
  }
  fs.writeFileSync(path.join(out,'blocker-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(item=>item.status!=='PASS'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
