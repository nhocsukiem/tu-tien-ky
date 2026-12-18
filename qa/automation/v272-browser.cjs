'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const staticBundle=require('./static-bundle-route.cjs');
const out=path.resolve(__dirname,'../evidence/v272-local');
fs.mkdirSync(out,{recursive:true});
const url=process.env.V272_TEST_URL||staticBundle.host+'/';
const base={root:'Chân linh căn',m:192,qi:0,stone:10,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2};
const results=[];
async function scenario(browserType,name,viewport,fixture,caseName,run){
  const browser=await browserType.launch({headless:true});
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  if(!process.env.V272_TEST_URL)await staticBundle.install(context);
  await context.route('https://www.googletagmanager.com/**',route=>route.fulfill({status:200,contentType:'application/javascript',body:''}));
  await context.addInitScript(({state})=>{
    localStorage.setItem('tutien_save_v2',JSON.stringify(state));
    localStorage.setItem('tutien_reduce_fx','1');
  },{state:{...base,...fixture}});
  const page=await context.newPage();
  const errors=[];
  const failedRequests=[];
  page.on('requestfailed',request=>failedRequests.push({url:request.url(),failure:request.failure()?.errorText}));
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
  try{
    const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
    assert.equal(response.status(),200);
    if(await page.locator('#analyticsConsent').isVisible()){
      assert.equal(await page.locator('#declineAnalyticsConsent').count(),1);
      await page.locator('#declineAnalyticsConsent').click();
      assert.equal(await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice')),'declined');
    }
    const cookieCleanup=await page.evaluate(()=>{
      document.cookie='_ga=disposable-test; Path=/';
      const created=document.cookie.includes('_ga=disposable-test');
      setAnalyticsChoice('declined');
      return {created,remaining:document.cookie.includes('_ga=disposable-test')};
    });
    assert.deepEqual(cookieCleanup,{created:true,remaining:false});
    await page.waitForFunction(()=>ScreenManager.current()==='cultivation'||!document.getElementById('continueGame').hidden);
    if(await page.evaluate(()=>ScreenManager.current()!=='cultivation'))
      await page.locator('#continueGame').click({timeout:10000});
    await page.evaluate(()=>applyTheme('light'));
    await page.locator('#openSettings').click();
    assert.equal(await page.locator('#analyticsSettingsStatus').evaluate(el=>getComputedStyle(el).color),'rgb(28, 43, 41)');
    await page.locator('#settingsDialog [data-analytics-choice="accepted"]').click();
    assert.equal(await page.locator('#settingsDialog').isHidden(),true);
    await page.locator('#openSettings').click();
    await page.locator('#settingsDialog [data-analytics-choice="declined"]').click();
    assert.equal(await page.locator('#settingsDialog').isHidden(),true);
    assert.equal(await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice')),'declined');
    await page.evaluate(()=>applyTheme('dark'));
    await run(page);
    assert.deepEqual(errors,[]);
    results.push({browser:name,viewport,caseName,status:'PASS',errors,failedRequests});
  }catch(error){
    results.push({browser:name,viewport,caseName,status:'FAIL',error:error.stack,errors,failedRequests});
  }finally{await browser.close()}
}
(async()=>{
  for(const [name,type] of [['chromium',chromium],['webkit',webkit]].filter(([name])=>!process.env.V272_BROWSER||process.env.V272_BROWSER===name)){
    await scenario(type,name,{width:360,height:640},{},'garden quick forage',async page=>{
      await page.evaluate(()=>{stopAuto();S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false)});
      await page.locator('#shortcutGarden').click();
      await page.getByRole('button',{name:'Gieo mọi ô trống'}).click();
      await page.locator('.secondary-quick').filter({hasText:'Thu hái ven núi'}).locator('summary').click();
      await page.screenshot({path:path.join(out,name+'-garden-before.png')});
      const before=await page.evaluate(()=>({m:S.m,herb:S.herb,log:S.log.length}));
      await page.locator('#bPlant').click();
      const after=await page.evaluate(()=>({m:S.m,herb:S.herb,log:S.log.length}));
      assert.equal(after.m-before.m,1);
      assert.equal(after.herb-before.herb,1);
      assert.ok(after.log>before.log);
      assert.match(await page.locator('#quickHarvestStatus').innerText(),/Thu 1 gốc/);
      await page.screenshot({path:path.join(out,name+'-garden-after.png')});
      await page.locator('#bPlantBatch').click();
      const batch=await page.evaluate(()=>({m:S.m,herb:S.herb}));
      assert.equal(batch.m-after.m,5);
      assert.equal(batch.herb-after.herb,5);
      const garden=await page.evaluate(()=>({open:gardenOpen,hidden:document.getElementById('gardenDialog').hidden,text:document.getElementById('gardenBody').textContent}));
      assert.equal(garden.open,true,JSON.stringify(garden));
      assert.equal(garden.hidden,false,JSON.stringify(garden));
      assert.match(garden.text,/Có thể thu hoạch/,JSON.stringify(garden));
    });
    await scenario(type,name,{width:1366,height:768},{qi:1200},'missing pill breakthrough',async page=>{
      await page.locator('#bYear').click();
      await page.screenshot({path:path.join(out,name+'-breakthrough-missing-pill.png')});
      assert.equal(await page.locator('#scStart').isDisabled(),true);
      assert.match(await page.locator('#scEstimate').innerText(),/Thiếu Trúc Cơ Đan/);
      assert.doesNotMatch(await page.locator('#scBreakthroughPlan').innerText(),/Xác suất thực tế/);
      assert.equal(await page.locator('#scAdvanced').evaluate(element=>element.open),false);
      await page.locator('#scAdvanced summary').click();
      assert.equal(await page.locator('[data-sc-mode]').count(),4);
      await page.locator('#scDuration').selectOption('custom');
      await page.locator('#scCustomMonths').fill('999999');
      assert.equal(await page.locator('#scCustomMonths').getAttribute('aria-invalid'),'true');
      assert.match(await page.locator('#scCustomError').innerText(),/6.000 tháng/);
      await page.screenshot({path:path.join(out,name+'-custom-duration-error.png')});
      await page.evaluate(()=>applyTheme('light'));
      assert.equal(await page.locator('.sc-shell').evaluate(element=>getComputedStyle(element).backgroundColor),'rgb(246, 240, 224)');
      await page.screenshot({path:path.join(out,name+'-seclusion-light.png')});
    });
    await scenario(type,name,{width:1366,height:768},{qi:1200,bdp:{0:1}},'breakthrough preparation',async page=>{
      await page.locator('#bYear').click();
      assert.equal(await page.locator('#scStart').isDisabled(),false);
      await page.locator('#scStart').click();
      await page.waitForFunction(()=>S.seclusion?.breakthrough?.resolved,{timeout:8000});
      assert.equal(await page.evaluate(()=>S.seclusion.breakthrough.months),3);
      assert.notEqual(await page.evaluate(()=>S.seclusion.stopReason),'Tu vi đã viên mãn.');
      await page.screenshot({path:path.join(out,name+'-breakthrough-ready.png')});
      await page.evaluate(()=>{Math.random=()=>0});
      await page.locator('#scAttempt').click();
      assert.equal(await page.evaluate(()=>S.realm),1);
      assert.match(await page.locator('#scOutcome').innerText(),/Cảnh giới mới: Trúc Cơ/);
      await page.screenshot({path:path.join(out,name+'-breakthrough-success.png')});
    });
  }
  fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
  if(results.some(result=>result.status!=='PASS'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
