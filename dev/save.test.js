'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

function session(raw){
  let pending=null;
  const elements=new Map(), listeners={};
  function element(id){
    if(!elements.has(id))elements.set(id,{value:'',hidden:id==='cf',dataset:{},style:{setProperty(){}},
      classList:{add(){},toggle(){}},replaceChildren(){},setAttribute(k,v){this[k]=v},appendChild(){},prepend(){},append(){},removeAttribute(attr){delete this[attr]},addEventListener(){},querySelectorAll(){return []},getClientRects(){return this.hidden?[]:[{}]}});
    return elements.get(id);
  }
  const ctx=vm.createContext({
    document:{getElementById:element,querySelector:element,querySelectorAll:()=>[],createElement:()=>element(Symbol()),addEventListener:(k,f)=>listeners[k]=f},
    localStorage:{getItem:key=>key==='tutien_save_v2'?raw:pending,
      setItem:(key,value)=>{if(key==='tutien_save_v2')raw=value;else pending=value},
      removeItem:key=>{if(key==='tutien_save_v2')raw=null;else pending=null}},
    addEventListener:(k,f)=>listeners[k]=f,setTimeout(){},setInterval(){return 1},clearInterval(){}
  });
  ctx.window=ctx;
  const run=code=>vm.runInContext(code,ctx);
  for(const name of ['linh-duoc','dao-co','character','progressive-cultivation','events','assets','fx','dan-dao','alchemy','inventory','bag','activity-cards','tribulation','event-engine','events-v2','content-registry','world-data','world-engine','screen-manager','save-manager','seclusion','game']){
    run(fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8'));
  }
  return {run,element,raw:()=>raw,leave:()=>listeners.pagehide()};
}
const base={root:'Chân linh căn',m:192,qi:0,life:120,realm:0,log:[],name:'An',paused:true};
const from=extra=>session(JSON.stringify({...base,...extra}));
const rescue='ee_explore_rogue_cultivator';

test('mandatory first formation remains available but capped odds cannot waste more stones',()=>{
  const game=from({realm:1,life:250,m:600,stone:12,tl:true,boost:0});
  game.element('continueGame').onclick();
  game.run('render()');
  assert.equal(game.element('bStone').disabled,false);
  game.run('useStone();render();save()');
  const spent=game.run('S.stone');
  assert.equal(game.run('S.boost'),1);
  assert.match(game.run('S.log[0].t'),/pháp trận bắt buộc/);
  assert.equal(game.element('bStone').disabled,true);
  assert.match(game.element('prepCost').textContent,/Xác suất đã tối đa/);
  game.run('useStone()');
  assert.equal(game.run('S.stone'),spent);
  const reload=session(game.raw());
  reload.element('continueGame').onclick();
  assert.equal(reload.run('S.boost'),1);
  assert.equal(reload.run('S.stone'),spent);
});

test('low aptitude support applies to old saves without changing their stored root',()=>{
  const weak=from({root:'Ngụy linh căn (Kim, Mộc, Thủy, Hỏa)',mult:.6,realm:1,life:250,m:600});
  weak.element('continueGame').onclick();
  assert.equal(weak.run('S.mult'),.6);
  assert.equal(weak.run('cultivationAptitude()'),.85);
  const rate=weak.run('stableGain()');
  weak.run('save()');
  const reload=session(weak.raw());
  reload.element('continueGame').onclick();
  assert.equal(reload.run('S.mult'),.6);
  assert.equal(reload.run('stableGain()'),rate);
  const strong=from({root:'Chân linh căn (Kim, Mộc)',mult:1.2,realm:1,life:250,m:600});
  strong.element('continueGame').onclick();
  assert.equal(strong.run('cultivationAptitude()'),1.2);
});
test('old saves keep milestone history empty and new breakthroughs persist per life',()=>{
  const old=from({realm:2,m:3000,life:500,log:[{t:'Đột phá thành công!',kind:'breakthrough'}]});
  old.element('continueGame').onclick();
  assert.equal(old.run('S.milestones.length'),0);
  old.run('S.milestones.push({gen:S.gen,realm:2,name:"Kết Đan",age:250,quality:null});save()');
  const resumed=session(old.raw());
  resumed.element('continueGame').onclick();
  assert.equal(resumed.run('S.milestones[0].age'),250);
  resumed.run('reborn()');
  assert.equal(resumed.run('S.milestones.length'),0);
});
test('resuming a resolved effect preserves expiry and reward; rebirth clears effects',()=>{
  const s=from({ee:{pending:'ee_closed_smooth',pendingActivity:'quan'},pT:999,evT:999});
  s.element('continueGame').onclick();
  assert.equal(s.run("EventEngine.choose(S,'seize').ok"),true);
  s.run('advance(2);save()');
  const savedQi=s.run('S.qi');
  const resumed=session(s.raw());
  resumed.element('continueGame').onclick();
  assert.equal(resumed.run("EventEngine.choose(S,'seize').ok"),false);
  assert.equal(resumed.run('S.qi'),savedQi);
  assert.equal(resumed.run('EventEngine.statusRows(S)[0].remaining'),4);
  resumed.run('EventEngine.setEnabled(false)');
  assert.equal(resumed.run("cultivationGain(4,'quan')"),resumed.run('4*gain()'));
  resumed.run('EventEngine.setEnabled(true);reborn()');
  assert.equal(resumed.run('EventEngine.statusRows(S).length'),0);
});
test('existing injury clock and protection layers survive save/load and expire normally',()=>{
  const s=from({hurt:2,hm:59,boost:2,tname:'Phàm thể',evT:9999,pT:9999});
  s.element('continueGame').onclick();
  assert.equal(s.run('S.hurt'),2);
  assert.equal(s.run('S.hm'),59);
  assert.equal(s.run('S.boost'),2);
  s.run('advance(1);save()');
  const resumed=session(s.raw());
  resumed.element('continueGame').onclick();
  assert.equal(resumed.run('S.hurt'),1);
  assert.equal(resumed.run('S.hm'),0);
  assert.equal(resumed.run('S.boost'),2);
  resumed.run('advance(36)');
  assert.equal(resumed.run('S.hurt'),0);
});
test('Continue is hidden for empty, corrupt and fractional legacy event saves',()=>{
  for(const raw of [undefined,'{','{}',JSON.stringify({...base,log:[null]}),JSON.stringify({...base,herb:'3'})]){
    assert.equal(session(raw).element('continueGame').hidden,true);
  }
  const s=from({ev:1.5});
  assert.equal(s.run('load().ev'),null);
});
test('legacy preview protects storage on exit and loads defaults on Continue',()=>{
  const s=from({stone:12});
  const before=s.raw();
  assert.equal(s.element('continueGame').hidden,false);
  s.leave();assert.equal(s.raw(),before);
  s.element('continueGame').onclick();
  assert.equal(s.run('S.stone'),12);
  assert.equal(s.run('S.rolling'),false);
  assert.equal(s.run('S.heal'),0);
});
test('unknown pending and queue IDs are cleared on load',()=>{
  const s=from({ee:{pending:'removed',queue:['removed','ee_seed_found']}});
  assert.equal(s.run('load().ee.pending'),null);
  assert.equal(s.run('load().ee.queue.join()'),'ee_seed_found');
});
test('old rescue restores continuation without paying a second reward',()=>{
  const s=from({stone:2,ee:{history:{[rescue]:{lastChoice:'rescue',count:1}},choices:{[rescue+'.rescue']:1}}});
  s.element('continueGame').onclick();
  assert.equal(s.run('S.ee.chains.rescue_chain.step'),1);
  assert.equal(s.run('S.ee.queue.join()'),'ee_rescue_friend');
  assert.equal(s.run('S.stone'),2);
});
test('old early harvest closes the chain and discards incompatible pending and queue',()=>{
  const s=from({herb:1,ee:{history:{ee_seed_mutate:{count:1,lastChoice:'pick_early'}},
    chains:{secret_seed:{step:3,branch:'planted',visited:['ee_seed_mutate'],ended:false}},
    pending:'ee_seed_alch',queue:['ee_seed_cult']}});
  s.element('continueGame').onclick();
  assert.equal(s.run('S.ee.chains.secret_seed.ended'),true);
  assert.equal(s.run('S.ee.pending'),null);
  assert.equal(s.run('S.ee.queue.length'),0);
  assert.equal(s.run('S.herb'),1);
});
test('refresh preserves pending choice, payment, history and cooldown exactly once',()=>{
  let s=from({heal:1,boost:2,ee:{pending:rescue}});
  s.element('continueGame').onclick();s.leave();
  s=session(s.raw());s.element('continueGame').onclick();
  assert.equal(s.run("EventEngine.choose(S,'rescue').ok"),true);s.leave();
  s=session(s.raw());s.element('continueGame').onclick();
  assert.equal(s.run("EventEngine.choose(S,'rescue').ok"),false);
  assert.equal(s.run('S.heal'),0);assert.equal(s.run('S.stone'),2);
  assert.equal(s.run('S.boost'),2);
  assert.equal(s.run('S.ee.history.ee_explore_rogue_cultivator.count'),1);
  assert.ok(s.run('S.ee.cooldowns.ee_explore_rogue_cultivator.untilTurn')>0);
});
test('rebirth preserves lineage and clears per-life inventory and events',()=>{
  const s=from({gen:3,legacy:7,heal:2,totalFailures:2,ee:{pending:rescue,turns:5}});
  s.element('continueGame').onclick();s.run('reborn()');
  assert.equal(s.run('S.gen'),4);assert.equal(s.run('S.legacy'),7);
  assert.equal(s.run('S.name'),'An');assert.equal(s.run('S.totalFailures'),2);
  assert.equal(s.run('load().ee.pending'),null);assert.equal(s.run('load().ee.turns'),0);
  assert.equal(s.run('load().heal'),0);
});
test('stale pending clears on load and when activity changes eligibility before render',()=>{
  const s=from({ee:{pending:'ee_linh_tuyen_1'}});
  assert.equal(s.run('load().ee.pending'),null);
  s.element('continueGame').onclick();
  s.run("S.realm=1;S.ee.pending='ee_linh_tuyen_1';render()");
  assert.equal(s.element('ev').hidden,false);
  s.run('S.realm=0;render()');
  assert.equal(s.element('ev').hidden,true);
  assert.equal(s.run('S.ee.pending'),null);
});
test('an old commoner rescue does not turn into a wandering cultivator rescue',()=>{
  const s=from({ee:{choices:{'ee_explore_karma.save':2},queue:['ee_rescue_friend']}});
  assert.equal(s.run('load().ee.queue.length'),0);
  assert.equal(s.run('load().ee.chains.rescue_chain'),undefined);
});
test('event descriptions render and unavailable images leave no broken element',()=>{
  const s=from({ee:{pending:rescue},heal:1});
  s.element('continueGame').onclick();
  assert.equal(s.element('evDesc').textContent,s.run('EventEngine.get(S.ee.pending).description'));
  s.run("EventEngine.get(S.ee.pending).img='missing';render()");
  const img=s.element('evim');
  assert.equal(img.hidden,true);assert.match(img.src,/img\/icons\/journal\/.+\.svg$/);
  s.run("EventEngine.get(S.ee.pending).img='herb';render()");
  img.onerror();s.run('render()');assert.equal(img.hidden,true);
});
test('empty parchment is informational and only visible before first-life play',()=>{
  const s=session();
  assert.equal(s.element('emptySlot').hidden,false);
  s.run("S.name='An';S.rolled=true;S.rolling=false;render()");
  assert.equal(s.element('emptySlot').hidden,true);
  s.run('reborn()');
  assert.equal(s.element('emptySlot').hidden,true);
  assert.equal(s.element('continueGame').hidden,true);
});
test('confirmed new journey replaces old inventory, history and pending event',()=>{
  const s=from({gen:4,stone:92,legacy:18,ee:{pending:rescue}});
  const previous=s.raw();
  s.run("var confirmReplacement;function askConfirm(text,fn){confirmReplacement=fn};toggleRoll();$('nameIn').value='Bình';render();requestStart()");
  assert.equal(s.raw(),previous);
  s.run('confirmReplacement()');
  assert.equal(s.run('load().name'),'Bình');
  assert.equal(s.run('load().gen'),1);assert.equal(s.run('load().legacy'),0);
  assert.equal(s.run('load().stone'),0);assert.equal(s.run('load().ee.pending'),null);
});

test('pending awakening keeps its root while the existing journey remains untouched',()=>{
  const s=from({stone:7});
  const oldSave=s.raw();
  s.run('toggleRoll()');
  const root=s.run('S.root');
  assert.equal(s.raw(),oldSave);
  s.run('showMenu()');
  assert.equal(s.run('S.root'),root);
  assert.equal(s.run('S.rolled'),true);
  assert.equal(s.element('rAuto').disabled,true);
  s.element('continueGame').onclick();
  assert.equal(s.run('SaveManager.readPendingAwakening()'),null);
  assert.equal(s.run('S.stone'),7);
});

test('encounter rewards and injury apply to the resolved character',()=>{
  const s=session();
  const result=s.run(`(()=>{
    const other=newLife(0,1);other.realm=4;
    EventEngine.register({id:'audit_state',title:'Test',choices:[{id:'take',label:'Test',effects:{stone:2,qiScale:3,hurt:1}}]});
    EventEngine.ensureState(other).pending='audit_state';
    const ok=EventEngine.choose(other,'take').ok;
    return [ok,other.stone,other.qi,kyngo(3,other),other.hurt,S.hurt||0,S.stone];
  })()`);
  assert.deepEqual(Array.from(result),[true,6,result[3],result[3],1,0,0]);
});

test('legacy victory reports the quality actually granted to herb stock',()=>{
  const s=session();
  s.run("Math.random=()=>0; EV.flatMap(e=>e.o).find(o=>o.l.startsWith('Dốc toàn lực chống trả')).f()");
  assert.equal(s.run('avgQ()'),3);
  assert.match(s.run('S.log[0].t'),/cực phẩm/);
});
test('unreadable garden save survives menu, roll, cancellation and pagehide until confirmed replacement',()=>{
  for(const raw of [JSON.stringify({...base,garden:{v:2}}),'{']){
    const s=session(raw);
    assert.match(s.element('emptySlotText').textContent,/chưa thể đọc/);
    s.leave();assert.equal(s.raw(),raw);
    s.run("var replaceSlot;function askConfirm(t,fn){replaceSlot=fn};toggleRoll();$('nameIn').value='Mới';render();requestStart()");
    s.leave();assert.equal(s.raw(),raw);
    s.run('replaceSlot()');assert.equal(JSON.parse(s.raw()).name,'Mới');
  }
});
test('merchant seed, unidentified herbs, registered lots and event payment survive save/reload without replay',()=>{
  const s=from({stone:5});
  s.element('continueGame').onclick();
  s.run("LinhDuoc.stock(S,'thanh-nguyen',100,2,true,2);S.ee.pending='ee_explore_merchant';S.ee.pendingActivity='explore'");
  assert.equal(s.run("EventEngine.choose(S,'buy_herb').ok"),true);
  assert.equal(s.run("EventEngine.choose(S,'buy_herb').ok"),false);
  s.run('save()');
  const resumed=session(s.raw());resumed.element('continueGame').onclick();
  assert.deepEqual(Array.from(resumed.run("[S.herb,S.hqs,S.stone,S.garden.seeds['thanh-nguyen'],S.garden.lots[0].n]")),[4,6,3,3,2]);
  resumed.run("S.ee.pending='ee_explore_trade';S.ee.pendingActivity='explore'");
  assert.equal(resumed.run("EventEngine.choose(S,'trade_herb').ok"),true);
  assert.deepEqual(Array.from(resumed.run("[S.herb,S.hqs,S.stone,S.garden.lots[0].n]")),[2,4,4,2]);
  assert.equal(resumed.run('save()'),true);
  assert.equal(resumed.run('load().garden.lots[0].mut'),true);
});
test('V221 failure limit, independent demon recovery and save migration',()=>{
  const s=from({realm:5,life:4000,fails:1,mult:1,boost:1,bdp:{5:4},insightRealm:5,evT:99999,pT:99999});
  s.element('continueGame').onclick();
  const run=s.run;
  assert.equal(run('S.demon'),1);assert.ok(Math.abs(run('fatalRisk()')-.2)<1e-8);
  run('restTrack(120);save()');
  assert.deepEqual(Array.from(run('[S.fails,S.demon,load().demon]')),[1,0,0]);
  assert.ok(Math.abs(run('fatalRisk()')-.175)<1e-8);
  run('Math.random=()=>.99;S.qi=need();breakthrough()');
  assert.deepEqual(Array.from(run('[S.fails,S.demon,S.dead,S.paused]')),[2,1,false,true]);
  run('S.hurt=0;S.heal=1;healPill();S.qi=need();S.boost=1;breakthrough()');
  assert.deepEqual(Array.from(run('[S.fails,S.demon,S.dead,S.heal]')),[3,1,true,0]);
});
test('V221 injury recovery carries elapsed months and matches monthly steps',()=>{
  for(const [months,body,hurt,hm] of [[80,'Phàm thể',1,20],[96,'Phàm thể',0,0],[48,'Tự Trị Chi Thể',0,0]]){
    const s=from({hurt:2,tname:body,evT:9999,pT:9999});s.element('continueGame').onclick();
    s.run('advance('+months+')');assert.deepEqual(Array.from(s.run('[S.hurt,S.hm]')),[hurt,hm]);
    s.run('S.hurt=2;S.hm=0;for(let i=0;i<'+months+';i++)advance(1)');assert.deepEqual(Array.from(s.run('[S.hurt,S.hm]')),[hurt,hm]);
  }
});
test('V221 repeatable longevity has per-realm cap; current and future pills protected',()=>{
  const s=from({realm:3,life:1000,mult:1,legacy:1,bdp:{2:3,3:2,4:1},pillGrades:{'bdp:2':{high:2}}});
  s.element('continueGame').onclick();
  s.run('for(let i=0;i<20;i++)EVENTS[3]();save()');
  assert.deepEqual(Array.from(s.run('[S.life,load().explorationYears]')),[1015,15]);
  assert.equal(s.run('discardObsoletePills(2,8)||discardObsoletePills(3,2)||discardObsoletePills(4,1)'),false);
  assert.ok(s.run('discardObsoletePills(2,3)'));assert.equal(s.run('discardObsoletePills(2,3)'),false);
  s.run('save()');assert.deepEqual(Array.from(s.run('[load().bdp[2]||0,load().bdp[3],load().bdp[4]]')),[0,2,1]);
  s.run('S.insightRealm=3;S.qi=need();S.boost=1;Math.random=()=>0;breakthrough();EVENTS[3]()');
  assert.deepEqual(Array.from(s.run('[S.realm,S.explorationYears,S.paused]')),[4,10,true]);
});
test('V221 reincarnation shows combined multiplier; result and tribulation freeze auto',()=>{
  const s=from({legacy:1,mult:.6});s.element('continueGame').onclick();s.run('render()');
  assert.match(s.element('rRate').textContent,/×0,89/);
  assert.equal(s.run('S.paused=false;fxBusy=true;canAuto()'),false);
  assert.equal(s.run('fxBusy=false;tribuOn=true;canAuto()'),false);
});
