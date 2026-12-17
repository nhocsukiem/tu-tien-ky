'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');

test('active seclusion resumes after a fast writer lock and a delayed UI script',async()=>{
  const browser=await chromium.launch({headless:true,executablePath});
  const context=await browser.newContext({viewport:{width:360,height:640}});
  const page=await context.newPage(),errors=[];
  let delayed=0,delayUI=false;
  await context.route('**/js/*.js',async route=>{
    const name=new URL(route.request().url()).pathname.slice(4);
    if(!/^[a-z0-9-]+\.js$/.test(name))return route.continue();
    if(name==='seclusion-ui.js'&&delayUI){
      delayed++;
      await new Promise(resolve=>setTimeout(resolve,750));
    }
    await route.fulfill({body:fs.readFileSync(path.join(__dirname,'../js',name)),contentType:'application/javascript'});
  });
  page.on('pageerror',error=>errors.push(error.message));
  try{
    await page.goto('http://127.0.0.1:8765/index.html');
    await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
    await page.locator('#rAuto').click();
    await page.locator('#nameIn').fill('Resume regression');
    await page.locator('#rGo').click();
    await page.evaluate(()=>{stopAuto();S.paused=true;EventEngine.setEnabled(false);
      S.qi=need();S.bdp[S.realm]=1;S.insightRealm=S.realm;S.evT=1e9;S.pT=1e9;render();save()});
    await page.locator('#bYear').click();
    await page.locator('#scStart').click();
    await page.evaluate(()=>{stopAuto();EventEngine.setEnabled(false);
      for(let i=0;i<3;i++)seclusionTick();render();save()});
    assert.equal(await page.locator('#scAttempt').isVisible(),true);
    delayUI=true;
    for(let i=0;i<3;i++){
      await page.reload({waitUntil:'load'});
      try{await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true)}
      catch(error){console.error('WRITER_ITERATION',i);console.error('WRITER_STATE',JSON.stringify({errors,...await page.evaluate(async()=>({
        screen:ScreenManager.current(),name:S?.name,active:S?.seclusion?.active,
        saveConflict,menuIntent,locks:await navigator.locks.query(),
        hidden:document.querySelector('#seclusionDialog').hidden}))}));throw error}
      try{await page.locator('#seclusionDialog').waitFor({state:'visible'})}
      catch(error){console.error('ITERATION',i);console.error('RESUME_STATE',JSON.stringify({errors,...await page.evaluate(()=>(
        {screen:ScreenManager.current(),name:S.name,active:S.seclusion?.active,
          breakthrough:S.seclusion?.breakthrough,menuIntent,saveConflict,
          ui:typeof SeclusionUI,hidden:document.querySelector('#seclusionDialog').hidden,
          saved:JSON.parse(localStorage.getItem(SaveManager.key))?.seclusion?.active}))}));throw error}
      await page.locator('#scAttempt').waitFor({state:'visible'});
      assert.equal(await page.evaluate(()=>S.seclusion.breakthrough?.resolved),true);
      assert.equal(await page.evaluate(()=>S.seclusion.breakthrough?.attempted),false);
    }
    assert.equal(delayed,3);
    assert.deepEqual(errors,[]);
  }finally{await context.close();await browser.close()}
});
