'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage();await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Thiên Căn');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    const result=await page.evaluate(()=>{stopAuto();S.paused=true;S.realm=1;S.life=LIFE[1];S.root='Thiên linh căn (Thủy)';S.tl=true;S.stone=20;S.qi=need(S);S.boost=1;S.bdp[1]=1;S.insightRealm=1;S.seclusion.stageCleared=8;DaoCo.restore(S);render();const ready=canBreak(),base=DanDao.breakthroughChance(S);const random=Math.random;Math.random=()=>.999;breakthrough();Math.random=random;return {ready,base,realm:S.realm}});
    assert(result.ready);assert.equal(result.base,1);assert.equal(result.realm,2);results.push({engine:label,status:'PASS',...result});await page.close();
  }finally{await browser.close()}
}const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'heavenly-root-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))})().catch(e=>{console.error(e);process.exitCode=1});
