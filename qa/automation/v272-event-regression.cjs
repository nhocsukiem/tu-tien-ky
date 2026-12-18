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
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await bundle.install(context);
    await context.addInitScript(()=>{
      if(!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',JSON.stringify({root:'Chân linh căn',m:192,qi:0,stone:10,life:120,realm:0,log:[],name:'Event fixture',paused:true,mult:1.2}));
    });
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    try{
      await page.goto(bundle.host+'/',{waitUntil:'domcontentloaded'});
      if(await page.locator('#continueGame').isVisible())await page.locator('#continueGame').click();
      await page.locator('#bYear').click();
      await page.locator('#scStart').click();
      await page.evaluate(()=>{stopAuto();S.ev=0;render();save()});
      const title=await page.locator('#scEventTitle').innerText();
      await page.locator('#scEventChoices button:not([disabled])').first().click();
      assert.equal(await page.evaluate(()=>S.seclusion.paused),true);
      assert.equal(await page.evaluate(()=>S.seclusion.session.eventHistory.length),1);
      await page.locator('#scContinue').click();
      assert.match(await page.locator('#scEventHistory').innerText(),new RegExp(title));
      await page.screenshot({path:path.join(out,`${name}-event-history.png`)});
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>S?.seclusion?.session?.eventHistory?.length===1,{timeout:5000});
      assert.equal(await page.evaluate(()=>S.seclusion.session.eventHistory[0].title),title);
      assert.deepEqual(errors,[]);
      results.push({engine:name,status:'PASS',title});
    }catch(error){results.push({engine:name,status:'FAIL',error:error.stack,errors})}
    await context.close();await browser.close();
  }
  fs.writeFileSync(path.join(out,'event-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(item=>item.status!=='PASS'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
