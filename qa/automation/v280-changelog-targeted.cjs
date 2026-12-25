'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=process.env.V280_BASE_URL||'http://127.0.0.1:8768/';
const output=process.env.V280_EVIDENCE_DIR||path.join(__dirname,'../evidence/v280-changelog-local');
fs.mkdirSync(output,{recursive:true});
const expected=['Nội dung mới','Cải tiến','Cân bằng gameplay','Sửa lỗi'];
const results=[];

async function enter(page){
  await page.goto(base,{waitUntil:'load',timeout:45000});
  if(await page.locator('#analyticsConsent').isVisible())await page.locator('#declineAnalyticsConsent').click();
  await page.locator('#changelogDialog').waitFor({state:'visible',timeout:10000});
}
async function geometry(page){return page.evaluate(()=>{
  const ids=['changelogDialog','changelogTitle','changelogBody','continueFromChangelog','changelogHistory'];
  const boxes=Object.fromEntries(ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [id,{top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height}]}));
  const content=document.getElementById('changelogBody');
  return {viewport:{width:innerWidth,height:innerHeight},boxes,bodyScrollable:content.scrollHeight>content.clientHeight,documentOverflow:document.documentElement.scrollWidth>innerWidth};
})}

(async()=>{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await engine.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1366,height:768}}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text())});
  page.on('requestfailed',r=>errors.push('request: '+r.url()+' '+r.failure()?.errorText));
  await enter(page);
  assert.equal(await page.locator('#changelogTitle').textContent(),'Thiên Địa Đổi Mới');
  assert.equal(await page.locator('#changelogSubtitle').textContent(),'Phiên bản V2.8.0 · Đạo Nghiệp');
  assert.deepEqual(await page.locator('.changelog-group h3').allTextContents(),expected);
  assert.equal(await page.locator('#verBadge').textContent(),'v2.8.0');
  const desktop=await geometry(page);assert(desktop.bodyScrollable&&!desktop.documentOverflow);
  await page.screenshot({path:path.join(output,`${name}-desktop-1366x768.png`)});
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'changelogDialog');
  await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement?.id),'closeChangelog');
  await page.keyboard.press('Escape');await page.locator('#changelogDialog').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_changelog_ack_v1')),'v2.8.0');
  await page.reload({waitUntil:'load'});assert.equal(await page.locator('#changelogDialog').isVisible(),false);
  await page.locator('#openChangelogMenu').click();assert.equal(await page.locator('#changelogDialog').isVisible(),true);
  await page.locator('#changelogHistory').click();assert.equal(await page.locator('.changelog-history-list button').count()>=4,true);
  await page.locator('[data-version="v2.7.2"]').click();assert.match(await page.locator('#changelogSubtitle').textContent(),/V2\.7\.2/);
  await page.locator('#changelogHistory').click();assert.equal(await page.locator('#changelogTitle').textContent(),'Lịch sử cập nhật');
  await page.locator('#changelogHistory').click();assert.equal(await page.locator('#changelogTitle').textContent(),'Thiên Địa Đổi Mới');
  await page.locator('#continueFromChangelog').click();
  await page.locator('#nameIn').fill('QA Changelog');
  await page.locator('#rAuto').click();
  await page.locator('#rGo').click();
  await page.waitForFunction(()=>S?.name==='QA Changelog'&&!S.rolling);
  await page.locator('#openSettings').click();await page.locator('#openChangelogSettings').click();
  assert.equal(await page.locator('#changelogDialog').isVisible(),true);
  assert.equal(await page.locator('#settingsDialog').isVisible(),false);
  await page.locator('#closeChangelog').click();
  await page.reload({waitUntil:'load'});await page.waitForFunction(()=>S?.name==='QA Changelog'&&!S.rolling);
  assert.equal(await page.locator('#changelogDialog').isVisible(),false);
  assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_changelog_ack_v1')),'v2.8.0');
  assert.deepEqual(errors,[]);
  results.push({engine:name,case:'desktop-persistence-import-settings',status:'PASS',geometry:desktop});
  await context.close();
  for(const [width,height] of [[360,640],[320,568]]){
   const mobileContext=await browser.newContext({viewport:{width,height}}),mobile=await mobileContext.newPage(),mobileErrors=[];
   mobile.on('pageerror',e=>mobileErrors.push(e.message));
   await enter(mobile);const layout=await geometry(mobile),b=layout.boxes;
   assert(layout.bodyScrollable&&!layout.documentOverflow,JSON.stringify(layout));
   assert(b.changelogTitle.top>=0&&b.changelogTitle.bottom<height&&b.continueFromChangelog.top>=0&&b.continueFromChangelog.bottom<=height&&b.changelogHistory.bottom<=height,JSON.stringify(layout));
   await mobile.screenshot({path:path.join(output,`${name}-mobile-${width}x${height}.png`)});
   assert.deepEqual(mobileErrors,[]);results.push({engine:name,case:`mobile-${width}x${height}`,status:'PASS',geometry:layout});
   await mobileContext.close();
  }
 }finally{await browser.close()}
}
fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({base,results},null,2));
console.log(JSON.stringify({base,executions:results.length,passed:results.filter(r=>r.status==='PASS').length}));
})().catch(e=>{console.error(e);process.exitCode=1});
