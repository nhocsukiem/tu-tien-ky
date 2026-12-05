'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');
const key='tutien_save_v2';
const make=(realm=0)=>{const game=loadGame({seed:9});game.run('S.rolling=false;S.paused=true;S.evT=1e9;S.pT=1e9;S.realm='+realm+';S.life=5000;DaoCo.restore(S)');return game};
const set=(game,p,c,m,u)=>game.run(`Object.assign(S.daoCo.preparation,{purity:${p},compression:${c},meridians:${m},instability:${u}})`);
const predicted=game=>game.val('DaoCo.predict(S)');

test('every Kim Đan threshold has inclusive lower bound and ±1 boundary',()=>{
  const game=make(1);
  for(const [index,threshold] of [45,52,59,66,73,80,87,94].entries()){
    for(const delta of [-1,0,1]){
      // With P=C=M=value and U=0, Q equals value.
      set(game,threshold+delta,threshold+delta,threshold+delta,0);
      assert.equal(predicted(game).grade,index+1+(delta>=0?1:0),threshold+' '+delta);
    }
  }
  game.run("S.daoCo.quality.trucCo='dia'");
  set(game,43,43,43,0);
  assert.equal(predicted(game).grade,2);
  game.run("S.daoCo.quality.trucCo='thien'");
  set(game,90,90,90,0);
  assert.equal(predicted(game).grade,9);
});
test('Trúc Cơ and Nguyên Anh hard requirements, score limits and instability',()=>{
  const game=make(0);
  set(game,100,100,100,0);
  assert.equal(predicted(game).grade,'thien');
  for(const [p,c,m,u] of [[84,100,100,0],[100,79,100,0],[100,100,79,0],[100,100,100,13]])
    {set(game,p,c,m,u);assert.notEqual(predicted(game).grade,'thien')}
  set(game,60,60,60,0);assert.equal(predicted(game).grade,'dia');
  set(game,59,59,59,0);assert.equal(predicted(game).grade,'pham');
  set(game,100,100,100,39);assert.equal(predicted(game).grade,'dia');
  set(game,100,100,100,40);assert.equal(predicted(game).grade,'pham');
  game.run('S.realm=2;DaoCo.restore(S)');
  set(game,100,100,100,0);assert.equal(predicted(game).grade,'tuPhu');
  for(const [p,c,m,u] of [[84,100,100,0],[100,79,100,0],[100,100,79,0],[100,100,100,13]])
    {set(game,p,c,m,u);assert.notEqual(predicted(game).grade,'tuPhu')}
  set(game,65,65,65,0);assert.equal(predicted(game).grade,'chan');
  set(game,64,64,64,0);assert.equal(predicted(game).grade,'nguy');
  set(game,100,100,100,39);assert.equal(predicted(game).grade,'chan');
  set(game,100,100,100,40);assert.equal(predicted(game).grade,'nguy');
  game.run('S.daoCo.quality.kimDan=9');
  set(game,86,86,86,0);assert.equal(predicted(game).grade,'tuPhu');
});
test('success commits each milestone once; failure keeps preparation and old failure rules',()=>{
  const game=make();
  game.run('S.qi=need();S.bdp={0:1,1:1,2:1};S.boost=1');
  set(game,100,100,100,0);
  game.ctx.Math.random=()=>0;
  game.run('breakthrough()');
  assert.equal(game.run('S.realm'),1);
  assert.equal(game.run('S.daoCo.quality.trucCo'),'thien');
  assert.equal(game.run('S.daoCo.preparation.purity'),40);
  assert.equal(game.run('S.life'),5130);
  game.run('S.qi=need();S.boost=1');
  set(game,100,100,100,0);
  game.ctx.Math.random=()=>.99;
  const before=game.val('S.daoCo');
  game.run('breakthrough()');
  assert.equal(game.run('S.realm'),1);
  assert.deepEqual(game.val('S.daoCo'),before);
  assert.equal(game.run('S.fails'),1);
  assert.equal(game.run('S.bdp[1]'),0);
  game.run('S.bdp[1]=1;S.qi=need();S.boost=1');
  game.ctx.Math.random=()=>0;
  game.run('breakthrough()');
  assert.equal(game.run('S.daoCo.quality.kimDan'),9);
  game.run('S.qi=need();S.boost=1');
  set(game,100,100,100,0);
  game.run('breakthrough()');
  assert.equal(game.run('S.daoCo.quality.nguyenAnh'),'tuPhu');
  assert.equal(game.run('S.daoCo.preparation'),null);
  assert.equal(game.run('DaoCo.commit(S,DaoCo.predict(S))'),false);
});
test('approved diminishing bonus, all cultivation previews and save/rebirth',()=>{
  const game=make(3);
  game.run("S.daoCo.quality={trucCo:'thien',kimDan:9,nguyenAnh:'tuPhu'}");
  assert.equal(game.run('DaoCo.bonus(S)'),.10);
  for(const activity of ['cultivation','quan','meditate']){
    const boosted=game.run("cultivationGain(12,'"+activity+"')");
    game.run('S.daoCo.quality={}');
    const base=game.run("cultivationGain(12,'"+activity+"')");
    assert.ok(Math.abs(boosted/base-1.10)<1e-12,activity);
    game.run("S.daoCo.quality={trucCo:'thien',kimDan:9,nguyenAnh:'tuPhu'}");
  }
  const preview=game.run("monthsUntilFull(60,'quan')");
  assert.equal(preview>=1,true);
  assert.equal(game.run('save()'),true);
  const saved=JSON.parse(game.storage.get(key));
  assert.equal(saved.daoCo.quality.nguyenAnh,'tuPhu');
  game.run('S=load()');
  assert.equal(game.run('DaoCo.bonus(S)'),.10);
  game.run("S.name='An';reborn()");
  assert.equal(game.run('DaoCo.bonus(S)'),0);
  assert.deepEqual(game.val('S.daoCo.quality'),{});
});
test('all approved grades are reachable with preparation actions alone',()=>{
  const game=make(),seen=[new Set(),new Set(),new Set()];
  for(let realm=0;realm<=2;realm++){
    game.run('S.realm='+realm+';DaoCo.restore(S)');
    for(const p of [40,55,70,85,100])
      for(const c of [0,20,40,60,80,100])
        for(const m of [35,50,65,80,95,100]){
          if(c>0&&p<55)continue;
          set(game,p,c,m,0);
          seen[realm].add(predicted(game).grade);
        }
  }
  assert.deepEqual([...seen[0]].sort(),['dia','pham','thien']);
  assert.deepEqual([...seen[1]].sort(),[1,2,3,4,5,6,7,8,9]);
  assert.deepEqual([...seen[2]].sort(),['chan','nguy','tuPhu']);
  // From defaults, these actions attain the maximum without a future event.
  const attempt=make();
  attempt.run('S.qi=need();S.life=5000');
  for(const id of ['purity','purity','purity','purity','compression','compression','compression',
    'compression','compression','stability','stability','stability','meridians','meridians',
    'meridians','meridians','meridians'])
    assert.equal(attempt.run("prepareDaoCo('"+id+"')"),true,id);
  assert.equal(predicted(attempt).grade,'thien');
});
test('prediction and quality commit consume no RNG; breakthrough retains one draw',()=>{
  const game=make();
  game.run('S.qi=need();S.bdp={0:1}');
  set(game,100,100,100,0);
  let draws=0;
  game.ctx.Math.random=()=>{draws++;return 0};
  for(let i=0;i<5;i++)predicted(game);
  assert.equal(draws,0);
  game.run('breakthrough()');
  assert.equal(draws,1);
  assert.equal(game.run('S.daoCo.quality.trucCo'),'thien');
  game.run('save()');
  assert.equal(draws,1);
  game.run('S=load()');
  assert.equal(game.run('S.daoCo.quality.trucCo'),'thien');
});
