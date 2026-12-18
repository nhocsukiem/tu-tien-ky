'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const bundle=require('./static-bundle-route.cjs');
const out=path.resolve(__dirname,'../evidence/v272-remediation');
fs.mkdirSync(out,{recursive:true});
const marker='<img src=x onerror="window.__qaXss=1">';
const results=[];
(async()=>{
  for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
    const browser=await engine.launch({headless:true});
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await bundle.install(context);
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    try{
      await page.goto(bundle.host+'/',{waitUntil:'domcontentloaded'});
      await page.locator('#nameIn').fill('   ');
      assert.equal(await page.locator('#nameIn').getAttribute('aria-invalid'),'true');
      assert.match(await page.locator('#nameError').innerText(),/khoảng trắng/);
      assert.equal(await page.locator('#rGo').isDisabled(),true);
      await page.evaluate(({marker})=>{
        localStorage.setItem('tutien_save_v2',JSON.stringify({root:'Chân linh căn',m:192,qi:100,stone:10,life:120,realm:0,log:[{t:marker,c:'g',m:192}],name:'<b>QA</b>',paused:true,mult:1.2}));
      },{marker});
      await page.reload({waitUntil:'domcontentloaded'});
      if(await page.locator('#continueGame').isVisible())await page.locator('#continueGame').click();
      await page.locator('#expandJournal').click();
      assert.equal(await page.locator('#journalDialog img[src="x"]').count(),0);
      assert.match(await page.locator('#journalDialog').innerText(),/<img src=x/);
      assert.equal(await page.evaluate(()=>window.__qaXss),undefined);
      assert.equal(await page.locator('main').evaluate(el=>el.inert),true);
      await page.locator('#closeJournal').click();
      await page.locator('#openSettings').click();
      assert.equal(await page.locator('main').evaluate(el=>el.inert),true);
      const before=await page.locator('#bAuto #autoDetail').evaluate(el=>getComputedStyle(el,'::before').backgroundImage);
      await page.locator('#bAuto').click();
      const after=await page.locator('#bAuto #autoDetail').evaluate(el=>getComputedStyle(el,'::before').backgroundImage);
      assert.notEqual(before,after);
      await page.locator('#closeSettings').click();
      await page.locator('#shortcutExplore').click();
      assert.match(await page.locator('#expeditionRisk').innerText(),/chịu thương/);
      await page.locator('#closeExplore').click();
      const mainPortrait=await page.locator('#profilePortrait').getAttribute('src');
      await page.locator('#bYear').click();
      assert.equal(await page.locator('#scPortrait').getAttribute('src'),mainPortrait);
      await page.screenshot({path:path.join(out,`${name}-safety-ui.png`)});
      assert.deepEqual(errors,[]);
      results.push({engine:name,status:'PASS',mainPortrait});
    }catch(error){results.push({engine:name,status:'FAIL',error:error.stack,errors})}
    await context.close();await browser.close();
  }
  fs.writeFileSync(path.join(out,'safety-ui-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(item=>item.status!=='PASS'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
