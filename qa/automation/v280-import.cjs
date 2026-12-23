'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const fixture=fs.readFileSync(path.join('qa','fixtures','v272-final','FX-01-valid-v271.json'),'utf8');
(async()=>{for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
const browser=await engine.launch({headless:true});try{const context=await browser.newContext(),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Bản Hiện Tại');await page.locator('#rAuto').click();await page.locator('#rGo').click();
await page.evaluate(()=>{S.paused=true;render();save();showMenu()});const before=await page.evaluate(()=>localStorage.getItem('tutien_save_v2'));
const invalid=JSON.stringify({...JSON.parse(fixture),daoNghiep:{v:99}});
await page.locator('#importSave').setInputFiles({name:'invalid.save',mimeType:'application/json',buffer:Buffer.from(invalid)});
await page.waitForFunction(()=>document.querySelector('#saveRecoveryStatus').textContent.includes('Đạo Nghiệp chưa được hỗ trợ'));
assert.match(await page.locator('#saveRecoveryStatus').innerText(),/Đạo Nghiệp chưa được hỗ trợ/);
assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_save_v2')),before);
await page.locator('#importSave').setInputFiles({name:'legacy.save',mimeType:'application/json',buffer:Buffer.from(fixture)});
await page.locator('#cfy').click();await page.waitForFunction(()=>document.querySelector('#saveRecoveryStatus').textContent.includes('Đã nhập'));
const imported=await page.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2')));assert.equal(imported.saveSchemaVersion,2);
assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_save_v2_recovery_backup')),before);
await page.locator('#restoreBackup').click();await page.locator('#cfy').click();
assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2')).name),'Bản Hiện Tại');
assert.deepEqual(errors,[]);console.log(JSON.stringify({engine:label,status:'PASS',invalidRejected:true,legacyImported:true,backupRecovered:true}));await context.close()
}finally{await browser.close()}}})().catch(e=>{console.error(e);process.exitCode=1});
