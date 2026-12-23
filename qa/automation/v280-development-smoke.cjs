'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
(async()=>{for(const [engine,name] of [[chromium,'chromium'],[webkit,'webkit']]){
const browser=await engine.launch({headless:true});try{const context=await browser.newContext({viewport:{width:1366,height:768}});const page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await page.goto('http://127.0.0.1:8765/');await page.waitForTimeout(1000);
await page.locator('#nameIn').fill('Vân');await page.locator('#rAuto').click();await page.locator('#rGo').click();
await page.locator('#shortcutDaoNghiep').waitFor({state:'visible'});await page.locator('#shortcutDaoNghiep').click();
assert.equal(await page.locator('#daoNghiepDialog').isVisible(),true);assert.equal(await page.locator('.dn-card img').count(),4);
await page.locator('[data-dn-tab="techniques"]').click();assert.match(await page.locator('#daoNghiepBody').innerText(),/Thanh Phong Kiếm Quyết/);
await page.locator('#closeDaoNghiep').click();
console.log(JSON.stringify({engine:name,title:await page.title(),version:await page.locator('#verBadge').innerText(),dialog:await page.locator('#daoNghiepDialog').count(),errors}));
await page.screenshot({path:`qa/evidence/v280-${name}-main.png`,fullPage:true});assert.deepEqual(errors.filter(x=>!x.includes('ERR_CONNECTION_REFUSED')),[]);await context.close();
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
