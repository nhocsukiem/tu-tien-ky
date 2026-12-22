'use strict';
const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const site='https://tu-tien-ky-omega.vercel.app/';
const evidence=path.resolve(__dirname,'../evidence/v272-release');
fs.mkdirSync(evidence,{recursive:true});
const analyticsHost=host=>/(^|\.)(google-analytics|googletagmanager)\.com$/.test(host);

(async()=>{
  const browser=await chromium.launch({headless:true});
  const results=[];
  for(const scenario of ['reject','accept','settings-accept-withdraw']){
    const context=await browser.newContext();
    const network=[],errors=[];
    context.on('request',req=>{
      const u=new URL(req.url());
      if(analyticsHost(u.hostname))network.push({host:u.hostname,path:u.pathname,method:req.method(),kind:'request',
        containsName:/An Test/i.test(req.url()),containsSave:/tutien_save_v2/i.test(req.url())});
    });
    context.on('requestfailed',req=>{
      const u=new URL(req.url());if(analyticsHost(u.hostname))network.push({host:u.hostname,path:u.pathname,kind:'failed',failure:req.failure()?.errorText});
    });
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    try{
      await page.goto(site,{waitUntil:'domcontentloaded',timeout:30000});
      await page.locator('#analyticsConsent').waitFor({state:'visible'});
      await page.waitForTimeout(1500);
      const before={network:[...network],cookies:(await context.cookies()).map(c=>c.name),choice:await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice'))};
      assert.equal(before.network.length,0);
      assert.equal(before.choice,null);
      if(scenario==='accept')await page.locator('#acceptAnalyticsConsent').click();
      else{
        await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(()=>document.activeElement.id),'declineAnalyticsConsent');
        await page.keyboard.press('Space');
      }
      await page.waitForTimeout(2500);
      const after={network:[...network],cookies:(await context.cookies()).map(c=>c.name),choice:await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice'))};
      if(scenario==='settings-accept-withdraw'){
        await page.locator('#rAuto').click();
        await page.locator('#nameIn').fill('An Test');
        await page.locator('#rGo').click();
        await page.locator('#openSettings').click();
        await page.locator('#settingsDialog [data-analytics-choice="accepted"]').click();
        await page.waitForTimeout(2500);
        after.settingsAccept={network:[...network],cookies:(await context.cookies()).map(c=>c.name),choice:await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice'))};
        await page.locator('#openSettings').click();
        await page.locator('#settingsDialog [data-analytics-choice="declined"]').click();
        after.withdraw={network:[...network],cookies:(await context.cookies()).map(c=>c.name),choice:await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice'))};
      }
      await page.reload({waitUntil:'domcontentloaded'});
      await page.waitForTimeout(700);
      const reload={network:[...network],cookies:(await context.cookies()).map(c=>c.name),choice:await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice'))};
      if(scenario==='accept')assert.ok(after.network.some(entry=>entry.path==='/g/collect'||entry.path==='/gtag/js'));
      if(scenario==='reject')assert.equal(reload.network.length,0);
      if(scenario==='settings-accept-withdraw'){
        assert.ok(after.settingsAccept.network.some(entry=>entry.path==='/g/collect'||entry.path==='/gtag/js'));
        assert.equal(reload.network.length,after.withdraw.network.length);
        assert.ok(!after.withdraw.cookies.some(name=>/^_ga(?:_|$)/.test(name)));
      }
      assert.deepEqual(errors,[]);
      results.push({scenario,before,after,reload,errors});
    }catch(e){results.push({scenario,error:e.message,network,errors});process.exitCode=1}
    await context.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(evidence,'staging-privacy.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results.map(r=>({scenario:r.scenario,error:r.error,before:r.before?.network.length,
    after:r.after?.network.length,settingsAccept:r.after?.settingsAccept?.network.length,
    choice:r.after?.choice,reloadChoice:r.reload?.choice,errors:r.errors})),null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
