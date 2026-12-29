'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:0,stone:7,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2};
function session(extra={},seed=73){
  const game=loadGame({seed,storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');
  game.run('S.evT=1e9;S.pT=1e9');
  return game;
}

test('legacy saves receive a bounded seclusion state and keep original cultivation rate',()=>{
  const game=session();
  assert.deepEqual(game.val('S.seclusion'),{
    v:1,active:false,months:0,instability:0,foundationAwards:[0,0,0],stageCleared:0,breakthrough:null,
    mode:'normal',limitMonths:null,durationKind:'condition',stop:{full:false,lowLife:true,pillOut:false,toxicity:true,injury:true,breakthrough:true},
    pillId:null,pillInterval:12,refineTarget:'purity',speed:1,paused:false,stopReason:null,
    lifeDamage:0,session:null,lastSummary:null
  });
  assert.equal(game.run("cultivationGain(1,'cultivation')"),game.run("gain()*(1+DaoCo.bonus(S))"));
  assert.equal(game.run('load().seclusion.active'),false);
});

test('cave presentation follows the current location without changing cultivation balance',()=>{
  const game=session();
  game.click('bYear');
  const baseBonus=game.run('Seclusion.bonus(S)');
  const ranks=game.val("['location:loirung','location:coctu','location:sonmon','location:vanhai','location:quantinh'].map(id=>Seclusion.caveFor({world:{currentLocationId:id}}).rank)");
  assert.deepEqual(ranks,['Phàm','Hoàng','Huyền','Địa','Thiên']);
  for(const id of ['location:loirung','location:coctu','location:sonmon','location:vanhai','location:quantinh']){
    game.run(`S.world.currentLocationId=${JSON.stringify(id)}`);
    assert.equal(game.run('Seclusion.bonus(S)'),baseBonus);
  }
  assert.equal(game.run('Seclusion.caveFor({}).rank'),'Phàm');
});

test('entry costs no time, one shared timer advances age and qi, and voluntary exit stops it',()=>{
  const game=session();
  const before=game.val('({m:S.m,qi:S.qi})');
  game.click('bYear');
  assert.equal(game.run('S.seclusion.active'),true);
  assert.deepEqual(game.val('({m:S.m,qi:S.qi})'),before);
  assert.equal(game.el('seclusionAction').textContent,'Xuất quan');
  assert.equal(game.el('bCult'),null);
  assert.equal(game.el('bAuto').disabled,true);
  assert.equal(game.run('ScreenManager.navigate("world")'),false);
  const count=game.pendingTimers();
  game.run('startAuto();startAuto()');
  assert.equal(game.pendingTimers(),count);
  game.advance(300);
  assert.equal(game.run('S.m'),193);
  assert.ok(game.run('S.qi')>before.qi);
  assert.equal(game.run('S.seclusion.months'),1);
  assert.equal(game.run('load().seclusion.active'),true);
  game.click('bYear');
  assert.equal(game.run('S.seclusion.active'),false);
  const month=game.run('S.m');
  game.advance(1200);
  assert.equal(game.run('S.m'),month);
});

test('a critical event blocks exit and its exit choice releases seclusion',()=>{
  const game=session();
  game.click('bYear');
  game.run("S.ee.pending='ee_closed_plateau';S.ee.pendingActivity='quan';render()");
  assert.equal(game.el('bYear').disabled,true);
  assert.equal(game.run('Seclusion.exit(S)'),false);
  assert.equal(game.run("EventEngine.choose(S,'exit').ok"),true);
  assert.equal(game.run('S.seclusion.active'),false);
  assert.equal(game.run('S.seclusion.lastSummary.months'),0);
});

test('seclusion draws only seclusion events and defers ordinary passive events until exit',()=>{
  const game=session();
  game.click('bYear');
  game.run('S.evT=1;S.pT=1');
  const prior=game.run('S.log.length');
  game.run('seclusionTick()');
  const eventId=game.run('S.ee.pending');
  assert.ok(eventId);
  assert.equal(game.run('EventEngine.get(S.ee.pending).activity'),'quan');
  assert.equal(game.run('S.pT'),0);
  assert.equal(game.run('S.passiveCooldowns&&Object.keys(S.passiveCooldowns).length||0'),0);
  assert.equal(game.run('S.log.length'),prior);
  game.run('EventEngine.clearPending(S);render()');
  assert.equal(game.run("EventEngine.selectNextEvent(S,'quan',null,'ee_dao_scroll')"),null);
  game.click('bYear');
  game.run('advance(1,false,\'cultivation\')');
  assert.ok(game.run('S.passiveCooldowns&&Object.keys(S.passiveCooldowns).length')>0);
});

test('legacy event mode cannot inject an ordinary event during seclusion',()=>{
  const game=session();
  game.click('bYear');
  game.run('EventEngine.setEnabled(false);S.evT=0;S.pT=1;seclusionTick()');
  assert.ok(game.run('S.ev')==null);
  assert.ok(game.run('S.ee.pending')==null);
  assert.equal(game.run('S.pT'),0);
});

test('reload restores one seclusion timer and repeated controls never duplicate gains',()=>{
  const game=session();
  game.click('bYear');
  const timers=game.pendingTimers();
  game.run('startAuto();startAuto();save()');
  assert.equal(game.pendingTimers(),timers);
  game.run('stopAuto();S=load();render();startAuto();startAuto()');
  assert.equal(game.pendingTimers(),timers);
  const before=game.val('({m:S.m,qi:S.qi})');
  game.advance(300);
  assert.equal(game.run('S.m'),before.m+1);
  assert.ok(game.run('S.qi')>before.qi);
  game.click('bYear');
  assert.equal(game.run('S.seclusion.active'),false);
  assert.equal(game.run('auto'),null);
});

test('full qi stops gains while indefinite seclusion continues until voluntary exit',()=>{
  const game=session();
  game.run('S.qi=need()-1;render()');
  game.click('bYear');
  game.advance(300);
  assert.equal(game.run('S.qi'),game.run('need()'));
  assert.equal(game.run('S.seclusion.active'),true);
  const month=game.run('S.m');
  game.advance(1200);
  assert.ok(game.run('S.m')>month);
  assert.equal(game.run('S.qi'),game.run('need()'));
  game.click('bYear');
  const exited=game.run('S.m');
  game.advance(1200);
  assert.equal(game.run('S.m'),exited);
});

test('a full-Qi cultivator may start seclusion without a fixed duration',()=>{
  const game=session({qi:1200,bdp:{0:1}});
  assert.equal(game.el('bYear').disabled,false);
  game.click('bYear');
  assert.equal(game.run('S.seclusion.active'),true);
  const month=game.run('S.m');
  game.run('seclusionTick()');
  assert.ok(game.run('S.m')>month);
  assert.equal(game.run('S.qi'),1200);
});

test('the ready-to-breakthrough cultivation hint opens seclusion',()=>{
  const game=session({qi:1200,bdp:{0:1},insightRealm:0});
  assert.equal(game.run('canBreak()'),true);
  assert.equal(game.el('nextAction').dataset.target,'prepareBreakthrough');
  game.click('nextAction');
  assert.equal(game.run('S.seclusion.active'),true);
});

test('one life-and-death month consumes three months of remaining lifespan in total',()=>{
  const game=session();
  assert.equal(game.run("Seclusion.enter(S,{mode:'death',limitMonths:1})"),true);
  const before=game.val('({age:S.m,remaining:Seclusion.remainingLifeMonths(S)})');
  game.run('seclusionTick()');
  assert.equal(game.run('S.m')-before.age,1);
  assert.equal(game.run('S.seclusion.lifeDamage'),2);
  assert.equal(before.remaining-game.run('Seclusion.remainingLifeMonths(S)'),3);
});

test('seclusion consumes the last lifespan month and reincarnation starts outside seclusion',()=>{
  const game=session({m:120*12-1,life:120,qi:100});
  game.click('bYear');
  game.run('seclusionTick()');
  assert.equal(game.run('S.dead'),true);
  assert.equal(game.run('S.m'),120*12);
  assert.equal(game.run('S.seclusion.active'),false);
  assert.equal(game.run('canAuto()'),false,JSON.stringify(game.val('S.seclusion.breakthrough')));
  game.run('reborn()');
  assert.equal(game.run('S.gen'),2);
  assert.equal(game.run('S.seclusion.active'),false);
  assert.equal(game.run('S.seclusion.months'),0);
});

test('full qi without insight opens an ordinary retreat with a three-year fallback',()=>{
  const game=session({realm:3,qi:324000,life:1000});
  assert.equal(game.run('needsInsight(S)'),true);
  assert.equal(game.el('bInsight').hidden,false);
  assert.equal(game.run("Seclusion.enter(S,{mode:'death'})"),false);
  const before=game.run('S.m');
  game.click('bYear');
  assert.equal(game.run('S.seclusion.active'),true);
  assert.equal(game.run('load().seclusion.active'),true);
  assert.equal(game.run('S.seclusion.breakthrough'),null);
  game.run('EventEngine.setEnabled(false);Math.random=()=>.99;S.evT=1e9;S.pT=1e9');
  game.run('for(let i=0;i<24;i++)seclusionTick()');
  assert.equal(game.run('S.m'),before+24);
  assert.equal(game.run('S.qi'),324000);
  assert.equal(game.run('S.insightRealm'),undefined);
  assert.equal(game.run('S.seclusion.active'),true);
  assert.equal(game.run('S.seclusion.stopReason'),null);
  game.run('for(let i=0;i<12;i++)seclusionTick()');
  assert.equal(game.run('S.m'),before+36);
  assert.equal(game.run('S.insightRealm'),3);
  assert.equal(game.run('canBreak()'),false);
  assert.equal(game.run('canAuto()'),false);
  game.run('EventEngine.clearPending(S)');
  assert.equal(game.run('Seclusion.exit(S)'),true);
  assert.equal(game.run('S.seclusion.active'),false);
});

test('missing major breakthrough prerequisites block normal and death preparation without advancing time',()=>{
  const game=session({qi:1200});
  const before=game.run('S.m');
  for(const mode of ['normal','death']){
    assert.equal(game.run('Seclusion.enter(S,{mode:'+JSON.stringify(mode)+'})'),false);
    assert.equal(game.run('S.seclusion.active'),false);
    assert.equal(game.run('S.m'),before);
  }
});

test('full cultivation allows ordinary refinement without creating a breakthrough attempt',()=>{
  const game=session({qi:1200});
  const before=game.run('S.m');
  assert.equal(game.run("Seclusion.enter(S,{mode:'refine',refineTarget:'purity',limitMonths:3})"),true);
  assert.equal(game.run('S.seclusion.breakthrough'),null);
  assert.equal(game.run('resolveSeclusionBreakthrough()'),false);
  assert.equal(game.run('S.m'),before);
});

test('qi deviation offers a safe exit and costly continuation without duplicate rewards',()=>{
  const game=session({realm:1,qi:7000,life:250});
  game.click('bYear');
  game.run('S.seclusion.instability=60');
  assert.equal(game.run("EventEngine.trigger(S,'quan',null,'ee_seclusion_qi_deviation')?.id"),'ee_seclusion_qi_deviation');
  const qi=game.run('S.qi'),month=game.run('S.m');
  const details=game.val("EventEngine.getChoicesFor(EventEngine.get('ee_seclusion_qi_deviation'),S).map(c=>c.details.join(' '))");
  assert.ok(details.some(text=>text.includes('Xuất quan')));
  assert.equal(game.run("EventEngine.choose(S,'stabilize_exit').ok"),true);
  assert.equal(game.run('S.seclusion.active'),false);
  assert.equal(game.run('S.m'),month+1);
  assert.equal(game.run('S.seclusion.lastSummary.months'),1);
  assert.ok(game.run('S.qi')<qi);
  assert.equal(game.run('S.seclusion.instability'),32.45);
  assert.equal(game.run("EventEngine.choose(S,'stabilize_exit').ok"),false);
});

test('failed forced circulation creates a temporary inner demon without altering breakthrough failures',()=>{
  const game=session({realm:1,qi:7000,life:250});
  game.click('bYear');
  game.run('S.seclusion.instability=60;Math.random=()=>.99');
  game.run("EventEngine.trigger(S,'quan',null,'ee_seclusion_qi_deviation')");
  const qi=game.run('S.qi');
  assert.equal(game.run("EventEngine.choose(S,'force').ok"),true);
  assert.equal(game.run('S.seclusion.active'),true);
  assert.equal(game.run('S.fails||0'),0);
  assert.equal(game.run('S.demon||0'),0);
  assert.equal(game.run('S.hurt'),1);
  assert.ok(game.run('S.qi')<qi);
  assert.equal(game.run("EventEngine.statusRows(S).some(row=>row.id==='inner_demon_seclusion')"),true);
});

test('foundation and enlightenment awards are capped and persist across saves',()=>{
  const game=session({qi:970});
  game.click('bYear');
  game.run('Math.random=()=>0');
  game.run('Seclusion.progress(S,12);Seclusion.progress(S,12);Seclusion.progress(S,12)');
  assert.equal(game.run('S.seclusion.foundationAwards[0]'),2);
  game.run('save()');
  assert.equal(game.run('load().seclusion.foundationAwards[0]'),2);
  const prep=game.run('S.daoCo.preparation.purity');
  game.run('Seclusion.progress(S,12)');
  assert.equal(game.run('S.daoCo.preparation.purity'),prep);
  game.run('S.realm=3;S.qi=need()*.8;S.insightRealm=-1;S.seclusion.months=0;S.seclusion.instability=0');
  game.run('Seclusion.progress(S,12)');
  assert.equal(game.run('S.insightRealm'),3);
});

test('balance simulation bounds gain, risk and foundation rewards over long seclusion',()=>{
  for(const seed of [1,7,19,73,101]){
    const game=session({life:300},seed);
    game.run('EventEngine.setEnabled(false);S.evT=1e9;S.pT=1e9');
    const ordinary=game.run("cultivationGain(1,'cultivation')");
    game.click('bYear');
    const start=game.run('S.m');
    for(let i=0;i<200;i++){
      if(!game.run('S.seclusion.active'))break;
      game.run('seclusionTick()');
    }
    const result=game.val('({m:S.m,qi:S.qi,instability:S.seclusion.instability,awards:S.seclusion.foundationAwards[0],active:S.seclusion.active})');
    assert.ok(result.m>start&&result.m<=start+200);
    assert.ok(result.qi>0&&result.qi<=game.run('need()'));
    assert.ok(result.instability>=0&&result.instability<=100);
    assert.ok(result.awards<=2);
    assert.ok(result.qi<=ordinary*(result.m-start)*1.12+1);
    assert.ok(result.qi>=ordinary*(result.m-start)*.95-1);
  }
});

test('deterministic passive and seclusion paths reach the first breakthrough cap before lifespan',()=>{
  for(const mult of [.6,1.2,2,2.2])for(const seed of [1,7,19,73,101]){
    for(const secluded of [false,true]){
      const game=session({mult,life:120},seed);
      game.run('EventEngine.setEnabled(false);S.evT=1e9;S.pT=1e9');
      if(secluded)game.click('bYear');
      let steps=0;
      while(game.run('S.qi<need()&&!S.dead')&&steps++<1500){
        game.run(secluded?'seclusionTick()':"cult(monthsUntilFull(STEP(),'cultivation'))");
      }
      assert.ok(steps<1500,`stalled: ${mult}/${seed}/${secluded}`);
      assert.equal(game.run('S.dead'),false);
      assert.equal(game.run('S.qi'),game.run('need()'));
      assert.ok(game.run('S.m')<game.run('S.life*12'));
    }
  }
});
