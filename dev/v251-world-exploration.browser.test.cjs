'use strict';
const {seedGameplayPreferences}=require('./gameplay-browser-fixture.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const ROOT=path.resolve(__dirname,'..');
const URL=process.env.QA_BASE_URL||'http://127.0.0.1:8765/index.html';

test('world exploration uses the shared overlay on desktop and mobile',async()=>{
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
      await page.locator('#openWorld').click();
      assert.equal(await page.locator('#worldMapView').isVisible(),true);
      assert.equal(await page.locator('#worldPlaceView').isVisible(),false);
      await page.getByRole('button',{name:'Chọn vị trí Cốc Tụ Linh',exact:true}).click();
      assert.equal(await page.locator('#worldMapView').isVisible(),false);
      assert.equal(await page.locator('#worldPlaceView').isVisible(),true);
      assert.equal(await page.locator('#worldActionList button').count(),3);
      assert.equal(await page.locator('#worldPlaceImage').getAttribute('src'),'img/world/coc-tu-linh-hd.jpg');
      assert.equal(await page.locator('#worldCurrentName').innerText(),'Cốc Tụ Linh');
      assert.equal(await page.getByRole('button',{name:/Gặp gỡ đồng đạo/}).count(),0);
      const month=await page.evaluate(()=>S.m);
      await page.evaluate(()=>{S.ee.queue=['ee_world_coctu_spring_anomaly'];Math.random=()=>0.1});
      await page.getByRole('button',{name:'Khảo sát linh tuyền tại Cốc Tụ Linh'}).click();
      assert.equal(await page.evaluate(()=>S.m),month+4);
      assert.equal(await page.evaluate(()=>S.ee.pending),'ee_world_coctu_spring_anomaly');
      assert.equal(await page.locator('#ev').isVisible(),true);
      assert.equal(await page.locator('#ev').evaluate(el=>el.contains(document.activeElement)),true);
      assert.match(await page.locator('#worldExploreFeedback').innerText(),/Gặp cơ duyên: Linh tuyền dị biến/);
      assert.equal(await page.locator('#worldMapBack').isDisabled(),true);
      assert.equal(await page.getByRole('button',{name:'Khảo sát linh tuyền tại Cốc Tụ Linh'}).isDisabled(),true);
      assert.equal(await page.evaluate(()=>WorldUI.backToMap()),false);
      assert.equal(await page.evaluate(()=>WorldUI.back()),false);
      await page.getByRole('button',{name:/Rời khỏi tuyền nhãn/}).click();
      assert.equal(await page.evaluate(()=>S.ee.pending),null);
      assert.equal(await page.locator('#ev').isVisible(),false);
      assert.equal(await page.getByRole('button',{name:'Khảo sát linh tuyền tại Cốc Tụ Linh'}).isEnabled(),true);
      assert.equal(await page.getByRole('button',{name:'Khảo sát linh tuyền tại Cốc Tụ Linh'}).evaluate(el=>document.activeElement===el),true);
      assert.match(await page.locator('#worldExploreFeedback').innerText(),/Đã xử lý Linh tuyền dị biến/);
      await page.locator('#worldMapBack').click();
      assert.equal(await page.locator('#worldMapView').isVisible(),true);
      await page.getByRole('button',{name:'Chọn vị trí Sơn Môn',exact:true}).click();
      assert.equal(await page.evaluate(()=>S.world.currentLocationId),'location:sonmon');
      assert.equal(await page.locator('#worldActionList button').count(),3);
      assert.equal(await page.locator('#worldPlaceImage').getAttribute('src'),'img/world/son-mon-hd.jpg');
      assert.equal(await page.getByRole('button',{name:/Tìm kiếm linh dược/}).count(),0);
      await page.evaluate(()=>{S.ee.queue=['ee_world_sonmon_fellow_cultivator']});
      await page.getByRole('button',{name:'Gặp gỡ đồng đạo tại Sơn Môn'}).click();
      assert.equal(await page.evaluate(()=>S.ee.pending),'ee_world_sonmon_fellow_cultivator');
      await page.getByRole('button',{name:/Hỏi thăm đạo lộ/}).click();
      assert.equal(await page.evaluate(()=>S.ee.history.ee_world_sonmon_fellow_cultivator.count),1);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      assert.deepEqual(errors,[]);
      await context.close();
    }
  }finally{await browser.close()}
});
