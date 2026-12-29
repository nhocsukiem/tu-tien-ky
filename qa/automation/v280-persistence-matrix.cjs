'use strict';
const {continueSavedGame}=require('../../dev/gameplay-browser-fixture.cjs');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Bền Vững');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    await page.evaluate(()=>{stopAuto();S.paused=true;S.realm=1;S.life=LIFE[1];S.stone=40;S.herb=40;LinhDuoc.addGeneric(S,40,0);DaoCo.restore(S);DaoNghiep.discover(S,'thanh-phong');DaoNghiep.discover(S,'huyen-nguyen');render();save()});
    const reload=async()=>{await page.reload();await continueSavedGame(page);await page.waitForFunction(()=>S.name==='Bền Vững'&&!S.rolling)};
    await page.locator('#shortcutDaoNghiep').click();await page.locator('[data-dn-action="path"][data-id="magic"]').click();await page.locator('[data-dn-tab="techniques"]').click();
    await page.locator('[data-dn-action="learn"][data-id="thanh-phong"]').click();await page.locator('[data-dn-action="learn"][data-id="huyen-nguyen"]').click();
    const afterLearning=await page.evaluate(()=>({stone:S.stone,learned:S.daoNghiep.learned.slice(),active:S.daoNghiep.active}));await reload();
    assert.deepEqual(await page.evaluate(()=>({stone:S.stone,learned:S.daoNghiep.learned.slice(),active:S.daoNghiep.active})),afterLearning);
    await page.locator('#shortcutDaoNghiep').click();await page.locator('[data-dn-tab="techniques"]').click();await page.locator('[data-dn-action="equip"][data-id="huyen-nguyen"]').click();const active=await page.evaluate(()=>S.daoNghiep.active);assert.equal(active,'huyen-nguyen');await reload();assert.equal(await page.evaluate(()=>S.daoNghiep.active),active);
    await page.locator('#shortcutDaoNghiep').click();await page.locator('[data-dn-tab="artifacts"]').click();await page.evaluate(()=>{Math.random=()=>.1});await page.locator('[data-dn-action="refine"][data-id="phi-kiem"]').click();await page.locator('#cfy').click();
    const refined=await page.evaluate(()=>({count:S.daoNghiep.artifacts.length,stone:S.stone,herb:S.herb}));assert.equal(refined.count,1);await reload();assert.deepEqual(await page.evaluate(()=>({count:S.daoNghiep.artifacts.length,stone:S.stone,herb:S.herb})),refined);
    await page.evaluate(()=>{S.realm=2;S.life=LIFE[2];render();save()});await page.locator('#shortcutDaoNghiep').click();await page.locator('[data-dn-tab="artifacts"]').click();await page.locator('[data-dn-action="bind"]').click();const bound=await page.evaluate(()=>({id:S.daoNghiep.bound,stone:S.stone}));assert(bound.id);await reload();assert.deepEqual(await page.evaluate(()=>({id:S.daoNghiep.bound,stone:S.stone})),bound);
    const evolved=await page.evaluate(()=>{DaoNghiep.setGoal(S,'nurture');Seclusion.enter(S,{mode:'normal'});DaoNghiep.progress(S,25);Seclusion.exit(S);render();save();const a=DaoNghiep.artifact(S);return {stage:a.stage,growth:a.growth,integrity:a.integrity,goal:S.daoNghiep.goal}});
    assert(evolved.stage>1&&evolved.integrity<100);await reload();assert.deepEqual(await page.evaluate(()=>{const a=DaoNghiep.artifact(S);return {stage:a.stage,growth:a.growth,integrity:a.integrity,goal:S.daoNghiep.goal}}),evolved);
    await page.locator('#shortcutDaoNghiep').click();await page.locator('[data-dn-tab="artifacts"]').click();await page.locator('[data-dn-action="repair"]').click();const repaired=await page.evaluate(()=>({integrity:DaoNghiep.artifact(S).integrity,stone:S.stone}));assert(repaired.integrity>evolved.integrity);await reload();assert.deepEqual(await page.evaluate(()=>({integrity:DaoNghiep.artifact(S).integrity,stone:S.stone})),repaired);
    assert.deepEqual(errors,[]);results.push({engine:label,status:'PASS',afterLearning,active,refined,bound,evolved,repaired});await page.close();
  }finally{await browser.close()}
}const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'persistence-matrix.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))})().catch(e=>{console.error(e);process.exitCode=1});
