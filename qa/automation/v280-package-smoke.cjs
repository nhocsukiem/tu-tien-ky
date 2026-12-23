'use strict';
const {chromium}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
(async()=>{
  const base=process.argv[2]||'http://127.0.0.1:8766/';
  const browser=await chromium.launch({headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
    await page.goto(base,{waitUntil:'load'});
    await page.locator('#nameIn').fill('Kiểm tra gói');
    await page.locator('#rAuto').click();await page.locator('#rGo').click();
    await page.locator('#shortcutDaoNghiep').click();
    assert(await page.locator('#daoNghiepDialog').isVisible());
    for(const tab of ['techniques','paths','artifacts','core']){
      await page.locator(`[data-dn-tab="${tab}"]`).click();
      assert(await page.locator(`[data-dn-tab="${tab}"]`).getAttribute('aria-current')==='page');
    }
    await page.locator('[data-dn-tab="paths"]').click();
    const first=page.locator('.dn-grid .dn-card img').first();
    await first.scrollIntoViewIfNeeded();
    assert(await first.evaluate(el=>el.complete&&el.naturalWidth>0));
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({status:'PASS',url:base,errors}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
