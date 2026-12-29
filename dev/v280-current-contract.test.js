'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {loadGame}=require('./harness');
const golden=require('./golden/legacy-events-v231.json');
function boot(){const g=loadGame({seed:7});g.run('toggleRoll();$("nameIn").value="QA Contract";startLife();stopAuto();S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false)');return g}
test('current loader preserves unknown forward-compatible item, flag and buff records',()=>{
 const g=boot();g.run('S.items={qa:1};S.flags={qa:true};S.buffs={qa:2};save();globalThis.loaded=load()');
 assert.deepEqual(g.val('loaded.items'),{qa:1});assert.deepEqual(g.val('loaded.flags'),{qa:true});assert.deepEqual(g.val('loaded.buffs'),{qa:2});
});
test('current loader discards invalid legacy pending event indexes',()=>{
 const g=boot();g.run('S.ev=999999;save();globalThis.loaded=load()');assert.equal(g.val('loaded.ev'),null);
});
test('current save round trip preserves herb quality totals',()=>{
 const g=boot();g.run('S.herb=7;S.hqs=11;save();globalThis.loaded=load()');assert.equal(g.val('loaded.hqs'),11);
});
test('legacy disabled-choice guard prevents programmatic entry from consuming resources',()=>{
 const g=boot();g.run('S.stone=0;S.herb=0;S.qi=0;globalThis.blocked=null;for(let i=0;i<EV.length&&!blocked;i++)for(let j=0;j<EV[i].o.length;j++){const o=EV[i].o[j];if(o.ok&&!o.ok()){blocked={i,j};break}}');
 assert(g.val('blocked'));g.run('S.ev=blocked.i;globalThis.before=JSON.stringify(S);pick(blocked.j)');assert.equal(g.val('JSON.stringify(S)'),g.val('before'));
});
test('legacy option labels still match the immutable original catalogue',()=>{
 const g=boot();assert.deepEqual(g.val('EV.map(e=>e.o.map(o=>o.l))'),golden.eventData.map(e=>e.o.map(o=>o.l)));
});
test('calming the mind removes exactly one demon tier',()=>{
 const g=boot();g.run('S.demon=2;calmMind()');assert.equal(g.val('S.demon'),1);
});
test('failed realm attempt increments its failure counter',()=>{
 const g=boot();g.run('S.realm=0;S.qi=need();S.bdp={0:1};S.fails=0;Math.random=()=>.999;breakthrough()');assert.equal(g.val('S.fails'),1);
});
