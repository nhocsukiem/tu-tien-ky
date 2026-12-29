'use strict';
const {seedGameplayPreferences,serveGameplayFixture}=require('./gameplay-browser-fixture.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,webkit}=require('../qa/automation/playwright-runtime.cjs');
const {executablePath}=require('./browser-playwright.cjs');

const out=path.resolve(__dirname,'../qa/evidence/v271-remediation');
fs.mkdirSync(out,{recursive:true});
const viewports=[[320,568],[360,640],[375,667],[390,844],[412,915],[768,1024],[1366,768]];

for(const [engine,type] of [['chromium',chromium],['webkit',webkit]]){
  test(`V2.7.1 ${engine} viewport and breakthrough acceptance`,async()=>{
    const browser=await type.launch(engine==='chromium'?{headless:true,executablePath}:{headless:true});
    try{
      for(const [width,height] of viewports){
        const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
        const page=await context.newPage();
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        try{
          await seedGameplayPreferences(page);
          await serveGameplayFixture(page);
          await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
          await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
          await page.locator('#rAuto').click();
          await page.locator('#nameIn').fill('Kiểm chứng 2.7.1');
          await page.locator('#rGo').click();
          await page.evaluate(()=>{stopAuto();S.paused=true;S.qi=need();S.bdp[0]=1;S.life=5000;render();save()});
          assert.equal(await page.locator('#trialPrepare').isVisible(),true,`${engine} ${width}: direct breakthrough control`);
          await page.locator('#trialPrepare').click();
          assert.equal(await page.locator('#scBreakthroughPlan').isVisible(),true);
          assert.match(await page.locator('#scBreakthroughPlan').innerText(),/Trúc Cơ|đột phá/i);
          const layout=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
          assert.ok(layout.scroll<=layout.width+1,`${engine} ${width}: horizontal overflow ${JSON.stringify(layout)}`);
          assert.equal(await page.locator('#scStart').isVisible(),true);
          if(engine==='chromium'&&[320,390,768,1366].includes(width))
            await page.screenshot({path:path.join(out,`breakthrough-setup-${width}.png`)});
          if(width===320||width===1366){
            await page.locator('#scStart').click();
            await page.evaluate(()=>{stopAuto();for(let i=0;i<3;i++)seclusionTick();render();save()});
            assert.equal(await page.locator('#scAttempt').isVisible(),true);
            assert.match(await page.locator('#scAttemptDetails').innerText(),/%/);
            const actions=await page.evaluate(()=>['scAttempt','scExit'].map(id=>{
              const r=document.getElementById(id).getBoundingClientRect();return {id,left:r.left,right:r.right,width:r.width};
            }));
            assert.ok(actions.every(a=>a.width>=40&&a.left>=0&&a.right<=width+1),`${engine} ${width}: ${JSON.stringify(actions)}`);
            if(engine==='chromium')await page.screenshot({path:path.join(out,`breakthrough-ready-${width}.png`)});
          }
          assert.deepEqual(errors,[],`${engine} ${width} page errors`);
        }finally{await context.close()}
      }
    }finally{await browser.close()}
  });
}

test('V2.7.1 save recovery UI preserves progress on invalid import and backs up valid replacement',async()=>{
  const browser=await chromium.launch({headless:true,executablePath});
  const context=await browser.newContext({acceptDownloads:true});
  const page=await context.newPage();
  try{
    await seedGameplayPreferences(page);
    await serveGameplayFixture(page);
    await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
    await page.locator('#rAuto').click();
    await page.locator('#nameIn').fill('Bản lưu QA');
    await page.locator('#rGo').click();
    await page.evaluate(()=>{stopAuto();S.paused=true;save()});
    await page.locator('#openSettings').click();
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#exportSaveSettings').click();
    const download=await downloadPromise;
    assert.match(download.suggestedFilename(),/\.save$/);
    await page.locator('#closeSettings').click();
    await page.locator('#backToMenu').click();
    const before=await page.evaluate(()=>localStorage.getItem('tutien_save_v2'));
    await page.locator('#importSave').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{bad')});
    assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_save_v2')),before);
    await page.waitForFunction(()=>/không đọc được hoặc không đúng định dạng bản lưu/i.test(document.getElementById('saveRecoveryStatus').textContent));
    await page.locator('#importSave').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(before)});
    await page.locator('#cfy').waitFor({state:'visible'});
    await page.locator('#cfy').click();
    assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_save_v2_recovery_backup')),before);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2')).name),'Bản lưu QA');
  }finally{await context.close();await browser.close()}
});

test('V2.7.1 configured CSP permits core gameplay',async()=>{
  const browser=await chromium.launch({headless:true,executablePath});
  const page=await browser.newPage();
  const policy=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../vercel.json'),'utf8'))
    .headers[0].headers.find(header=>header.key==='Content-Security-Policy').value;
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  await serveGameplayFixture(page,{policy});
  try{
    await seedGameplayPreferences(page);
    await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
    await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
    if(await page.locator('#analyticsConsent').isVisible())await page.locator('#declineAnalyticsConsent').click();
    await page.locator('#rAuto').click();
    await page.locator('#nameIn').fill('Kiểm CSP');
    await page.waitForFunction(()=>typeof S!=='undefined'&&S.rolled===true&&document.getElementById('rGo')?.disabled===false);
    await page.locator('#rGo').click();
    assert.equal(await page.locator('#cultivationPanel').isVisible(),true);
    await page.locator('#bYear').click();
    assert.equal(await page.locator('#scPrepare').isVisible(),true);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});
