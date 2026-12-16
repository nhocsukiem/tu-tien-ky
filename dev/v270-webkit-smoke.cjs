'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {webkit,devices}=require('playwright');
const output=path.resolve(__dirname,'../qa/evidence/v270-release');
const url=process.env.QA_BASE_URL||'http://127.0.0.1:8765/index.html';
async function scenario(browser,label,options){
  const context=await browser.newContext(options),page=await context.newPage();
  const errors=[],failed=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  page.on('requestfailed',request=>failed.push(request.url()));
  try{
    await page.goto(url,{waitUntil:'networkidle'});
    await page.locator('#rAuto').click();
    await page.locator('#nameIn').fill('Kiểm thử WebKit');
    await page.locator('#rGo').click();
    await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;save()});
    await page.locator('#bYear').click();
    assert.equal(await page.locator('#scPrepare').isVisible(),true);
    await page.locator('#scStart').click();
    assert.equal(await page.evaluate(()=>S.seclusion.active),true);
    await page.evaluate(()=>{S.seclusion.limitMonths=600;S.evT=1e9;S.pT=1e9;render()});
    await page.locator('[data-sc-speed="5"]').click();
    assert.equal(await page.evaluate(()=>S.seclusion.speed),5);
    await page.locator('#scContinue').click();
    assert.equal(await page.evaluate(()=>S.seclusion.paused),true);
    await page.locator('#scContinue').click();
    assert.equal(await page.evaluate(()=>S.seclusion.paused),false);
    await page.screenshot({path:path.join(output,'webkit-'+label+'.png')});
    const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
      minButton:Math.min(...[...document.querySelectorAll('#seclusionDialog button')]
        .filter(button=>button.getClientRects().length&&!button.hidden)
        .map(button=>button.getBoundingClientRect().width))}));
    assert.equal(layout.overflow,0);
    assert.ok(layout.minButton>=44);
    await page.evaluate(()=>{stopAuto();S.seclusion.paused=true;render();save()});
    await page.locator('#scExit').click();
    assert.equal(await page.locator('#scSummary').isVisible(),true,JSON.stringify(await page.evaluate(()=>({
      active:S.seclusion.active,pending:S.ev,ee:S.ee?.pending,screen:ScreenManager.current(),
      conflict:!document.querySelector('#saveConflict').hidden}))));
    await page.locator('#scExit').click();
    await page.reload({waitUntil:'networkidle'});
    assert.equal(await page.evaluate(()=>S.seclusion.active),false);
    assert.deepEqual(errors,[]);
    assert.deepEqual(failed,[]);
    return {label,...layout,errors:errors.length,failed:failed.length};
  }finally{await context.close()}
}
(async()=>{
  fs.mkdirSync(output,{recursive:true});
  const browser=await webkit.launch({headless:true});
  try{
    const results=[];
    results.push(await scenario(browser,'320x568',{viewport:{width:320,height:568},reducedMotion:'reduce'}));
    results.push(await scenario(browser,'iphone13',{...devices['iPhone 13'],reducedMotion:'reduce'}));
    console.log(JSON.stringify(results,null,2));
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
