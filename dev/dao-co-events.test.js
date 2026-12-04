'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');
const key='tutien_save_v2';
const ids={spring:'ee_dao_co_spring',cave:'ee_dao_co_cave'};
function ready(realm=0){
  const game=loadGame({seed:41});
  game.run('S.rolling=false;S.paused=true;S.evT=1e9;S.pT=1e9;S.realm='+realm+';S.life=5000;DaoCo.restore(S);S.qi=need()*.75');
  return game;
}
function pending(game,kind){
  game.run("EventEngine.ensureState(S).pending='"+ids[kind]+"';EventEngine.ensureState(S).pendingActivity='"+(kind==='spring'?'explore':'quan')+"'");
}
test('eligibility, exact 75 percent, realm, room, and activity restrictions',()=>{
  const game=ready();
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_spring'),S,'explore')"),true);
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_spring'),S,'quan')"),false);
  game.run('S.qi=need()*.75-1');
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_spring'),S,'explore')"),false);
  game.run('S.qi=need()*.75;S.daoCo.preparation.purity=100');
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_spring'),S,'explore')"),false);
  game.run('S.realm=3;DaoCo.restore(S)');
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_cave'),S,'quan')"),false);
});
test('reward clamps, records actual receipt and cannot be claimed twice',()=>{
  const game=ready();
  game.run('S.daoCo.preparation.purity=99');pending(game,'spring');
  const before=game.val('({qi:S.qi,m:S.m,herb:S.herb,pill:S.pill,boost:S.boost})');
  assert.equal(game.run("EventEngine.choose(S,'purify').ok"),true);
  assert.equal(game.run('S.daoCo.preparation.purity'),100);
  assert.equal(game.run("S.log[0].t.includes('99 → 100')"),true);
  assert.equal(game.run("EventEngine.choose(S,'purify').ok"),false);
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_spring'),S,'explore')"),false);
  for(const field of ['qi','m','herb','pill','boost'])assert.equal(game.run('S.'+field),before[field]);
  game.run('S.daoCo.preparation.meridians=99;S.daoCo.preparation.instability=5');
  pending(game,'cave');
  assert.equal(game.run("EventEngine.choose(S,'strengthen').ok"),true);
  assert.deepEqual(game.val('({m:S.daoCo.preparation.meridians,u:S.daoCo.preparation.instability})'),{m:100,u:0});
});
test('leaving and pending reload remain safe when reward eligibility changes',()=>{
  const game=ready();
  pending(game,'spring');
  game.run('S.qi=0;save();S=load()');
  assert.equal(game.run("S.ee.pending==='ee_dao_co_spring'"),true);
  assert.equal(game.run("EventEngine.choose(S,'purify').ok"),false);
  const before=game.run('S.daoCo.preparation.purity');
  assert.equal(game.run("EventEngine.choose(S,'leave').ok"),true);
  assert.equal(game.run('S.daoCo.preparation.purity'),before);
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_spring'),S,'explore')"),false);
});
test('save/load, reincarnation, and DanDao stock remain independent',()=>{
  const game=ready(1);
  game.run('S.daoCo.preparation.meridians=80;S.daoCo.preparation.instability=12;S.herb=7;S.hqs=7;S.bdp={1:2};S.boost=1');
  const odds=game.run('DanDao.breakthroughChance(S)');
  const quote=game.val("DanDao.quote(S,'bd')");
  pending(game,'cave');
  assert.equal(game.run("EventEngine.choose(S,'strengthen').ok"),true);
  assert.equal(game.run('DanDao.breakthroughChance(S)'),odds);
  assert.equal(game.run("DanDao.quote(S,'bd').r.cost"),quote.r.cost);
  assert.equal(game.run('S.bdp[1]'),2);
  assert.equal(game.run('S.boost'),1);
  assert.equal(game.run('save()'),true);
  const saved=JSON.parse(game.storage.get(key));
  game.run('S=load()');
  assert.deepEqual(game.val('S.daoCo'),saved.daoCo);
  assert.equal(game.run("EventEngine.choose(S,'strengthen').ok"),false);
  game.run("S.name='An';reborn()");
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_cave'),S,'quan')"),false);
  game.run('S.rolling=false;S.qi=need()*.75');
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_dao_co_cave'),S,'quan')"),true);
});
