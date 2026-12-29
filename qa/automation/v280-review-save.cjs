'use strict';
const {continueSavedGame}=require('../../dev/gameplay-browser-fixture.cjs');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});
(async()=>{const results=[];for(const [engine,label] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8765/');
    await page.waitForFunction(()=>typeof SaveManager==='object'&&typeof newLife==='function');
    for(const [root,manual] of [['Thiên linh căn (Thủy)','huyen-nguyen'],['Thiên linh căn (Mộc)','tu-linh'],['Thiên linh căn (Kim)','thanh-phong']]){
      await page.evaluate(root=>{SaveManager.relinquishWriter();const old=newLife(7,2);old.name='Cựu Tu';old.root=root;old.rolling=false;old.rolled=true;old.paused=true;old.realm=2;old.life=LIFE[2];old.m=2688;old.qi=345;old.stone=19;old.herb=8;old.daoCo.quality.kimDan=4;old.log=[{t:'Ghi chép cũ',c:'g',m:2688}];delete old.daoNghiep;old.saveSchemaVersion=1;localStorage.setItem(SaveManager.key,JSON.stringify(old))},root);
      await page.reload();await continueSavedGame(page);
      await page.waitForFunction(root=>S.name==='Cựu Tu'&&S.root===root,root);
      const current=await page.evaluate(()=>({root:S.root,manual:S.daoNghiep.discovered[0],quality:S.daoCo.quality.kimDan,stone:S.stone,herb:S.herb}));
      assert.equal(current.root,root);assert.equal(current.manual,manual);assert.equal(current.quality,4);assert.equal(current.stone,19);assert.equal(current.herb,8);
      await page.evaluate(()=>save());await page.reload();await continueSavedGame(page);await page.waitForFunction(root=>S.name==='Cựu Tu'&&S.root===root,root);assert.equal(await page.evaluate(()=>S.daoNghiep.discovered[0]),manual);
    }
    const invalids=await page.evaluate(()=>{const base=structuredClone(S),cases=[
      {path:'toString'},{discovered:['toString']},{learned:['toString']},{active:'toString'},
      {artifacts:[{id:'v280-2-1',recipe:'toString',owner:2,quality:1,stage:1,growth:0,integrity:100}]},
      {artifacts:[{id:'v280-2-1',recipe:'phi-kiem',owner:2,quality:1,stage:1,growth:0,integrity:100},{id:'v280-2-1',recipe:'phi-kiem',owner:2,quality:1,stage:1,growth:0,integrity:100}]},
      {tribulation:{phase:2,bonus:0,choices:['root']}},
      {history:[{gen:99,name:'Sai'}]}
    ];return cases.map(patch=>{const s=structuredClone(base);s.daoNghiep={...DaoNghiep.fresh(s.root),...patch};try{DaoNghiep.restore(s,{strict:true});return false}catch(_){return true}})});
    assert(invalids.every(Boolean));
    const before=await page.evaluate(()=>localStorage.getItem(SaveManager.key));
    const bad=await page.evaluate(()=>{const state=structuredClone(S);state.daoNghiep={...state.daoNghiep,path:'toString'};return JSON.stringify(state)});
    await page.evaluate(()=>showMenu());
    await page.locator('#importSave').setInputFiles({name:'bad.save',mimeType:'application/json',buffer:Buffer.from(bad)});
    await page.waitForFunction(()=>document.querySelector('#saveRecoveryStatus').textContent.includes('Dữ liệu Đạo Nghiệp không hợp lệ'));
    assert.equal(await page.evaluate(()=>localStorage.getItem(SaveManager.key)),before);
    const awakening=await page.evaluate(()=>{const life=newLife(0,1);life.rolling=true;S=life;const first=S.daoNghiep.discovered[0];const random=Math.random;Math.random=()=>.985;reroll();Math.random=random;return {first,root:S.root,manual:S.daoNghiep.discovered[0],expected:DaoNghiep.fresh(S.root).discovered[0]}});
    assert.equal(awakening.manual,awakening.expected);
    await page.evaluate(()=>{SaveManager.relinquishWriter();localStorage.setItem(SaveManager.key+'_pending_awakening',JSON.stringify({base:localStorage.getItem(SaveManager.key),traits:{root:'Thiên linh căn (Thủy)',tname:'Phàm thể',mult:2.2,tl:true,rolls:2}}))});
    await page.reload();await page.waitForFunction(()=>S.rolling&&S.rolled&&S.root==='Thiên linh căn (Thủy)');
    const pendingManual=await page.evaluate(()=>S.daoNghiep.discovered[0]);assert.equal(pendingManual,'huyen-nguyen');
    const reincarnation=await page.evaluate(()=>{S.name='Luân Hồi';S.rolling=false;S.dead=true;const oldGen=S.gen;reborn();const initial=S.daoNghiep.discovered[0];const random=Math.random;Math.random=()=>.985;reroll();Math.random=random;return {oldGen,newGen:S.gen,initial,root:S.root,manual:S.daoNghiep.discovered[0],expected:DaoNghiep.fresh(S.root).discovered[0]}});
    assert.equal(reincarnation.newGen,reincarnation.oldGen+1);assert.equal(reincarnation.manual,reincarnation.expected);
    assert.deepEqual(errors,[]);results.push({engine:label,status:'PASS',roots:3,invalidNestedCases:invalids.length,healthySavePreserved:true,awakening,pendingManual,reincarnation});
    await page.close();
  }finally{await browser.close()}
}fs.writeFileSync(path.join(out,'review-save-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2))})().catch(e=>{console.error(e);process.exitCode=1});
