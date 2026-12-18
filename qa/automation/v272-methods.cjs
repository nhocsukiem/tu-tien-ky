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
  for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
    const browser=await engine.launch({headless:true});
    for(const mode of ['normal','pill','refine','death']){
      const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
      await bundle.install(context);
      await context.addInitScript(mode=>{
        localStorage.setItem('thamuyen_analytics_choice','declined');
        localStorage.setItem('tutien_save_v2',JSON.stringify({root:'Chân linh căn',m:192,qi:mode==='refine'?900:20,stone:10,life:120,realm:0,log:[],name:'Methods fixture',paused:true,mult:1.2,pill:3}));
      },mode);
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      try{
        await page.goto(bundle.host+'/',{waitUntil:'domcontentloaded'});
        await page.waitForFunction(()=>ScreenManager.current()==='cultivation'||!document.getElementById('continueGame').hidden);
        if(await page.evaluate(()=>ScreenManager.current()!=='cultivation'))await page.locator('#continueGame').click();
        await page.evaluate(()=>{stopAuto();S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false)});
        await page.locator('#bYear').click();
        await page.locator(`[data-sc-mode="${mode}"]`).click();
        await page.locator('#scDuration').selectOption('3');
        if(mode==='death')await page.locator('#scDeathAgree').check();
        assert.equal(await page.locator('#scStart').isDisabled(),false);
        await page.locator('#scStart').click();
        assert.equal(await page.evaluate(()=>S.seclusion.mode),mode);
        const before=await page.evaluate(()=>({m:S.m,qi:S.qi,pill:S.pill,life:Seclusion.remainingLifeMonths(S)}));
        await page.evaluate(()=>{stopAuto();seclusionTick();render();save()});
        const after=await page.evaluate(()=>({m:S.m,qi:S.qi,pill:S.pill,life:Seclusion.remainingLifeMonths(S)}));
        assert.equal(after.m-before.m,1);
        assert.ok(after.life<before.life);
        if(mode==='pill')assert.ok(after.pill<before.pill);
        await page.screenshot({path:path.join(out,`${name}-method-${mode}.png`)});
        assert.deepEqual(errors,[]);
        results.push({engine:name,mode,status:'PASS',before,after});
      }catch(error){results.push({engine:name,mode,status:'FAIL',error:error.stack,errors})}
      await context.close();
    }
    await browser.close();
  }
  fs.writeFileSync(path.join(out,'methods-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(item=>item.status!=='PASS'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
