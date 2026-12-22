'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const host='https://tu-tien-ky-omega.vercel.app';
const bundle=path.resolve(__dirname,'../..',process.env.V272_BUNDLE||'.');
const state={root:'Chân linh căn',m:192,qi:0,stone:10,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2};
const results=[];
(async()=>{
  for(const [engine,type] of [['chromium',chromium],['webkit',webkit]]){
    const browser=await type.launch({headless:true});
    const context=await browser.newContext();
    await context.addInitScript(value=>localStorage.setItem('tutien_save_v2',JSON.stringify(value)),state);
    const ga=[];
    await context.route(host+'/**',async route=>{
      const source=new URL(route.request().url());
      const target=path.resolve(bundle,'.'+decodeURIComponent(source.pathname==='/'?'/index.html':source.pathname));
      if(!target.startsWith(bundle+path.sep)||!fs.existsSync(target))return route.fulfill({status:404,body:'Not found'});
      const type={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.webmanifest':'application/manifest+json'}[path.extname(target)]||'application/octet-stream';
      await route.fulfill({status:200,contentType:type,body:fs.readFileSync(target)});
    });
    await context.route('https://www.googletagmanager.com/**',route=>{ga.push(route.request().url());return route.fulfill({status:200,contentType:'application/javascript',body:''})});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    try{
      await page.goto(host+'/',{waitUntil:'domcontentloaded',timeout:30000});
      await page.locator('#acceptAnalyticsConsent').waitFor({state:'visible'});
      assert.equal(await page.locator('#declineAnalyticsConsent').count(),1);
      const focused=()=>page.evaluate(()=>document.activeElement?.id||document.activeElement?.textContent?.trim());
      assert.equal(await focused(),'acceptAnalyticsConsent');
      await page.keyboard.press('Tab');
      assert.equal(await focused(),'declineAnalyticsConsent');
      await page.keyboard.press('Tab');
      assert.match(await focused(),/Xem quyền riêng tư/);
      await page.keyboard.press('Shift+Tab');
      assert.equal(await focused(),'declineAnalyticsConsent');
      await page.keyboard.press('Shift+Tab');
      assert.equal(await focused(),'acceptAnalyticsConsent');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(()=>document.getElementById('roll').inert),true);
      await page.evaluate(()=>applyTheme('light'));
      await page.screenshot({path:path.join(__dirname,`../evidence/v272-local/${engine}-consent-light.png`)});
      assert.equal(ga.length,0);
      await page.keyboard.press('Space');
      assert.equal(await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice')),'declined');
      assert.equal(ga.length,0);
      await page.reload({waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('#analyticsConsent').isVisible(),false);
      assert.equal(ga.length,0);
      await page.evaluate(()=>setAnalyticsChoice('accepted'));
      assert.equal(await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice')),'accepted');
      await page.waitForFunction(()=>document.querySelector('script[src*="googletagmanager"]'));
      assert.equal(ga.length,1);
      await page.evaluate(()=>{document.cookie='_ga=test; Path=/'});
      assert.match(await page.locator('[data-analytics-choice="declined"]').innerText(),/Tắt thống kê/);
      const cookie=await page.evaluate(()=>{setAnalyticsChoice('declined');return document.cookie.includes('_ga=test')});
      assert.equal(cookie,false);
      await page.reload({waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('#analyticsConsent').isVisible(),false);
      assert.equal(ga.length,1);
      if(await page.evaluate(()=>ScreenManager.current()!=='cultivation'))await page.locator('#continueGame').click();
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'cultivation');
      assert.deepEqual(errors,[]);
      results.push({engine,status:'PASS',gaRequests:ga.length});
    }catch(error){results.push({engine,status:'FAIL',error:error.stack,errors,ga})}
    const clean=await browser.newContext();
    await clean.route(host+'/**',async route=>{
      const source=new URL(route.request().url());
      const target=path.resolve(bundle,'.'+decodeURIComponent(source.pathname==='/'?'/index.html':source.pathname));
      if(!target.startsWith(bundle+path.sep)||!fs.existsSync(target))return route.fulfill({status:404,body:'Not found'});
      const type={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.webmanifest':'application/manifest+json'}[path.extname(target)]||'application/octet-stream';
      await route.fulfill({status:200,contentType:type,body:fs.readFileSync(target)});
    });
    const fresh=await clean.newPage();
    try{
      await fresh.goto(host+'/',{waitUntil:'load'});
      assert.equal(await fresh.evaluate(()=>activeOverlay?.id),'analyticsConsent');
      assert.equal(await fresh.evaluate(()=>document.activeElement.id),'acceptAnalyticsConsent');
      await fresh.keyboard.press('Tab');
      assert.equal(await fresh.evaluate(()=>document.activeElement.id),'declineAnalyticsConsent');
      await fresh.keyboard.press('Tab');
      assert.match(await fresh.evaluate(()=>document.activeElement.textContent),/Xem quyền riêng tư/);
      await fresh.keyboard.press('Shift+Tab');
      assert.equal(await fresh.evaluate(()=>document.activeElement.id),'declineAnalyticsConsent');
      await fresh.keyboard.press('Space');
      assert.equal(await fresh.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice')),'declined');
      results.push({engine,scenario:'clean-first-visit',status:'PASS',focus:['accept','decline','privacy-link','decline'],rejectedBySpace:true});
    }catch(error){results.push({engine,scenario:'clean-first-visit',status:'FAIL',error:error.stack})}
    await clean.close();
    await browser.close();
  }
  fs.writeFileSync(path.join(__dirname,'../evidence/v272-local/consent-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(item=>item.status==='FAIL'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
