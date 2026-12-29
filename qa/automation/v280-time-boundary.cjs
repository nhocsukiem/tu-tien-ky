'use strict';
const {continueSavedGame}=require('../../dev/gameplay-browser-fixture.cjs');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage();await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Thọ Nguyên');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    const comparison=await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;S.life=120;S.m=120*12-12;const initial=structuredClone(S);for(let i=0;i<12;i++)advance(1,true,'meditate');const slow={m:S.m,age:age(),dead:S.dead};S=structuredClone(initial);advance(12,true,'meditate');const fast={m:S.m,age:age(),dead:S.dead};return {slow,fast}});
    assert.deepEqual(comparison.slow,comparison.fast);assert.equal(comparison.fast.age,120);assert.equal(comparison.fast.dead,true);
    await page.evaluate(()=>{S=newLife(0,1);S.name='Thọ Nguyên';S.rolling=false;S.rolled=true;S.paused=true;S.life=120;S.m=120*12-1;S.evT=1e9;S.pT=1e9;render();save()});
    await page.reload();await continueSavedGame(page);await page.waitForFunction(()=>S.name==='Thọ Nguyên'&&!S.rolling&&S.m===1439);
    const boundary=await page.evaluate(()=>{const before={m:S.m,age:age(),dead:S.dead};advance(1,true,'meditate');return {before,after:{m:S.m,age:age(),dead:S.dead}}});
    assert.equal(boundary.before.age,119);assert.equal(boundary.before.dead,false);assert.equal(boundary.after.age,120);assert.equal(boundary.after.dead,true);
    results.push({engine:label,status:'PASS',comparison,boundary});await page.close();
  }finally{await browser.close()}
}const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'time-boundary.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))})().catch(e=>{console.error(e);process.exitCode=1});
