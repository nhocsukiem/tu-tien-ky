'use strict';
// Characterization of the approved V2.2.1 separation of tâm ma (demon)
// and consecutive breakthrough failures (fails). Both are checked independently.
const assert = require('node:assert/strict');
const {loadGame} = require('./harness');

let passed = 0;
let failed = 0;
const game = loadGame({seed: 42});
const run = game.run;
const value = game.val;

run(`globalThis.resetMechanics=function(options={}){
  fxBusy=false;tribuOn=false;bagOpen=false;
  S=newLife(0,1);S.rolling=false;S.rolled=true;S.name='Han Lap';
  S.tname='Phàm thể';S.mult=1;S.tl=false;
  Object.assign(S,{realm:1,life:1e9,m:100*12,qi:0,hurt:0,demon:0,fails:0,
    heal:0,pill:0,stone:0,herb:0,hqs:0,bdp:{},boost:0,restM:0,
    evT:1e12,pT:1e12,ev:null,dead:false,deathShown:true},options);
};
globalThis.setRandom=function(random,callback){
  const previous=Math.random;Math.random=()=>random;
  try{return callback()}finally{Math.random=previous}
};
globalThis.armBreakthrough=function(fails){
  resetMechanics({realm:1,fails,life:LIFE[1],m:Math.floor(LIFE[1]*.3)*12});
  S.qi=need();S.bdp={1:1};S.boost=1;
};`);

function check(name, assertion) {
  try {
    assertion();
    passed++;
    console.log('[OK] ' + name);
  } catch (error) {
    failed++;
    console.log('[FAIL] ' + name + ' | ' + error.stack);
  }
}

check('calmMind removes one demon, keeps breakthrough failures', () => {
  assert.deepEqual(value(`(resetMechanics({demon:2,fails:2}),
    (()=>{const result=calmMind();return [result,S.demon,S.fails,S.log[0].t]})())`),
    [true,1,2,'Đạo tâm ổn định, hóa giải một tầng tâm ma.']);
});
check('calmMind with no demon changes neither counter nor journal', () => {
  assert.deepEqual(value(`(resetMechanics({fails:2}),
    (()=>{const n=S.log.length,result=calmMind();return [result,S.demon,S.fails,S.log.length===n]})())`),
    [false,0,2,true]);
});
check('healing an injury consumes one pill and leaves both counters', () => {
  const state=value(`(resetMechanics({heal:2,hurt:2,demon:1,fails:2}),healPill(),
    [S.hurt,S.heal,S.demon,S.fails,S.log[0].t])`);
  assert.deepEqual(state.slice(0,4),[0,1,1,2]);
  assert.match(state[4],/thương thế đã khỏi hẳn/);
});
check('healing an uninjured character calms demon but keeps fails', () => {
  const state=value(`(resetMechanics({heal:2,demon:2,fails:2}),healPill(),
    [S.heal,S.demon,S.fails,S.log.map(entry=>entry.t)])`);
  assert.deepEqual(state.slice(0,3),[1,1,2]);
  assert.match(state[3][0],/hóa giải một tầng tâm ma/);
  assert.match(state[3][1],/dược lực dưỡng mạch/);
});
check('unneeded, unavailable and dead-state pills are preserved', () => {
  for (const options of [{heal:2},{heal:0,hurt:2,demon:1},{heal:2,hurt:2,demon:1,dead:true}]) {
    const before=value(`(resetMechanics(${JSON.stringify(options)}),[S.heal,S.hurt,S.demon,S.fails,S.log.length])`);
    run('healPill()');
    assert.deepEqual(value('[S.heal,S.hurt,S.demon,S.fails,S.log.length]'),before);
  }
});
check('two pills remove two demons, third press does not consume a pill', () => {
  assert.deepEqual(value(`(resetMechanics({heal:3,demon:2,fails:2}),
    healPill(),healPill(),healPill(),[S.heal,S.demon,S.fails])`),[1,0,2]);
});
check('inventory eligibility and description use demon and injury', () => {
  for(const heal of [0,1])for(const hurt of [0,2])for(const demon of [0,1]) {
    const row=value(`(resetMechanics({heal:${heal},hurt:${hurt},demon:${demon},fails:2}),
      inventoryRows().find(row=>row.id==='heal')||null)`);
    assert.equal(!!row,heal>0);
    if(row){
      assert.equal(!!row.use.ok,!!(hurt||demon));
      assert.match(row.d,hurt?/thương thế/:demon?/tâm ma/:/Chưa cần dùng/);
    }
  }
});
check('retreat recovery removes demon at 120 months and preserves fails', () => {
  assert.deepEqual(value(`(resetMechanics({demon:2,fails:2}),restTrack(60),
    (()=>{const first=[S.demon,S.fails,S.restM];restTrack(60);
    return [first,S.demon,S.fails,S.restM]})())`),[[2,2,60],1,2,0]);
});
check('restTrack does not bank credit with no demon', () => {
  assert.deepEqual(value(`(resetMechanics({fails:2}),restTrack(300),[S.demon,S.fails,S.restM])`),[0,2,0]);
});
check('breakthrough failures accumulate independently of demon recovery', () => {
  assert.deepEqual(value(`(armBreakthrough(0),setRandom(.9999,()=>breakthrough()),
    [S.fails,S.demon,S.dead])`),[1,1,false]);
  assert.deepEqual(value(`(S.heal=1,S.hurt=0,healPill(),[S.fails,S.demon])`),[1,0]);
  assert.deepEqual(value(`(armBreakthrough(1),setRandom(.9999,()=>breakthrough()),
    [S.fails,S.dead])`),[2,false]);
});
check('third consecutive breakthrough failure kills the character', () => {
  assert.deepEqual(value(`(armBreakthrough(2),setRandom(.9999,()=>breakthrough()),
    [S.fails,S.dead,typeof S.dmsg])`),[3,true,'string']);
});
check('reincarnation records the failed life and starts fresh counters', () => {
  const state=value(`(armBreakthrough(2),setRandom(.9999,()=>breakthrough()),
    (()=>{const oldGen=S.gen,oldFailures=S.totalFailures;reborn();
      return [S.gen,S.fails||0,S.demon||0,S.dead,S.completedLives.length,
        S.totalFailures,oldGen,oldFailures]})())`);
  assert.equal(state[0],state[6]+1);
  assert.deepEqual(state.slice(1,5),[0,0,false,1]);
  assert.equal(state[5],state[7]);
});
check('successful breakthrough clears both counters and raises realm', () => {
  assert.deepEqual(value(`(armBreakthrough(2),setRandom(0,()=>breakthrough()),
    [S.fails,S.demon,S.realm,S.dead])`),[0,0,2,false]);
});
check('failed breakthrough consumes pill and formation and advances age', () => {
  assert.deepEqual(value(`(armBreakthrough(0),(()=>{const start=S.m;
    setRandom(.9999,()=>breakthrough());
    return [S.bdp[1]||0,S.boost,S.m-start,S.hurt]})())`),[0,0,120,2]);
});
check('game produced no console errors or missing DOM lookups', () => {
  assert.deepEqual(game.logs.filter(([level])=>level==='error'||level==='warn'),[]);
  assert.equal(game.stats.nullLookups,0);
});

console.log(`legacy mechanics tests: ${passed} passed, ${failed} failed`);
process.exitCode=failed?1:0;
