'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:0,stone:7,life:250,realm:1,log:[],name:'An',paused:true,mult:1.2};
function session(extra={}){
  const game=loadGame({seed:73,storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');
  game.run('S.evT=1e9;S.pT=1e9');
  return game;
}

test('nine Trúc Cơ progress bands activate mechanics at the requested thresholds',()=>{
  const game=session();
  assert.deepEqual(game.val('[0,1,2,3,4,5,6,7,8,9].map(n=>{S.seclusion.stageCleared=Math.min(8,n);S.qi=need()*n/9;return ProgressiveCultivation.stage(S)})'),
    [1,2,3,4,5,6,7,8,9,9]);
  game.run('S.realm=0');
  assert.deepEqual(game.val('[ProgressiveCultivation.stage(S),ProgressiveCultivation.toxicity(S),ProgressiveCultivation.daoHeart(S)]'),[null,false,false]);
  game.run('S.realm=2');
  assert.deepEqual(game.val('[ProgressiveCultivation.stage(S),ProgressiveCultivation.purification(S),ProgressiveCultivation.innerDemon(S)]'),[null,true,true]);
});

test('Luyện Khí does not gain pill toxicity or seclusion mental penalties',()=>{
  const game=session({realm:0,life:120});
  game.run('S.pill=1;S.qi=0;eatPill();Seclusion.enter(S);Seclusion.progress(S,12);render()');
  assert.equal(game.run('S.danDao.toxicity'),0);
  assert.equal(game.run('S.seclusion.instability'),0);
  assert.equal(game.run('Seclusion.riskChance(S)'),0);
  assert.equal(game.el('progressiveInfo').hidden,true);
  assert.equal(game.run("EventEngine.trigger(S,'cultivation',null,'ee_cult_demon_interference')"),null);
});

test('older seclusion saves retain their data without early mental penalties',()=>{
  const game=session({realm:0,life:120,seclusion:{v:1,active:false,months:24,instability:80,foundationAwards:[0,0,0]}});
  assert.equal(game.run('S.seclusion.instability'),80);
  assert.equal(game.run('Seclusion.riskChance(S)'),0);
  game.run('Seclusion.enter(S)');
  assert.equal(game.run('Seclusion.bonus(S)'),game.run('Seclusion.rules.bonusCalm'));
  game.run('save();S=load()');
  assert.equal(game.run('S.seclusion.instability'),80);
});

test('toxicity accumulates at steps 1–3, then cultivation and seclusion purify it from step 4',()=>{
  const game=session();
  game.run('S.pill=1;eatPill()');
  const first=game.run('S.danDao.toxicity');
  assert.ok(first>0);
  game.run("advance(12,false,'cultivation')");
  assert.equal(game.run('S.danDao.toxicity'),first);
  game.run('S.seclusion.stageCleared=3;S.qi=need()/3;render()');
  assert.equal(game.run('ProgressiveCultivation.stage(S)'),4);
  game.run("advance(12,false,'cultivation')");
  const afterCultivation=game.run('S.danDao.toxicity');
  assert.ok(afterCultivation<first);
  game.run("advance(12,false,'quan')");
  assert.ok(game.run('S.danDao.toxicity')<afterCultivation);
  game.run('render()');game.click('ddOpen');
  assert.equal(game.el('ddToxicityCard').hidden,false);
});

test('Dao Heart and Inner Demon choices unlock progressively and preserve recovery paths',()=>{
  const game=session();
  game.run('S.seclusion.stageCleared=6;S.qi=need()*6/9;Seclusion.enter(S);Seclusion.progress(S,12);render()');
  assert.equal(game.run('ProgressiveCultivation.stage(S)'),7);
  assert.ok(game.run('S.seclusion.instability')>0);
  assert.equal(game.run('Seclusion.riskChance(S)'),0);
  assert.equal(game.run("EventEngine.trigger(S,'cultivation',null,'ee_cult_demon_interference')"),null);
  game.run('S.seclusion.stageCleared=7;S.seclusion.instability=60;S.qi=need()*7/9;render()');
  assert.equal(game.run('ProgressiveCultivation.stage(S)'),8);
  assert.ok(game.run('Seclusion.riskChance(S)')>0);
  assert.equal(game.run("EventEngine.trigger(S,'quan',null,'ee_seclusion_qi_deviation')?.id"),'ee_seclusion_qi_deviation');
  assert.equal(game.run("EventEngine.choose(S,'stabilize_exit').ok"),true);
  assert.ok(game.run('S.seclusion.instability')<60);
  assert.equal(game.run('S.seclusion.active'),false);
});

test('Inner Demon events offer a safe choice and respect cooldowns',()=>{
  const game=session();
  game.run('S.seclusion.stageCleared=7;S.qi=need()*7/9');
  assert.equal(game.run("EventEngine.trigger(S,'cultivation',null,'ee_cult_demon_interference')?.id"),'ee_cult_demon_interference');
  const choices=game.val("EventEngine.getChoicesFor(EventEngine.get('ee_cult_demon_interference'),S).map(choice=>choice.id)");
  assert.ok(choices.includes('avoid'));
  assert.equal(game.run("EventEngine.choose(S,'avoid').ok"),true);
  assert.equal(game.run("EventEngine.trigger(S,'cultivation',null,'ee_cult_demon_interference')"),null);
});

test('step 9 shows qualitative preparation without altering breakthrough chance or quality',()=>{
  const game=session();
  game.run('S.seclusion.stageCleared=8;S.qi=need()*8/9;S.danDao.toxicity=55;S.seclusion.instability=45;render()');
  assert.equal(game.run('ProgressiveCultivation.stage(S)'),9);
  assert.match(game.el('brkHint').textContent,/Chuẩn bị kết đan/);
  assert.match(game.el('brkHint').textContent,/đan độc/);
  assert.match(game.el('brkHint').textContent,/đạo tâm/);
  const before=game.val('[DanDao.breakthroughChance(S),DaoCo.predict(S).name]');
  game.run('save();S=load()');
  assert.deepEqual(game.val('[DanDao.breakthroughChance(S),DaoCo.predict(S).name]'),before);
  assert.equal(game.run('S.danDao.toxicity'),55);
  assert.equal(game.run('S.seclusion.instability'),45);
});
