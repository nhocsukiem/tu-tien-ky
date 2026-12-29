'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.V280_QC_EVIDENCE||'qa/evidence/v280-cont-staging-consent',url=process.env.V280_TARGET_URL||'https://tu-tien-ky-omega.vercel.app/';
assert.equal(new URL(url).hostname,'tu-tien-ky-omega.vercel.app','Consent is hostname gated; use only the authorized Staging alias');fs.mkdirSync(out,{recursive:true});
(async()=>{const rows=[];for(const [engine,launcher]of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});try{for(const width of [390,1440])for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width,height:width===390?844:900}});await context.addInitScript(theme=>localStorage.setItem('tutien_theme',theme),theme);
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(url,{waitUntil:'load',timeout:45000});await page.locator('#analyticsConsent').waitFor({state:'visible'});
   const boxes=await page.locator('#analyticsConsent button').evaluateAll(buttons=>buttons.map(b=>{const r=b.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}}));
   assert.equal(boxes.length,2);assert(Math.abs(boxes[0].height-boxes[1].height)<=1);assert(Math.abs(boxes[0].y-boxes[1].y)<=1||Math.abs(boxes[0].x-boxes[1].x)<=1);
   await page.screenshot({path:path.join(out,`${engine}-${width}-${theme}-consent.png`)});await page.locator('#declineAnalyticsConsent').click();
   await page.locator('#changelogDialog').waitFor({state:'visible'});await page.locator('#changelogHistory').click();
   const cards=page.locator('.changelog-history-list button');assert.equal(await cards.count(),4);const dimensions=await cards.evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,height:r.height}}));
   for(let i=1;i<dimensions.length;i++)assert(dimensions[i].top>=dimensions[i-1].bottom+1);
   await page.screenshot({path:path.join(out,`${engine}-${width}-${theme}-history.png`)});await page.locator('[data-version="v2.7.2"]').click();assert.match(await page.locator('#changelogSubtitle').innerText(),/V2.7.2/);
   await page.locator('#continueFromChangelog').click();await page.reload({waitUntil:'load',timeout:45000});assert.equal(await page.locator('#analyticsConsent').isVisible(),false);assert.equal(await page.evaluate(()=>localStorage.getItem('thamuyen_analytics_choice')),'declined');assert.deepEqual(errors,[]);
   rows.push({engine,width,theme,status:'PASS',url,covers:['BUG-007','BUG-018','UX-15'],consentGeometry:boxes,historyGeometry:dimensions});
  }catch(e){rows.push({engine,width,theme,status:'FAIL',url,error:e.stack});await page.screenshot({path:path.join(out,`${engine}-${width}-${theme}-failure.png`)}).catch(()=>{})}
  finally{fs.writeFileSync(path.join(out,'consent-results.json'),JSON.stringify(rows,null,2));await context.close()}
 }}finally{await browser.close()}
}console.log(JSON.stringify({cases:rows.length,status:rows.every(r=>r.status==='PASS')?'PASS':'FAIL'}));process.exitCode=rows.every(r=>r.status==='PASS')?0:1})().catch(e=>{console.error(e);process.exitCode=1});
