'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');
const key='tutien_save_v2';

function ready(){
  const game=loadGame({seed:19});
  game.run("S.rolling=false;S.paused=true;S.name='An';S.evT=1e9;S.pT=1e9;S.qi=need()*.75;render()");
  return game;
}
test('four actions change only approved points and months, with exact boundaries',()=>{
  const game=ready(),before=game.val('({m:S.m,qi:S.qi,life:S.life,root:S.root,stone:S.stone})');
  assert.equal(game.run("prepareDaoCo('compression')"),false);
  assert.equal(game.run("prepareDaoCo('purity')"),true);
  assert.equal(game.el('daoCoCompression').disabled,false);
  assert.equal(game.run("prepareDaoCo('compression')"),true);
  assert.equal(game.run("prepareDaoCo('stability')"),true);
  assert.equal(game.run("prepareDaoCo('meridians')"),true);
  assert.deepEqual(game.val('S.daoCo.preparation'),{realm:0,purity:55,compression:20,meridians:50,instability:0});
  assert.equal(game.run('S.m'),before.m+10);
  for(const field of ['qi','life','root','stone'])assert.equal(game.run('S.'+field),before[field]);
  assert.equal(game.run("prepareDaoCo('stability')"),false);
  assert.equal(game.run('S.m'),before.m+10);
});
test('caps and repeated actions cannot overflow or grant extra time or points',()=>{
  const game=ready();
  game.run('S.daoCo.preparation={realm:0,purity:99,compression:99,meridians:99,instability:99}');
  for(const id of ['purity','compression','meridians','stability'])assert.equal(game.run("prepareDaoCo('"+id+"')"),true);
  assert.deepEqual(game.val('S.daoCo.preparation'),{realm:0,purity:100,compression:100,meridians:100,instability:64});
  const month=game.run('S.m');
  for(const id of ['purity','compression','meridians'])assert.equal(game.run("prepareDaoCo('"+id+"')"),false);
  assert.equal(game.run('S.m'),month);
});
test('eligibility follows exact 75 percent, lifespan, and busy states',()=>{
  const game=ready();
  game.run('S.qi=need()*.75-1');
  assert.equal(game.run("prepareDaoCo('purity')"),false);
  game.run('S.qi=need()*.75;S.m=S.life*12-3');
  assert.equal(game.run("prepareDaoCo('purity')"),false);
  game.run('S.m=S.life*12-4');
  assert.equal(game.run("prepareDaoCo('purity')"),true);
  game.run("S.m=192;S.ee.pending='ee_explore_merchant'");
  assert.equal(game.run("prepareDaoCo('meridians')"),false);
  game.run('S.ee.pending=null;daoCoBusy=true');
  assert.equal(game.run("prepareDaoCo('meridians')"),false);
  game.run('daoCoBusy=false;S.dead=true');
  assert.equal(game.run("prepareDaoCo('meridians')"),false);
});
test('legacy save, three aptitude groups and reload preserve points and cultivation',()=>{
  for(const root of ['Ngụy linh căn','Chân linh căn','Thiên linh căn']){
    const old={root,name:'An',m:192,qi:900,life:120,realm:0,log:[],mult:1,paused:true,rolling:false};
    const game=loadGame({storage:{[key]:JSON.stringify(old)},seed:19});
    game.run('S=load();previewingNewLife=false;S.evT=1e9;S.pT=1e9');
    assert.equal(game.run("prepareDaoCo('purity')"),true);
    const after=game.val('({m:S.m,qi:S.qi,root:S.root,daoCo:S.daoCo})');
    assert.equal(game.run('save()'),true);
    game.run('S=load()');
    assert.deepEqual(game.val('({m:S.m,qi:S.qi,root:S.root,daoCo:S.daoCo})'),after);
    assert.equal(game.run("prepareDaoCo('compression')"),true);
  }
});
