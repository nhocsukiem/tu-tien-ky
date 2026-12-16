'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
const output=path.resolve(__dirname,'../qa/evidence/v270-release');

async function readyCharacter(page){
  await page.goto(url,{waitUntil:'load'});
  await page.locator('#rAuto').click();
  await page.locator('#nameIn').fill('Kiểm thử Bế quan');
  await page.locator('#rGo').click();
  await page.evaluate(()=>{stopAuto();S.paused=true;S.qi=1200;S.bdp={...(S.bdp||{}),0:1};
    S.insightRealm=S.realm;render()});
  await page.locator('#bYear').click();
  await page.locator('#scStart').click();
  await page.evaluate(()=>{stopAuto();S.evT=1e9;S.pT=1e9;seclusionTick();render();save()});
}

async function scenario(browser,width,height,label){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  page.on('requestfailed',request=>errors.push(request.url()+' '+request.failure()?.errorText));
  try{
    await readyCharacter(page);
    const active=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
      qi:document.querySelector('#scProgressText').textContent,
      prep:document.querySelector('#scPrepText').textContent,
      qiBottom:document.querySelector('#scProgress').getBoundingClientRect().bottom,
      actionsTop:document.querySelector('.sc-actions').getBoundingClientRect().top,
      journalCollapsed:document.querySelector('#scJournal').hidden}));
    assert.equal(active.overflow,0);
    assert.equal(active.qi,'1.200 / 1.200');
    assert.equal(active.prep,'1 tháng / 3 tháng');
    if(width<=700){assert.ok(active.qiBottom<active.actionsTop);assert.equal(active.journalCollapsed,true)}
    await page.screenshot({path:path.join(output,`polish-active-${label}.png`)});
    await page.evaluate(()=>{seclusionTick();seclusionTick();render();save()});
    await page.waitForTimeout(350);
    const ready=await page.evaluate(()=>({qi:document.querySelector('#scProgress').value,
      prep:document.querySelector('#scPrepProgress').value,
      ready:document.querySelector('#seclusionDialog').dataset.ready,
      month:S.m,attempt:document.querySelector('#scAttempt').getBoundingClientRect().toJSON(),
      exit:document.querySelector('#scExit').getBoundingClientRect().toJSON(),
      qiBar:document.querySelector('#scProgress').getBoundingClientRect().toJSON(),
      prepBar:document.querySelector('#scPrepProgress').getBoundingClientRect().toJSON()}));
    assert.equal(ready.qi,100);assert.equal(ready.prep,100);assert.equal(ready.ready,'true');
    if(width<=700){assert.ok(ready.attempt.top>=0&&ready.attempt.bottom<=height);
      assert.ok(ready.exit.top>=0&&ready.exit.bottom<=height);
      assert.ok(ready.qiBar.top>=0&&ready.qiBar.bottom<ready.attempt.top);
      assert.ok(ready.prepBar.top>=0&&ready.prepBar.bottom<ready.attempt.top)}
    assert.equal(await page.evaluate(()=>S.m),ready.month);
    await page.screenshot({path:path.join(output,`polish-ready-${label}.png`)});
    await page.evaluate(fail=>{Math.random=()=>fail?.999:0},label==='320x568');
    await page.locator('#scAttempt').click();
    assert.equal(await page.evaluate(()=>S.realm),label==='320x568'?0:1);
    await page.locator('#scExit').click();
    assert.equal(await page.locator('#scSummary').isVisible(),true);
    await page.waitForTimeout(350);
    if(width<=700){const summaryTop=await page.locator('#scSummary').evaluate(element=>element.getBoundingClientRect().top);
      assert.ok(summaryTop>=-2&&summaryTop<height-60,`summary top ${summaryTop} at ${label}`)}
    await page.screenshot({path:path.join(output,`polish-summary-${label}.png`)});
    assert.deepEqual(errors,[]);
    return {label,active,ready,errors:errors.length};
  }finally{await context.close()}
}

(async()=>{
  fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath});
  try{
    const results=[];
    results.push(await scenario(browser,1280,800,'desktop'));
    results.push(await scenario(browser,320,568,'320x568'));
    results.push(await scenario(browser,360,640,'360x640'));
    console.log(JSON.stringify(results,null,2));
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
