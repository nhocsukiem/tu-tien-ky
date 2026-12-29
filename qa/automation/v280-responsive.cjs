'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.join('qa','evidence','v280-rc');fs.mkdirSync(out,{recursive:true});
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
const browser=await engine.launch({headless:true});try{for(const [width,height] of [[320,568],[360,640],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[844,390]]){
console.log('Checking',label,width,height);
const context=await browser.newContext({viewport:{width,height}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
await page.goto('http://127.0.0.1:8765/');
if(await page.locator('#analyticsConsent').isVisible())await page.locator('#declineAnalyticsConsent').click();
if(await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();
await page.locator('#nameIn').fill('Vân');await page.locator('#rAuto').click();await page.locator('#rGo').click();
await page.locator('#shortcutDaoNghiep').click();await page.locator('[data-dn-tab="paths"]').click();
assert(await page.locator('main').evaluate(el=>el.inert));
for(const tab of ['techniques','paths','artifacts','core']){
  await page.locator(`[data-dn-tab="${tab}"]`).click();
  const geometry=await page.locator(`[data-dn-tab="${tab}"]`).evaluate(el=>({height:el.getBoundingClientRect().height,textFits:el.scrollWidth<=el.clientWidth+1,fullyVisible:el.getBoundingClientRect().left>=-1&&el.getBoundingClientRect().right<=innerWidth+1}));
  assert(geometry.height>=40&&geometry.textFits&&geometry.fullyVisible,`${label} ${width} ${tab} ${JSON.stringify(geometry)}`);
}
const regions=await page.evaluate(()=>{const h=document.querySelector('.dao-nghiep-shell>header').getBoundingClientRect(),n=document.querySelector('#daoNghiepTabs').getBoundingClientRect(),b=document.querySelector('#daoNghiepBody').getBoundingClientRect();return {headerNav:h.bottom<=n.top+1,navBody:n.bottom<=b.top+1,closeVisible:document.querySelector('#closeDaoNghiep').getBoundingClientRect().right<=innerWidth}});
assert(regions.headerNav&&regions.navBody&&regions.closeVisible);
await page.locator('[data-dn-tab="paths"]').click();
for(const image of await page.locator('.dn-card img').all()){
  await image.scrollIntoViewIfNeeded();await image.evaluate(i=>i.decode());
}
assert.equal(await page.locator('.dn-card img').count(),4);
const loaded=await page.locator('.dn-card img').evaluateAll(images=>images.every(i=>i.complete&&i.naturalWidth>0));assert(loaded);
const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);
await page.locator('[data-dn-tab="core"]').click();assert(await page.locator('#daoNghiepBody').isVisible());
await page.locator('[data-dn-tab="paths"]').click();
await page.screenshot({path:path.join(out,`${label}-${width}x${height}-paths.png`),fullPage:true});
if(width===320||width===1366)await page.screenshot({path:path.join(out,`${label}-${width}x${height}-paths-viewport.png`)});
if(width===320||width===1366){for(const tab of ['techniques','artifacts','core']){await page.locator(`[data-dn-tab="${tab}"]`).click();await page.screenshot({path:path.join(out,`${label}-${width}x${height}-${tab}.png`),fullPage:true})}}
assert.deepEqual(errors,[]);results.push({engine:label,viewport:`${width}x${height}`,artLoaded:4,overflow:false,errors:[],status:'PASS'});
await page.keyboard.press('Escape');assert(await page.locator('#daoNghiepDialog').isHidden());assert.equal(await page.locator('main').evaluate(el=>el.inert),false);
await context.close()}}finally{await browser.close()}}
fs.writeFileSync(path.join(out,'responsive-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({status:'PASS',executions:results.length}))})().catch(e=>{console.error(e);process.exitCode=1});
