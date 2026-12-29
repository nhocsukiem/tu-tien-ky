'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {serveGameplayFixture}=require('../../dev/gameplay-browser-fixture.cjs');
const assert=require('node:assert/strict');
(async()=>{for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
const browser=await engine.launch({headless:true});try{const context=await browser.newContext({acceptDownloads:true}),first=await context.newPage();
await serveGameplayFixture(first);
await first.goto('http://127.0.0.1:8765/');
if(await first.locator('#analyticsConsent').isVisible())await first.locator('#declineAnalyticsConsent').click();
if(await first.locator('#changelogDialog').isVisible())await first.locator('#continueFromChangelog').click();
await first.locator('#nameIn').fill('Khóa Lưu');await first.locator('#rGo').click();await first.locator('#rGo').click();
await first.waitForFunction(()=>ScreenManager.current()==='cultivation'&&SaveManager.hasWriter());
await first.evaluate(()=>{S.paused=true;S.stone=7;render();save()});const revision=await first.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2'))._saveRevision);
const downloadPromise=first.waitForEvent('download');await first.evaluate(()=>exportSave());const download=await downloadPromise;assert.match(download.suggestedFilename(),/tham-uyen-save/);
const second=await context.newPage();await serveGameplayFixture(second);await second.goto('http://127.0.0.1:8765/');await second.locator('#saveConflict').waitFor({state:'visible',timeout:10000});
assert.equal(await second.evaluate(()=>SaveManager.hasWriter()),false);
assert.equal(await second.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2'))._saveRevision),revision);
await first.evaluate(()=>{S.stone++;save()});await second.waitForFunction(()=>JSON.parse(localStorage.getItem('tutien_save_v2')).stone===8);assert.equal(await second.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2')).stone),8);
assert.equal(await second.evaluate(()=>SaveManager.hasWriter()),false);
console.log(JSON.stringify({engine:label,status:'PASS',singleWriter:true,staleTabBlocked:true,export:download.suggestedFilename()}));await context.close()
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
