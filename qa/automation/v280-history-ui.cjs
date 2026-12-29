'use strict';
const {continueSavedGame}=require('../../dev/gameplay-browser-fixture.cjs');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage();await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Cố Nhân');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    const before=await page.evaluate(()=>{stopAuto();S.paused=true;S.realm=2;S.life=LIFE[2];S.stone=20;S.herb=20;LinhDuoc.addGeneric(S,20,0);S.daoNghiep.path='sword';const random=Math.random;Math.random=()=>.1;const refined=DaoNghiep.refine(S,'phi-kiem');Math.random=random;if(!refined?.success)throw Error('fixture refinement failed');DaoNghiep.bind(S,refined.artifact.id);const strength=DaoNghiep.power(S);S.dead=true;S.dmsg='Kết thúc kiếp trước.';reborn();return {strength,history:S.daoNghiep.history,bound:S.daoNghiep.bound,power:DaoNghiep.power(S)}});
    assert(before.strength>0);assert.equal(before.history.length,1);assert.equal(before.bound,null);assert.equal(before.power,0);
    await page.evaluate(()=>showMenu());await page.locator('#rAuto').click();await page.locator('#rGo').click();
    await page.locator('#expandJournal').click();assert(await page.locator('#journalArtifactHistory').isVisible());
    assert.match(await page.locator('#journalArtifactHistory').innerText(),/Kiếp 1 · Thanh Huyền Phi Kiếm/);
    await page.screenshot({path:path.join('qa','evidence','v280-acceptance',`${label}-artifact-history.png`)});
    await page.locator('#closeJournal').click();await page.reload();await continueSavedGame(page);await page.waitForFunction(()=>S.name==='Cố Nhân'&&!S.rolling);
    assert.equal(await page.evaluate(()=>S.daoNghiep.history.length),1);assert.equal(await page.evaluate(()=>DaoNghiep.power(S)),0);
    results.push({engine:label,status:'PASS',history:before.history,resetPower:before.power,refreshStable:true});await page.close();
  }finally{await browser.close()}
}const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'history-ui-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))})().catch(e=>{console.error(e);process.exitCode=1});
