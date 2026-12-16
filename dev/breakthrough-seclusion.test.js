'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');
const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:0,stone:10,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2};
function session(extra={}){
  const game=loadGame({seed:31,storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');game.run('S.evT=1e9;S.pT=1e9');
  return game;
}

test('full cultivation is a bottleneck; one seclusion resolves the major attempt once',()=>{
  const game=session({qi:1200,bdp:{0:1}});
  game.run('Math.random=()=>0;render()');
  assert.equal(game.el('seclusionAction').textContent,'Bế quan đột phá');
  assert.equal(game.el('bBreak').hidden,true);
  game.click('bYear');
  assert.deepEqual(game.val('({kind:S.seclusion.breakthrough.kind,required:S.seclusion.breakthrough.required})'),{kind:'realm',required:3});
  game.run('seclusionTick();seclusionTick();seclusionTick()');
  assert.equal(game.run('S.realm'),0);
  assert.equal(game.run('S.seclusion.breakthrough.resolved'),true);
  assert.equal(game.run('S.seclusion.breakthrough.attempted'),false);
  game.run('resolveSeclusionBreakthrough()');
  assert.equal(game.run('S.realm'),1);
  assert.equal(game.run('S.seclusion.active'),true);
  assert.equal(game.run('S.seclusion.breakthrough.attempted'),true);
  const milestones=game.run('S.milestones.length'),months=game.run('S.m');
  game.run('seclusionTick();seclusionTick()');
  assert.deepEqual(game.val('[S.milestones.length,S.m]'),[milestones,months]);
  game.run('render()');
  assert.equal(game.el('seclusionAction').textContent,'Xuất quan');
  game.click('bYear');
  assert.equal(game.run('S.seclusion.active'),false);
  assert.equal(game.run('S.seclusion.lastSummary.breakthroughReady'),false);
});

test('Trúc Cơ minor bottleneck takes one month and grants no realm reward',()=>{
  const game=session({realm:1,life:250,qi:959});
  game.run('cult(1)');
  assert.equal(game.run('ProgressiveCultivation.minorBottleneck(S)'),true);
  game.run('render()');
  assert.equal(game.el('seclusionAction').textContent,'Bế quan đột phá');
  game.click('bYear');
  assert.equal(game.run('S.seclusion.breakthrough.required'),1);
  game.run('seclusionTick();render()');
  assert.equal(game.run('S.seclusion.stageCleared'),0);
  game.run('resolveSeclusionBreakthrough();render()');
  assert.equal(game.run('S.seclusion.stageCleared'),1);
  assert.equal(game.run('S.realm'),1);
  assert.equal(game.run('S.milestones.length'),0);
  assert.equal(game.el('cultivationPercent').textContent,'0%');
  assert.equal(game.el('cultivationPrepProgress').value,100);
  game.click('bYear');
  assert.equal(game.run('ProgressiveCultivation.target(S)'),1920);
});

test('pills and Event Engine rewards stop at the next minor bottleneck',()=>{
  const game=session({realm:1,life:250,qi:900,pill:1});
  game.run('eatPill()');
  assert.equal(game.run('S.qi'),960);
  assert.equal(game.run('S.pill'),0);
  game.run('S.qi=900;EventEngine.trigger(S,"general",null,"ee_dao_scroll");EventEngine.choose(S,"study_slow")');
  assert.equal(game.run('S.qi'),960);
  game.run('S.pill=1;render()');
  assert.equal(game.run('S.qi'),960);
  game.run('eatPill()');
  assert.equal(game.run('S.pill'),1);
});

test('interrupting seclusion discards preparation without granting a stage',()=>{
  const game=session({realm:1,life:250,qi:959});
  game.run('cult(1);render()');
  game.click('bYear');
  assert.equal(game.run('S.seclusion.breakthrough.kind'),'minor');
  game.click('bYear');
  assert.equal(game.run('S.seclusion.stageCleared'),0);
  assert.equal(game.run('S.seclusion.breakthrough'),null);
  game.click('bYear');
  game.run('seclusionTick()');
  game.run('resolveSeclusionBreakthrough()');
  assert.equal(game.run('S.seclusion.stageCleared'),1);
});

test('major preparation event offers a slower recovery choice; save resumes one attempt',()=>{
  const game=session({realm:2,life:500,qi:54000,bdp:{2:1},boost:1});
  game.run('Math.random=()=>0');
  game.click('bYear');
  assert.equal(game.run('S.ee.pending'),'ee_breakthrough_preparation');
  assert.equal(game.run("EventEngine.choose(S,'steady').ok"),true);
  assert.equal(game.run('S.m'),195);
  game.run('seclusionTick();save()');
  assert.equal(game.run('S.seclusion.breakthrough.months'),4);
  game.run('S=load();S.evT=1e9;S.pT=1e9;for(let i=0;i<20;i++)seclusionTick()');
  assert.equal(game.run('S.realm'),2);
  assert.equal(game.run('S.seclusion.breakthrough.resolved'),true);
  game.run('resolveSeclusionBreakthrough()');
  assert.equal(game.run('S.realm'),3);
  assert.equal(game.run('S.seclusion.breakthrough.attempted'),true);
  assert.equal(game.run('S.milestones.length'),1);
  game.run('save();S=load();seclusionTick()');
  assert.equal(game.run('S.milestones.length'),1);
});

test('restoring a completed breakthrough timer waits for an explicit attempt once',()=>{
  const game=session({realm:1,life:250,qi:960,seclusion:{v:1,active:true,months:1,stageCleared:0,
    breakthrough:{kind:'minor',months:1,required:1,resolved:false,attempted:false}}});
  assert.equal(game.run('S.seclusion.breakthrough.resolved'),true);
  game.run('seclusionTick()');
  assert.equal(game.run('S.seclusion.stageCleared'),0);
  game.run('resolveSeclusionBreakthrough()');
  assert.equal(game.run('S.seclusion.stageCleared'),1);
  assert.equal(game.run('S.seclusion.breakthrough.attempted'),true);
  game.run('seclusionTick()');
  assert.equal(game.run('S.seclusion.stageCleared'),1);
});

test('failed major breakthrough reports loss and leaves a recovery path',()=>{
  const game=session({qi:1200,bdp:{0:1}});
  game.run('Math.random=()=>.99');game.click('bYear');
  game.run('seclusionTick();seclusionTick();seclusionTick();resolveSeclusionBreakthrough();render()');
  assert.equal(game.run('S.realm'),0);
  assert.equal(game.run('S.fails'),1);
  assert.ok(game.run('S.qi')<1200);
  assert.match(game.run('S.log.map(row=>row.t).join(" ")'),/Mất.*tu vi|đột phá thất bại/i);
  assert.equal(game.el('seclusionAction').textContent,'Xuất quan');
  game.click('bYear');
  assert.equal(game.run('S.seclusion.active'),false);
});
