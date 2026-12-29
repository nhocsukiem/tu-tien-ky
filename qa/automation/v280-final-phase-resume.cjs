'use strict';
const {continueSavedGame}=require('../../dev/gameplay-browser-fixture.cjs');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Gián Đoạn');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    await page.evaluate(()=>{S.realm=1;S.life=LIFE[1];S.qi=need(S);S.bdp[1]=1;S.boost=1;S.seclusion.stageCleared=8;DaoCo.restore(S);Seclusion.enter(S,{mode:'normal'});S.seclusion.breakthrough.resolved=true;S.seclusion.breakthrough.months=S.seclusion.breakthrough.required;S.seclusion.paused=true;render();save();SeclusionUI.open()});
    await page.locator('#scAttempt').click();for(let i=0;i<2;i++)await page.locator('#daoTribulationChoices button:not([disabled])').first().click();
    await page.evaluate(()=>{SeclusionUI.completeAttempt=()=>{}});
    await page.locator('#daoTribulationChoices button:not([disabled])').first().click();
    const before=await page.evaluate(()=>({phase:JSON.parse(localStorage.getItem(SaveManager.key)).daoNghiep.tribulation.phase,stone:S.stone,herb:S.herb,m:S.m,realm:S.realm}));assert.equal(before.phase,3);
    await page.reload();await continueSavedGame(page);await page.waitForFunction(()=>S.name==='Gián Đoạn'&&!S.daoNghiep.tribulation&&S.seclusion?.breakthrough?.attempted);
    const after=await page.evaluate(()=>({stone:S.stone,herb:S.herb,m:S.m,realm:S.realm,attempted:S.seclusion.breakthrough.attempted,phase:S.daoNghiep.tribulation}));
    assert(after.attempted);assert.equal(after.phase,null);assert(after.stone>=0&&after.herb>=0);assert(after.realm===1||after.realm===2);
    await page.reload();await continueSavedGame(page);await page.waitForFunction(()=>S.name==='Gián Đoạn'&&!S.daoNghiep.tribulation&&S.seclusion?.breakthrough?.attempted);
    assert.equal(await page.evaluate(()=>S.realm),after.realm);assert.deepEqual(errors,[]);
    results.push({engine:label,status:'PASS',before,after,secondReloadStable:true});await page.close();
  }finally{await browser.close()}
}const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'final-phase-resume.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))})().catch(e=>{console.error(e);process.exitCode=1});
