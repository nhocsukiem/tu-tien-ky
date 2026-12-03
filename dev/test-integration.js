'use strict';
// ===== INTEGRATION TESTS: Event Engine (Phase 1) ======================================
// Cross-module, end-to-end flows spanning save/load, rebirth, UI actions, alchemy, chains.
// 5 areas: (1) save→reload→continue, (2) rebirth→new life→EE isolation,
//          (3) UI→event→state mutation, (4) alchemy→herb depletion→breakthrough,
//          (5) event chain→choice→cooldown→next event.
const {loadGame}=require('./harness');
let pass=0,fail=0;const problems=[];
const ok=(name,cond,extra)=>{cond?pass++:(fail++,problems.push(name));console.log('  ['+(cond?'OK':'FAIL')+'] '+name+(extra?'  '+extra:''))};
const throws=(f)=>{try{f();return null}catch(e){return e}};
const t0=Date.now();

const boot=(g)=>{g.run('toggleRoll();$("nameIn").value="QA";startLife();stopAuto();S.dead=false;S.life=1000;S.m=100*12;S.evT=1e12;S.pT=1e12;');};
const fresh=(seed,search)=>loadGame({seed,search:'?events=v2'});

// ============================================================================
// 1. Save → reload → continue (rollback state persistence)
// ============================================================================
console.log('\n1. Save → reload → continue (state persistence across reload)');
{
  const g=fresh(1);boot(g);
  const run=c=>g.run(c);const v=c=>g.val(c);
  run('EventEngine.setEnabled(true);S.realm=2;S.stone=10;S.herb=5;S.pill=3;S.alch=2;S.m=100*12+30;');
  run("S.ee.pending='ee_dao_scroll';S.ee.turns=5;S.ee.cooldowns.ee_spirit_flame={untilTurn:9,untilMonth:(100*12+31)};S.ee.history.ee_spirit_flame={count:2};S.ee.chains.persist={step:2,branch:'a',visited:['x'],ended:false};");
  // Save then reload via load()
  run('save();');
  const saved=v('JSON.parse(localStorage.getItem("tutien_save_v2"))');
  ok('save() wrote JSON with ee key',typeof saved.ee==='object');
  ok('saved ee.pending preserved',saved.ee.pending==='ee_dao_scroll');
  ok('saved ee.turns preserved',saved.ee.turns===5);
  ok('saved ee.cooldowns preserved',saved.ee.cooldowns.ee_spirit_flame.untilTurn===9);
  ok('saved ee.history preserved',saved.ee.history.ee_spirit_flame.count===2);
  ok('saved ee.chains preserved',saved.ee.chains.persist.ended===false);
  // Reload into a NEW game instance
  const g2=loadGame({seed:1,storage:{tutien_save_v2:JSON.stringify(saved)}});
  g2.click('continueGame');
  const v2=c=>g2.val(c);
  ok('load() restores ee.pending after reload',v2('S.ee.pending')==='ee_dao_scroll');
  ok('load() restores ee.turns after reload',v2('S.ee.turns')===5);
  ok('load() restores ee.cooldowns after reload',v2('S.ee.cooldowns.ee_spirit_flame.untilTurn')===9);
  ok('load() restores ee.history after reload',v2('S.ee.history.ee_spirit_flame.count')===2);
  ok('load() restores ee.chains after reload',v2('S.ee.chains.persist.ended')===false);
  ok('load() preserves legacy fields (stone, herb, pill)',v2('S.stone')===10&&v2('S.herb')===5&&v2('S.pill')===3);
  // Production IDs are registered before startup and can actually be restored.
  ok('hasPending true after reload',v2('EventEngine.hasPending(S)')===true);
  ok('trigger returns the pending event after reload',v2("EventEngine.trigger(S).id")==='ee_dao_scroll');
}

// ============================================================================
// 2. Rebirth → new life → event state isolation
// ============================================================================
console.log('\n2. Rebirth → new life → event state isolation');
{
  const g=fresh(2);boot(g);
  const run=c=>g.run(c);const v=c=>g.val(c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.legacy=50;S.gen=1;S.name="Nguyen Van A";S.stone=10;S.herb=5;');
  // Set up EE state before rebirth
  run("S.ee.pending='ee_dao_scroll';S.ee.cooldowns.old={untilTurn:999};S.ee.history.old={count:7};S.ee.chains.old={step:3,branch:'b',visited:['y'],ended:false};");
  const legacyBefore=v('S.legacy');const genBefore=v('S.gen');const nameBefore=v('S.name');
  // Rebirth: carry legacy/gen/name, reset EE state
  run('reborn();');
  run('EventEngine.ensureState(S);'); // simulates game loop initializing EE on new life
  ok('legacy carries over',v('S.legacy')===legacyBefore);
  ok('gen increments',v('S.gen')===genBefore+1);
  ok('name carries over',v('S.name')===nameBefore);
  ok('new life has fresh EE state (no pending)',v('S.ee.pending')===null);
  ok('new life has fresh EE cooldowns (old gone)',v('typeof S.ee.cooldowns.old')==='undefined');
  ok('new life has fresh EE history (old gone)',v('typeof S.ee.history.old')==='undefined');
  ok('new life has fresh EE chains (old gone)',v('typeof S.ee.chains.old')==='undefined');
  ok('rolling flag set on new life',v('S.rolling')===true);
  ok('dead is false on new life',v('S.dead')===false);
  // Can register and trigger a new event after rebirth
  run("EventEngine.register({id:'it_post_rebirth',title:'PostRebirth',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='it_post_rebirth';");
  ok('pending event works after rebirth',v("EventEngine.trigger(S).id")==='it_post_rebirth');
}

// ============================================================================
// 3. UI → event → state mutation (end-to-end)
// ============================================================================
console.log('\n3. UI → event → state mutation (end-to-end)');
{
  const g=fresh(3);boot(g);
  const run=c=>g.run(c);const v=c=>g.val(c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=0;S.herb=5;');
  run("EventEngine.register({id:'it_ui_ev',title:'UIEv',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'take_stone',label:'Take',effects:{stone:1}},{id:'take_none',label:'None',effects:{}}]});");
  // Simulate UI: set pending, render, click an enabled choice
  run("S.ee.pending='it_ui_ev';");
  ok('event pending before UI interaction',v('S.ee.pending')==='it_ui_ev');
  ok('event card displayed (#ev not hidden)',run('render();$("ev").hidden===false')===true);
  // Choose the enabled choice (all in one VM call to avoid cross-run scope issues)
  const res=run('const r=EventEngine.choose(S,"take_stone");({ok:r.ok,stone:S.stone,pending:S.ee.pending});');
  ok('choice ok',res.ok===true);
  ok('pending cleared after choice',res.pending===null);
  ok('state mutated: stone +2',res.stone===2);
  ok('history records the choice',v('S.ee.history.it_ui_ev.count')===1);
  // Choice availability: disabled when precondition not met
  run("EventEngine.register({id:'it_ui_cond',title:'CondEv',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',conditions:{items:{stone:5}},effects:{stone:1}}]});");
  run('S.stone=0;S.ee.pending="it_ui_cond";');
  const choices=v("EventEngine.getChoicesFor(EventEngine.get('it_ui_cond'),S)");
  ok('choice disabled when precondition not met',choices[0].enabled===false);
  run('S.stone=5;');
  const choices2=v("EventEngine.getChoicesFor(EventEngine.get('it_ui_cond'),S)");
  ok('choice enabled when precondition met',choices2[0].enabled===true);
}

// ============================================================================
// 4. Alchemy → herb depletion → breakthrough chain
// ============================================================================
console.log('\n4. Alchemy → herb depletion → breakthrough chain');
{
  const g=fresh(4);boot(g);
  const run=c=>g.run(c);const v=c=>g.val(c);
  run('EventEngine.setEnabled(false);S.realm=1;S.m=100*12;S.stone=10;S.herb=10;S.hqs=10;S.pill=0;S.alch=0;S.bdp={};');
  // Consume herbs via alchemy until depleted
  const hqsBefore=v('S.hqs');
  run('for(let i=0;i<10&&S.herb>=3;i++){fxBusy=false;alchemy("qi");}');
  const afterAlch=v('({herb:S.herb,hqs:S.hqs,pill:S.pill,alch:S.alch,m:S.m})');
  ok('herbs depleted after repeated alchemy',afterAlch.herb<3);
  ok('hqs reduced after alchemy',afterAlch.hqs<hqsBefore);
  ok('pill accumulated',afterAlch.pill>=1);
  ok('time advanced by alchemy',afterAlch.m>100*12);
  // Breakthrough alchemy consumes bdHerbs() herbs
  run('fxBusy=false;S.realm=1;S.herb=10;S.hqs=10;S.bdp[1]=1;'); // have 1 breakthrough pill for realm 1
  const bd=v('bdHerbs()');
  run('fxBusy=false;alchemy("bd");');
  const afterBd=v('({herb:S.herb,hqs:S.hqs,bdp1:S.bdp&&S.bdp[1]})');
  ok('breakthrough alchemy consumes bdHerbs() herbs',afterBd.herb===10-bd);
  ok('breakthrough alchemy can produce a pill (bdp increases or stays)',afterBd.bdp1>=1);
  ok('breakthrough advances 2 months',v('S.m')>=100*12+2);
}

// ============================================================================
// 5. Event chain → choice → cooldown → next event
// ============================================================================
console.log('\n5. Event chain → choice → cooldown → next event');
{
  const g=fresh(5);boot(g);
  const run=c=>g.run(c);const v=c=>g.val(c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;S.herb=5;S.evT=1e12;S.pT=1e12;');
  // Register a chain: step1 -> choice unlocks step2
  run("EventEngine.register({id:'ic_chain_1',title:'Chain1',weight:1,priority:999,conditions:{realm:{min:0}},chain:{id:'ic_test',step:1,isStart:true},choices:[{id:'go2',label:'Go2',unlock:'ic_chain_2',effects:{stone:-5}}]});");
  run("EventEngine.register({id:'ic_chain_2',title:'Chain2',weight:1,priority:999,conditions:{realm:{min:0}},chain:{id:'ic_test',step:2,isEnd:true},choices:[{id:'finish',label:'Finish',effects:{stone:1}}]});");
  // Start chain step 1
  run("S.ee.pending='ic_chain_1';EventEngine.choose(S,'go2');");
  ok('step1 consumed, step2 queued',v('S.ee.queue.includes("ic_chain_2")')===true);
  ok('stone spent on choice',v('S.stone')===5);
  // Trigger step 2
  run("const ev2=EventEngine.trigger(S);");
  ok('step2 event triggered',v('ev2.id')==='ic_chain_2');
  // Finish chain step 2
  run('EventEngine.choose(S,"finish");');
  ok('chain ended after step2',v('S.ee.chains.ic_test.ended')===true);
  ok('step1 not re-eligible (non-repeatable)',v('EventEngine.isEventEligible(EventEngine.get("ic_chain_1"),S)')===false);
  // Cooldown: register an event with cooldown, verify it blocks then unblocks
  run("EventEngine.register({id:'ic_cd',title:'CD',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run('S.ee.cooldowns.ic_cd={untilTurn:999,untilMonth:(100*12+1000)};');
  ok('event blocked by cooldown',v('EventEngine.isEventEligible(EventEngine.get("ic_cd"),S)')===false);
  run('S.ee.cooldowns.ic_cd={untilTurn:0,untilMonth:0};');
  ok('event eligible after cooldown expires',v('EventEngine.isEventEligible(EventEngine.get("ic_cd"),S)')===true);
}

console.log('\nINTEGRATION TESTS: '+pass+' passed, '+fail+' failed in '+((Date.now()-t0)/1000).toFixed(1)+'s');
if(fail)console.log('FAILED: '+problems.join('; '));
process.exit(fail?1:0);
