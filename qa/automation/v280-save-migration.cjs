'use strict';
const {continueSavedGame}=require('../../dev/gameplay-browser-fixture.cjs');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
const browser=await engine.launch({headless:true});try{const context=await browser.newContext(),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8765/');await page.waitForFunction(()=>typeof newLife==='function'&&typeof SaveManager==='object');
await page.evaluate(()=>{const old=newLife(7,2);old.name='Cựu Tu';old.rolling=false;old.rolled=true;old.paused=true;old.realm=2;old.life=LIFE[2];old.m=2688;old.qi=345;old.stone=19;old.herb=8;old.daoCo={v:1,preparation:DaoCo.defaults(2),quality:{trucCo:'dia',kimDan:4},spent:4};old.log=[{t:'Ghi chép cũ',c:'g',m:2688}];delete old.daoNghiep;old.saveSchemaVersion=1;localStorage.setItem('tutien_save_v2',JSON.stringify(old))});
await page.reload();await continueSavedGame(page);await page.waitForTimeout(1000);
const before=await page.evaluate(()=>({name:S.name,realm:S.realm,m:S.m,stone:S.stone,herb:S.herb,quality:S.daoCo.quality.kimDan,dao:S.daoNghiep,log:S.log[0].t}));
assert.equal(before.name,'Cựu Tu');assert.equal(before.quality,4);assert.equal(before.m,2688);assert.equal(before.stone,19);assert.equal(before.dao.v,1);
await page.evaluate(()=>save());const raw=await page.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2')));assert.equal(raw.saveSchemaVersion,2);assert.equal(raw.daoCo.quality.kimDan,4);
await page.reload();await continueSavedGame(page);await page.waitForTimeout(1000);assert.equal(await page.evaluate(()=>S.daoCo.quality.kimDan),4);
assert.deepEqual(errors,[]);results.push({engine:label,status:'PASS',legacySchema:1,currentSchema:2,qualityPreserved:4,resourcesPreserved:true});await context.close()
}finally{await browser.close()}}
console.log(JSON.stringify(results,null,2))})().catch(e=>{console.error(e);process.exitCode=1});
