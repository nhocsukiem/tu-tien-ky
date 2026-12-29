'use strict';
const {seedGameplayPreferences}=require('./gameplay-browser-fixture.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const ROOT=path.resolve(__dirname,'..');
const URL=process.env.QA_BASE_URL||'http://127.0.0.1:8765/index.html';
const OUT=process.env.QA_EVIDENCE_DIR?path.join(path.resolve(process.env.QA_EVIDENCE_DIR),'world-ui'):path.join(os.tmpdir(),'tham-uyen-test-evidence','world-ui');
fs.mkdirSync(OUT,{recursive:true});

test('Thiên Địa desktop/mobile, themes, focus, save/reload and pending gate',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    for(const [width,height] of [[1280,800],[390,844]]){
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      await seedGameplayPreferences(page);
      await page.goto(URL);
      await page.locator('#rAuto').click();
      await page.locator('#nameIn').fill('Lữ Khách');
      await page.locator('#rGo').click();
      await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;save()});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      const before=await page.evaluate(()=>({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)}));
      await page.locator('#openWorld').click();
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'world');
      assert.equal(await page.locator('#worldScreen').isVisible(),true);
      assert.equal(await page.locator('#worldScreen').evaluate(el=>document.activeElement===el),true);
      assert.equal(await page.locator('.world-location').count(),5);
      assert.equal(await page.locator('#worldCharacter').innerText(),'Lữ Khách');
      assert.deepEqual(await page.evaluate(()=>({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)})),before);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.screenshot({path:path.join(OUT,'world-dark-'+width+'.png'),fullPage:true});
      await page.locator('#worldThemeChoice').selectOption('light');
      assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'light');
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.screenshot({path:path.join(OUT,'world-light-'+width+'.png'),fullPage:true});
      await page.getByRole('button',{name:'Chọn vị trí Cốc Tụ Linh',exact:true}).click();
      assert.equal(await page.evaluate(()=>S.world.currentLocationId),'location:coctu');
      assert.equal(await page.locator('#worldMapView').isVisible(),false);
      assert.equal(await page.locator('#worldPlaceView').isVisible(),true);
      assert.equal(await page.locator('#worldCurrentName').evaluate(el=>document.activeElement===el),true);
      assert.deepEqual(await page.evaluate(()=>({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)})),before);
      await page.locator('#worldMapBack').click();
      assert.equal(await page.locator('#worldMapView').isVisible(),true);
      await page.locator('#worldBack').click();
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'cultivation');
      assert.equal(await page.locator('#cultivationPanel').evaluate(el=>document.activeElement===el),true);
      await page.reload();
      if(await page.locator('#continueGame').isVisible())await page.locator('#continueGame').click();
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'cultivation');
      assert.equal(await page.evaluate(()=>S.world.currentLocationId),'location:coctu');
      await page.evaluate(()=>{S.ee.pending='ee_closed_smooth';S.ee.pendingActivity='quan';render()});
      assert.equal(await page.locator('#ev').isVisible(),true);
      assert.equal(await page.evaluate(()=>WorldUI.open()),false);
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'cultivation');
      assert.equal(await page.evaluate(()=>S.ee.pending),'ee_closed_smooth');
      assert.deepEqual(errors,[]);
      await context.close();
    }
  }finally{await browser.close()}
});
