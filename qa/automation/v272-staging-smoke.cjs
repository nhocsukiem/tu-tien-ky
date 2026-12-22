'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const site='https://tu-tien-ky-omega.vercel.app/';
const out=path.resolve(__dirname,'../evidence/v272-release');
fs.mkdirSync(out,{recursive:true});
const viewports=[[320,568],[360,640],[375,667],[390,844],[412,915],[768,1024],[1024,768],[1366,768],[1920,1080]];

(async()=>{
  const results=[];
  for(const [engineName,engine] of [['chromium',chromium],['webkit',webkit]]){
    const browser=await engine.launch({headless:true});
    for(const [width,height] of viewports){
      const context=await browser.newContext({viewport:{width,height}});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(10000);
      try{
        await page.goto(site,{waitUntil:'domcontentloaded',timeout:30000});
        await page.locator('#analyticsConsent').waitFor({state:'visible'});
        await page.waitForFunction(()=>document.activeElement?.id==='acceptAnalyticsConsent');
        const focus=[await page.evaluate(()=>document.activeElement.id)];
        await page.keyboard.press('Tab');focus.push(await page.evaluate(()=>document.activeElement.id));
        await page.keyboard.press('Tab');focus.push(await page.evaluate(()=>document.activeElement.textContent.trim()));
        await page.keyboard.press('Shift+Tab');focus.push(await page.evaluate(()=>document.activeElement.id));
        assert.equal(focus[0],'acceptAnalyticsConsent');
        assert.equal(focus[1],'declineAnalyticsConsent');
        assert.match(focus[2],/Xem quyền riêng tư/);
        assert.equal(focus[3],'declineAnalyticsConsent');
        if(width===320||width===1366)await page.screenshot({path:path.join(out,`${engineName}-${width}-consent-decline-focus.png`)});
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice')),'declined');
        await page.locator('#rAuto').click();
        await page.locator('#nameIn').fill('QA Staging');
        await page.locator('#rGo').click();
        await page.locator('#bYear').click();
        assert.equal(await page.locator('#scStart').isVisible(),true);
        await page.locator('#scDuration').selectOption('condition');
        assert.equal(await page.locator('#scStopFull').isChecked(),true);
        await page.evaluate(()=>applyTheme('light'));
        await page.screenshot({path:path.join(out,`${engineName}-${width}-light-seclusion.png`)});
        await page.evaluate(()=>applyTheme('dark'));
        if(width===320||width===1366)await page.screenshot({path:path.join(out,`${engineName}-${width}-dark-seclusion.png`)});
        const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
        assert.ok(layout.scroll<=layout.width+1,JSON.stringify(layout));
        assert.deepEqual(errors,[]);
        results.push({engine:engineName,viewport:`${width}x${height}`,status:'PASS',focus,layout,errors});
      }catch(e){results.push({engine:engineName,viewport:`${width}x${height}`,status:'FAIL',error:e.message,errors});process.exitCode=1}
      await context.close();
    }
    await browser.close();
  }
  fs.writeFileSync(path.join(out,'staging-smoke.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results.map(({engine,viewport,status,error})=>({engine,viewport,status,error})),null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
