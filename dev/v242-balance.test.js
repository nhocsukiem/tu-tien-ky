'use strict';
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');
function boot(seed=242){
  const game=loadGame({seed});
  game.click('rAuto');game.el('nameIn').value='V242';game.run('render()');game.click('rGo');
  game.flush();game.run('stopAuto();S.paused=true;S.life=99999;S.evT=1e9;S.pT=1e9');
  return game;
}
function near(a,b,epsilon=.011){assert.ok(Math.abs(a-b)<=epsilon,`${a} != ${b}`)}
function p1(){
  for(const realm of [0,4,8]){
    const game=boot(242+realm);
    game.ctx.__realm=realm;
    game.run('S.realm=__realm;S.qi=Math.floor(need()*.9);S.mult=1.2;S.hurt=0;S.daoCo.quality={};S.danDao.toxicity=0');
    const before=game.run('S.qi'),rate=game.run('stableGain()');
    game.ctx.Math.random=()=>.99;
    game.run('EVENTS[8]()');
    const after=game.run('S.qi'),expected=Math.min(before-Math.floor(before*.7),Math.floor(rate*120*12));
    near(before-after,expected);
    assert.match(game.run('S.log[0].t'),new RegExp('mất '+game.run('fmtDecimal('+String(before-after)+')')+' tu vi'));
    game.run('S.qi=Math.floor(need()*.9);S.hurt=2;S.danDao.toxicity=90;S.daoCo.quality={trucCo:"thien",kimDan:9,nguyenAnh:"tuPhu"}');
    near(game.run('stableGain()'),rate);
    const beforeHurt=game.run('S.qi');game.run('PASS[1]()');
    near(beforeHurt-game.run('S.qi'),Math.min(beforeHurt-Math.floor(beforeHurt*.97),Math.floor(rate*120*12)));
    game.run('S.qi=Math.floor(need()*.9)');
    const beforeExplore=game.run('S.qi');game.run('EVENTS[2]()');
    near(beforeExplore-game.run('S.qi'),Math.min(beforeExplore-Math.floor(beforeExplore*.8),Math.floor(rate*120*12)));
    game.run('S.qi=Math.floor(need()*.9);S.hurt=0');
    const beforeRisk=game.run('S.qi');game.run('EV[0].o[0].f()');
    assert.equal(game.run('S.qi'),Math.floor(beforeRisk*.6),'chosen risky opportunity must keep its old loss');
  }
  console.log('P1 ordinary penalty, stable rate, exact journal, risky-opportunity boundary PASS');
}
function p2(){
  const game=boot(4242);
  const cases=[
    [{},0],
    [{trucCo:'dia'},.02],
    [{trucCo:'thien',kimDan:9},.065],
    [{trucCo:'thien',kimDan:9,nguyenAnh:'tuPhu'},.10],
    [{trucCo:'pham',kimDan:1,nguyenAnh:'chan'},.04]
  ];
  for(const [quality,expected] of cases){
    game.ctx.__quality=quality;
    game.run('S.realm=3;S.daoCo.quality=__quality;render()');
    near(game.run('DaoCo.bonus(S)'),expected,.000001);
    if(Object.keys(quality).length)
      assert.ok(game.el('daoCoHistory').textContent.includes('Tổng bonus hiện tại +'+game.run('fmtDecimal('+String(expected*100)+')')+'%'));
    else assert.ok(!game.el('daoCoHistory').textContent.includes('Tổng bonus hiện tại'));
  }
  game.run('S.daoCo.quality={trucCo:"thien",kimDan:9,nguyenAnh:"tuPhu"};S.realm=3;save()');
  const raw=game.storage.get('tutien_save_v2');
  const reloaded=loadGame({seed:99,storage:{tutien_save_v2:raw}});
  reloaded.click('continueGame');
  near(reloaded.run('DaoCo.bonus(S)'),.10,.000001);
  assert.deepEqual(reloaded.val('S.daoCo.quality'),{trucCo:'thien',kimDan:9,nguyenAnh:'tuPhu'});
  console.log('P2 diminishing bonus, milestone UI, save reload PASS');
}
function p3(){
  const game=boot(24242);
  near(game.run('LinhDuoc.growthRate'),1.25,.000001);
  assert.equal(game.run('LinhDuoc.sow(S,0,"thanh-nguyen")'),true);
  game.run('S.m+=4.79;LinhDuoc.sync(S)');
  assert.equal(game.run('LinhDuoc.stage(S,0).ready'),false);
  game.run('S.m+=.01;LinhDuoc.sync(S)');
  assert.equal(game.run('LinhDuoc.stage(S,0).ready'),true);
  assert.equal(game.run('LinhDuoc.stage(S,0).age'),100);
  game.run('save()');
  const raw=game.storage.get('tutien_save_v2');
  const reloaded=loadGame({seed:24242,storage:{tutien_save_v2:raw}});
  reloaded.click('continueGame');reloaded.run('stopAuto()');
  near(reloaded.run('S.garden.plots[0].g'),6,.000001);
  reloaded.run('S.m+=4.8;LinhDuoc.sync(S)');
  assert.equal(reloaded.run('LinhDuoc.stage(S,0).age'),500);
  const harvest=reloaded.val('LinhDuoc.harvest(S,0)');
  assert.equal(harvest.seed,1);
  assert.equal(harvest.age,500);
  assert.equal(reloaded.run('S.garden.seeds["thanh-nguyen"]'),2);
  assert.equal(reloaded.run('S.herb'),1);
  reloaded.run('save()');
  const second=loadGame({seed:24242,storage:{tutien_save_v2:reloaded.storage.get('tutien_save_v2')}});
  second.click('continueGame');second.run('stopAuto()');
  assert.equal(second.run('S.herb'),1);
  assert.equal(second.run('S.garden.seeds["thanh-nguyen"]'),2);
  for(const realm of [5,6,8]){
    const forage=boot(5000+realm);
    forage.ctx.__realm=realm;
    forage.run('S.realm=__realm;S.life=99999;S.evT=1e9;S.pT=1e9');
    forage.ctx.Math.random=()=>.1;
    const before=forage.val('({m:S.m,herb:S.herb})');
    const qty=forage.run('plantOnce()');
    assert.equal(qty,realm>=6?2:1);
    assert.equal(forage.run('S.herb')-before.herb,qty);
    near(forage.run('S.m')-before.m,forage.run('plantT()'),.000001);
    if(realm>=6){
      forage.ctx.Math.random=()=>.9;
      assert.equal(forage.run('plantOnce()'),1);
      forage.ctx.Math.random=()=>.1;
      const prior=forage.run('S.herb');
      forage.run('plant(5)');
      assert.equal(forage.run('S.herb')-prior,10);
      forage.run('save()');
      const saved=JSON.parse(forage.storage.get('tutien_save_v2'));
      assert.equal(saved.herb,forage.run('S.herb'));
    }
  }
  console.log('P3 growth milestones, seed invariants, forage RNG/batch, save reload PASS');
}
const phase=process.argv[2]||'all';
if(phase==='p1'||phase==='all')p1();
if(phase==='p2'||phase==='all')p2();
if(phase==='p3'||phase==='all')p3();
