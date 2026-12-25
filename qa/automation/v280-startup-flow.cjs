'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const host='https://tu-tien-ky-omega.vercel.app/';
const staging=process.env.V280_STARTUP_TARGET==='staging';
const save=fs.readFileSync(path.join(root,'qa/fixtures/final/generated-v272.save'),'utf8');
const results=[];
async function run(engineName,engine,choice){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext();
  await context.addInitScript(({raw,choice})=>{
    localStorage.setItem('tutien_save_v2',raw);
    if(choice)localStorage.setItem('thamuyen_analytics_choice',choice);
  },{raw:save,choice});
  if(!staging)await context.route(host+'**',route=>{
    const url=new URL(route.request().url());
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
    const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
    return route.fulfill({status:200,contentType:mime,body:fs.readFileSync(file)});
  });
  await context.route('https://www.googletagmanager.com/**',route=>route.fulfill({status:200,contentType:'application/javascript',body:''}));
  const page=await context.newPage();
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try{
    await page.goto(host,{waitUntil:'load'});
    await page.waitForFunction(()=>SaveManager.isCurrent(),null,{timeout:6000});
    await page.waitForTimeout(350);
    assert.equal(await page.evaluate(()=>ScreenManager.current()),'start','saved game must remain on entry screen');
    assert.equal(await page.locator('#continueGame').isEnabled(),true);
    if(!choice){
      assert.equal(await page.locator('#analyticsConsent').isVisible(),true);
      assert.equal(await page.locator('#changelogDialog').isVisible(),false);
      await page.locator('#declineAnalyticsConsent').click();
    }else assert.equal(await page.locator('#analyticsConsent').isVisible(),false);
    await page.locator('#changelogDialog').waitFor({state:'visible',timeout:6000});
    assert.equal(await page.evaluate(()=>ScreenManager.current()),'start');
    await page.locator('#continueFromChangelog').click();
    assert.equal(await page.evaluate(()=>ScreenManager.current()),'start');
    await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>SaveManager.isCurrent(),null,{timeout:6000});
    await page.waitForTimeout(350);
    assert.equal(await page.locator('#analyticsConsent').isVisible(),false);
    assert.equal(await page.locator('#changelogDialog').isVisible(),false);
    assert.equal(await page.evaluate(()=>ScreenManager.current()),'start');
    await page.locator('#continueGame').click();
    assert.equal(await page.evaluate(()=>ScreenManager.current()),'cultivation');
    assert.deepEqual(errors,[]);
    results.push({engine:engineName,choice:choice||'unset',status:'PASS'});
  }catch(error){results.push({engine:engineName,choice:choice||'unset',status:'FAIL',detail:error.message});}
  finally{await browser.close()}
}
(async()=>{
  for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
    for(const choice of [null,'declined','accepted'])await run(name,engine,choice);
  }
  const evidence=path.join(root,'qa/evidence/v280-final');
  fs.mkdirSync(evidence,{recursive:true});
  fs.writeFileSync(path.join(evidence,staging?'staging-startup-flow-results.json':'local-startup-flow-results.json'),JSON.stringify({target:staging?'staging':'local',results},null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(row=>row.status==='FAIL'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
