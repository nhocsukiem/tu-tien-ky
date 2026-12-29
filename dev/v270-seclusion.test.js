'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');
const fs=require('node:fs');
const path=require('node:path');

const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:0,stone:7,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2};
function gameWith(extra={},seed=73){
  const game=loadGame({seed,storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');
  game.run('S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false)');
  return game;
}
const opts=(mode,limitMonths=3,extra={})=>JSON.stringify({mode,limitMonths,...extra});

test('fresh and reincarnated lives normalize vitality cost before death seclusion',()=>{
  const fresh=loadGame({seed:73});
  fresh.run('S=newLife(0,1);S.rolling=false;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false)');
  assert.equal(fresh.run('Seclusion.enter(S,'+opts('death')+')'),true);
  fresh.run('Math.random=()=>.99;seclusionTick()');
  assert.equal(fresh.run('S.seclusion.lifeDamage'),2);
  assert.equal(fresh.run('Seclusion.remainingLifeMonths(S)'),fresh.run('S.life*12-S.m-2'));
  const rebornGame=gameWith();
  rebornGame.run('die();reborn();S.rolling=false;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false)');
  assert.equal(rebornGame.run('Seclusion.enter(S,'+opts('death')+')'),true);
  rebornGame.run('Math.random=()=>.99;seclusionTick();save()');
  assert.equal(rebornGame.run('S.seclusion.lifeDamage'),2);
  assert.equal(rebornGame.run('load().seclusion.lifeDamage'),2);
});

test('configured normal retreat ages one month per month and stops at its chosen duration',()=>{
  const game=gameWith();
  assert.equal(game.run('Seclusion.enter(S,'+opts('normal')+')'),true);
  game.run('seclusionTick();seclusionTick();seclusionTick()');
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.seclusion.months'),3);
  assert.equal(game.run('S.seclusion.lifeDamage'),0);
  assert.equal(game.run('S.seclusion.paused'),true);
  assert.equal(game.run('S.seclusion.stopReason'),'Đã hết thời hạn bế quan.');
  const qi=game.run('S.qi');
  game.run('seclusionTick()');
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.qi'),qi);
  assert.equal(game.run('Seclusion.exit(S)'),true);
  assert.equal(game.run('S.seclusion.lastSummary.qiGain'),qi);
});

test('pill retreat consumes one existing dose, persists configuration and never underflows stock',()=>{
  const game=gameWith({pill:1});
  assert.equal(game.run('Seclusion.enter(S,'+opts('pill',3,{pillId:'qi',pillInterval:1,stop:{pillOut:true}})+')'),true);
  game.run('seclusionTick()');
  assert.equal(game.run('S.pill'),0);
  assert.equal(game.run('S.seclusion.session.pillsUsed'),1);
  game.run('save()');
  assert.equal(game.run('load().seclusion.mode'),'pill');
  assert.equal(game.run('load().seclusion.pillInterval'),1);
  game.run('seclusionTick()');
  assert.equal(game.run('S.m'),193);
  assert.equal(game.run('S.seclusion.paused'),true);
  assert.equal(game.run('S.pill'),0);
});

test('event time reaching the duration cannot consume a pill on an extra tick',()=>{
  const game=gameWith({pill:2});
  game.run('Seclusion.enter(S,'+opts('pill',3,{pillId:'qi',pillInterval:1})+')');
  game.run('seclusionTick()');
  assert.equal(game.run('S.pill'),1);
  game.run('advance(2,false,"quan");Seclusion.progress(S,2,true);S.seclusion.paused=false');
  game.run('seclusionTick()');
  assert.equal(game.run('S.seclusion.months'),3);
  assert.equal(game.run('S.pill'),1);
  assert.equal(game.run('S.seclusion.stopReason'),'Đã hết thời hạn bế quan.');
});

test('refinement uses the existing Đạo Cơ action and has a time cost',()=>{
  const game=gameWith({qi:900});
  const start=game.run('S.daoCo.preparation.purity');
  assert.equal(game.run('Seclusion.enter(S,'+opts('refine',3,{refineTarget:'purity'})+')'),true);
  game.run('seclusionTick();seclusionTick();seclusionTick()');
  assert.equal(game.run('S.m'),195);
  assert.ok(game.run('S.daoCo.preparation.purity')>start);
  assert.equal(game.run('S.qi'),900);
});

test('detox refinement uses the established meditation recovery rate',()=>{
  const game=gameWith({realm:2,life:500});
  game.run('S.danDao.toxicity=50;S.danDao.month=S.m');
  assert.equal(game.run('Seclusion.enter(S,'+opts('refine',3,{refineTarget:'detox'})+')'),true);
  game.run('seclusionTick()');
  assert.equal(game.run('S.m'),193);
  assert.equal(game.run('DanDao.read(S).toxicity'),49.4);
});

test('detox refinement refuses a realm without toxicity and a clean body',()=>{
  const novice=gameWith();
  assert.equal(novice.run('Seclusion.enter(S,'+opts('refine',3,{refineTarget:'detox'})+')'),false);
  const clean=gameWith({realm:2,life:500});
  assert.equal(clean.run('Seclusion.enter(S,'+opts('refine',3,{refineTarget:'detox'})+')'),false);
});

test('life-and-death retreat ages normally, damages vitality and cannot begin with too little life',()=>{
  const game=gameWith();
  assert.equal(game.run('Seclusion.enter(S,'+opts('death',3)+')'),true);
  game.run('Math.random=()=>.99;seclusionTick()');
  assert.equal(game.run('S.m'),193);
  assert.equal(game.run('S.seclusion.lifeDamage'),2);
  assert.equal(game.run('Seclusion.remainingLifeMonths(S)'),120*12-193-2);
  const short=gameWith({m:120*12-11});
  assert.equal(short.run('Seclusion.enter(S,'+opts('death',3)+')'),false);
});

test('life-and-death mode shortens existing breakthrough preparation without changing realm names',()=>{
  const normal=gameWith({qi:1200,bdp:{0:1}});
  const desperate=gameWith({qi:1200,bdp:{0:1}});
  normal.run('Seclusion.enter(S,'+opts('normal',6)+')');
  desperate.run('Seclusion.enter(S,'+opts('death',6)+')');
  assert.equal(normal.run('S.seclusion.breakthrough.required'),3);
  assert.equal(desperate.run('S.seclusion.breakthrough.required'),2);
  assert.equal(desperate.run('REALMS[S.realm]'),normal.run('REALMS[S.realm]'));
});

test('completed life-and-death preparation gives a bounded immediate breakthrough benefit',()=>{
  const game=gameWith({qi:1200,bdp:{0:1}});
  assert.equal(game.run('Seclusion.enter(S,'+opts('death',6)+')'),true);
  game.run('Math.random=()=>.99;seclusionTick();seclusionTick()');
  assert.equal(game.run('S.seclusion.breakthrough.resolved'),true);
  assert.equal(game.run('Seclusion.breakthroughBonus(S)'),.05);
  const base=game.run('DanDao.breakthroughChance(S)');
  assert.ok(base<.95);
  game.run('Math.random=()=>'+(base+.025));
  game.run('resolveSeclusionBreakthrough()');
  assert.equal(game.run('S.realm'),1);
  assert.equal(game.run('Seclusion.breakthroughBonus(S)'),0);
});

test('exit summary records realm, quality and resource changes after a breakthrough',()=>{
  const game=gameWith({qi:1200,bdp:{0:1}});
  game.run('Seclusion.enter(S,'+opts('normal',6)+')');
  game.run('Math.random=()=>.99;seclusionTick();seclusionTick();seclusionTick()');
  game.run('Math.random=()=>0;resolveSeclusionBreakthrough();Seclusion.exit(S)');
  const summary=game.val('S.seclusion.lastSummary');
  assert.equal(summary.realmFrom,0);
  assert.equal(summary.realmTo,1);
  assert.equal(summary.resourceChange.breakthroughPills,-1);
  assert.equal(summary.endAge-summary.startAge,summary.months);
  assert.equal(typeof summary.quality,'string');
});

test('simulation speed settings do not change seeded gameplay after the same three ticks',()=>{
  const outcomes=[];
  for(const speed of [1,2,5]){
    const game=gameWith({},73);
    game.run('Seclusion.enter(S,'+opts('normal',3,{speed})+')');
    game.run('seclusionTick();seclusionTick();seclusionTick()');
    outcomes.push(game.val('({m:S.m,qi:S.qi,life:S.life,damage:S.seclusion.lifeDamage,events:S.seclusion.session.events})'));
  }
  assert.deepEqual(outcomes[0],outcomes[1]);
  assert.deepEqual(outcomes[1],outcomes[2]);
});

test('world developments occur once per calendar threshold and appear in exit summary',()=>{
  const game=gameWith();
  game.run('Seclusion.enter(S,'+opts('normal',60)+');WorldEngine.advanceSeclusion(S,S.m)');
  game.run('advance(36,false,"quan")');
  assert.equal(game.run('S.world.progress.retreatWorld.pending.length'),1);
  game.run('save()');
  assert.equal(game.run('load().world.progress.retreatWorld.pending.length'),1);
  game.run('WorldEngine.advanceSeclusion(S,S.m);Seclusion.exit(S)');
  assert.equal(game.run('S.seclusion.lastSummary.world.length'),1);
  assert.equal(game.run('S.world.progress.retreatWorld.pending.length'),0);
  game.run('advance(120,false,"cultivation");Seclusion.enter(S,'+opts('normal',60)+');advance(1,false,"quan")');
  assert.equal(game.run('S.world.progress.retreatWorld.pending.length'),0);
});

test('a short-lived world opportunity from retreat opens once at its existing location',()=>{
  const game=gameWith();
  game.run("WorldEngine.enter(S,'location:coctu');Seclusion.enter(S,"+opts('normal',60)+");WorldEngine.advanceSeclusion(S,S.m)");
  game.run('S.world.progress.retreatWorld.serial=2;S.world.progress.retreatWorld.nextMonth=S.m+1;advance(1,false,"quan");Seclusion.exit(S)');
  const eligible="EventEngine.isEventEligible(EventEngine.get('ee_world_retreat_secret'),S,'explore',{locationId:'location:coctu',actionId:'action:coctu-explore'})";
  game.run('EventEngine.setEnabled(true);save();S=load()');
  assert.equal(game.run(eligible),true);
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_world_retreat_secret'),S,'explore',{locationId:'location:sonmon',actionId:'action:sonmon-seek'})"),false);
  assert.equal(game.run("EventEngine.trigger(S,'explore',{locationId:'location:coctu',actionId:'action:coctu-explore'},'ee_world_retreat_secret')?.id"),'ee_world_retreat_secret');
  assert.equal(game.run("EventEngine.choose(S,'observe').ok"),true);
  assert.equal(game.run(eligible),false);
  game.run('save();S=load()');
  assert.equal(game.run(eligible),false);
  const expired=gameWith();
  expired.run("WorldEngine.enter(S,'location:coctu');Seclusion.enter(S,"+opts('normal',60)+");WorldEngine.advanceSeclusion(S,S.m)");
  expired.run('S.world.progress.retreatWorld.serial=2;S.world.progress.retreatWorld.nextMonth=S.m+1;advance(1,false,"quan");Seclusion.exit(S);advance(37,false,"cultivation");EventEngine.setEnabled(true)');
  assert.equal(expired.run(eligible),false);
});

test('seclusion event catalogue includes all twenty-four new distinct encounters',()=>{
  const game=gameWith();
  const ids=game.val("EventEngine.list().filter(e=>e.id.startsWith('ee_seclusion_v27_')).map(e=>e.id)");
  assert.equal(ids.length,24);
  assert.equal(new Set(ids).size,24);
  assert.equal(game.run("EventEngine.get('ee_seclusion_v27_toxic_burst').choices.length"),3);
});

test('negative life-and-death event consumes vitality once and survives save',()=>{
  const game=gameWith();
  game.run('EventEngine.setEnabled(true);Seclusion.enter(S,'+opts('death',3)+')');
  assert.equal(game.run("EventEngine.trigger(S,'quan',null,'ee_seclusion_v27_vitality')?.id"),
    'ee_seclusion_v27_vitality');
  assert.equal(game.run("EventEngine.choose(S,'endure').ok"),true);
  assert.equal(game.run('S.seclusion.lifeDamage'),6);
  assert.equal(game.run("EventEngine.choose(S,'endure').ok"),false);
  game.run('save()');
  assert.equal(game.run('load().seclusion.lifeDamage'),6);
});

test('exit receipt records foundation deltas and restores without duplicating world news',()=>{
  const game=gameWith({qi:900});
  assert.equal(game.run('Seclusion.enter(S,'+opts('refine',3,{refineTarget:'purity'})+')'),true);
  const start=game.run('S.daoCo.preparation.purity');
  game.run('seclusionTick();seclusionTick();seclusionTick()');
  assert.equal(game.run('Seclusion.exit(S)'),true);
  const summary=game.val('S.seclusion.lastSummary');
  assert.equal(summary.purityChange,game.run('S.daoCo.preparation.purity')-start);
  assert.equal(summary.foundationChange.instability,0);
  assert.equal(summary.months,3);
  game.run('save();S=load()');
  assert.deepEqual(game.val('S.seclusion.lastSummary'),summary);
});

test('existing breakthrough quality and toxin chance react to preparation without changing grade order',()=>{
  const game=gameWith({realm:1,life:250,qi:1920,bdp:{1:1}});
  const before=game.val('DaoCo.predict(S)');
  game.run('S.daoCo.preparation.purity=90;S.daoCo.preparation.compression=90;S.daoCo.preparation.meridians=90');
  const after=game.val('DaoCo.predict(S)');
  assert.ok(after.grade>=before.grade);
  assert.ok(after.grade<=9);
  const clean=game.run('DanDao.breakthroughChance(S)');
  game.run('S.danDao.toxicity=80;S.danDao.month=S.m');
  assert.ok(game.run('DanDao.breakthroughChance(S)')<clean);
});

test('supported historical saves gain safe seclusion defaults without losing core fields',()=>{
  const fixtures=require('./fixtures/index.json').filter(row=>row.expect.loaded===true);
  for(const row of fixtures){
    const content=fs.readFileSync(path.join(__dirname,'fixtures',row.file),'utf8');
    const game=loadGame({storage:{[row.key]:content},seed:270});
    const loaded=game.val('(()=>{S=load();return {realm:S.realm,name:S.name,mode:S.seclusion.mode,active:S.seclusion.active,v:S.seclusion.v}})()');
    assert.equal(loaded.v,1,row.id);
    assert.equal(loaded.mode,'normal',row.id);
    for(const field of ['realm','name'])if(row.expect.fields?.[field]!==undefined)
      assert.equal(loaded[field],row.expect.fields[field],row.id+' '+field);
    game.run('save();S=load()');
    assert.equal(game.run('S.seclusion.v'),1,row.id+' roundtrip');
  }
});
