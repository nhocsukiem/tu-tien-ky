'use strict';
const {continueSavedGame}=require('../../dev/gameplay-browser-fixture.cjs');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage();await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Lĩnh Ngộ');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    await page.locator('#shortcutDaoNghiep').click();
    assert(await page.locator('[data-dn-action="goal"][data-id="insight"]').isDisabled());
    assert.match(await page.locator('#daoNghiepBody').innerText(),/Lĩnh ngộ: cần học một công pháp chủ tu/);
    assert.equal(await page.evaluate(()=>DaoNghiep.setGoal(S,'insight')),false);
    assert.equal(await page.evaluate(()=>DaoNghiep.setGoal(S,'nurture')),false);
    assert.equal(await page.evaluate(()=>DaoNghiep.setGoal(S,'prepare')),false);
    await page.locator('#closeDaoNghiep').click();
    const result=await page.evaluate(()=>{
      stopAuto();S.paused=true;S.stone=2;const id=S.daoNghiep.discovered[0];DaoNghiep.learn(S,id);DaoNghiep.setGoal(S,'insight');Seclusion.enter(S,{mode:'normal'});DaoNghiep.progress(S,8);const first=S.daoNghiep.mastery[id];const milestones=S.log.filter(x=>x.t.includes('lĩnh ngộ đạt')).map(x=>x.t);Seclusion.exit(S);const retained=S.daoNghiep.goal;Seclusion.enter(S,{mode:'normal'});DaoNghiep.progress(S,1);Seclusion.exit(S);S.daoNghiep.active=null;Seclusion.enter(S,{mode:'normal'});DaoNghiep.progress(S,1);const reset=S.daoNghiep.goal;Seclusion.exit(S);render();save();return {id,first,milestones,retained,reset}});
    assert(result.first>=25);assert.equal(result.milestones.filter(x=>x.includes('25%')).length,1);assert.equal(result.retained,'insight');assert.equal(result.reset,'normal');
    await page.reload();await continueSavedGame(page);await page.waitForFunction(()=>S.name==='Lĩnh Ngộ'&&!S.rolling);
    const persisted=await page.evaluate(()=>({goal:S.daoNghiep.goal,mastery:S.daoNghiep.mastery}));assert.equal(persisted.goal,'normal');assert(persisted.mastery[result.id]>=result.first);
    results.push({engine:label,status:'PASS',...result,persistedGoal:persisted.goal});await page.close();
  }finally{await browser.close()}
}const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'goal-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))})().catch(e=>{console.error(e);process.exitCode=1});
