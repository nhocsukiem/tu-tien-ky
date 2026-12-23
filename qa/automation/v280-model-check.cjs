'use strict';
const {chromium}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true});try{const context=await browser.newContext(),page=await context.newPage();await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Vân');await page.locator('#rAuto').click();await page.locator('#rGo').click();
const result=await page.evaluate(()=>{
  stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;S.life=1000;const initial=structuredClone(S);
  for(let i=0;i<12;i++)advance(1,true,'meditate');const slow={m:S.m,age:age()};
  S=structuredClone(initial);advance(12,true,'meditate');const fast={m:S.m,age:age()};
  const grades=[];S.realm=1;S.life=250;DaoCo.restore(S);for(let x=20;x<=100;x++){
    S.daoCo.preparation={realm:1,purity:x,compression:x,meridians:x,instability:0};grades.push(DaoCo.predict(S).grade)}
  const all=[...new Set(grades)].sort((a,b)=>a-b);
  S.stone=20;LinhDuoc.addGeneric(S,20,0);DaoNghiep.discover(S,'thanh-phong');DaoNghiep.learn(S,'thanh-phong');DaoNghiep.choosePath(S,'sword');DaoNghiep.discover(S,'huyen-cot');
  const before=DaoNghiep.cultivationBonus(S);S.seclusion.active=true;const learning=DaoNghiep.learn(S,'huyen-cot'),switching=DaoNghiep.choosePath(S,'body'),refining=DaoNghiep.refine(S,'phi-kiem');
  S.seclusion.active=false;return {slow,fast,all,before,blocked:{learning,switching,refining}};
});
assert.deepEqual(result.slow,result.fast);assert.deepEqual(result.all,[1,2,3,4,5,6,7,8,9]);assert(result.before>0);assert.deepEqual(result.blocked,{learning:false,switching:false,refining:null});
console.log(JSON.stringify({status:'PASS',...result}));await context.close()}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
