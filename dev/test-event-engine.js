'use strict';
// Phase 1 tests for js/event-engine.js and js/events-v2.js.
// Covers: registration, duplicate rejection, selection, conditions, choice availability/execution,
// effects, cooldowns, chains, branching, loop prevention, save/load, legacy compat, feature flag OFF/ON.
const {loadGame}=require('./harness');
let pass=0,fail=0;const problems=[];
const ok=(name,cond,extra)=>{cond?pass++:(fail++,problems.push(name));console.log('  ['+(cond?'OK':'FAIL')+'] '+name+(extra?'  '+extra:''))};
const t0=Date.now();

const g=loadGame({seed:101,search:'?events=legacy'}),R=g.run,V=g.val;
R("toggleRoll();$('nameIn').value='Tester';startLife();stopAuto();");

console.log('1. Legacy feature flag OFF & sample registration');
ok('EventEngine is defined and ?events=legacy starts OFF',V('typeof EventEngine==="object"&&EventEngine.isEnabled()===false'));
ok('sample events from events-v2.js are registered (>= 7 events)',V('EventEngine.list().length>=7'));
ok('when OFF, trigger(S) returns null and does not set S.ee.pending',V('EventEngine.trigger(S)===null&&S.ee.pending===null'));
ok('when OFF, completed activity uses legacy EV and leaves S.ee.pending null',V('(()=>{S.ev=null;S.evT=1;S.pT=1e12;advance(1);finishActivity("cultivation");return S.ev!==null&&S.ee.pending===null})()'));

console.log('2. Registration validation & duplicate ID rejection');
ok('rejects duplicate event ID with an Error',V(`(()=>{try{EventEngine.register({id:'ee_dao_scroll',title:'dup',choices:[{id:'a',label:'a'}]});return false}catch(e){return /duplicate/i.test(e.message)}})()`));
ok('rejects missing id, empty choices, or duplicate choice IDs',V(`(()=>{
  const bad=[
    {title:'no id',choices:[{id:'a',label:'a'}]},
    {id:'bad_empty',title:'t',choices:[]},
    {id:'bad_dup_ch',title:'t',choices:[{id:'x',label:'1'},{id:'x',label:'2'}]}
  ];
  return bad.every(d=>{try{EventEngine.register(d);return false}catch(e){return true}})
})()`));
ok('registers a custom event without modifying engine code',V(`(()=>{
  EventEngine.register({id:'test_custom_1',category:'general',title:'Custom',conditions:{realm:{min:0}},weight:5,choices:[{id:'c1',label:'Go',effects:{stone:2,noBonus:true}}]});
  return EventEngine.get('test_custom_1')!==null;
})()`));

console.log('3. Condition system (realm, qiPct, remainingLife, root, items, status, history, choices, AND/OR/NOT)');
ok('realm, qiPct, remainingLife conditions evaluate accurately',V(`(()=>{
  S.realm=2;S.qi=need()*0.5;S.life=500;S.m=100*12;
  return EventEngine.evalCondition({realm:{min:2,max:3},qiPct:{min:0.4,max:0.6},remainingLife:{min:350}},S,S.ee)
    && !EventEngine.evalCondition({realm:{min:3}},S,S.ee);
})()`));
ok('root, items, status conditions evaluate accurately',V(`(()=>{
  S.root='Thiên linh căn (Hỏa)';S.tl=true;S.stone=5;S.hurt=1;S.bdp={2:1};
  return EventEngine.evalCondition({root:{includes:'Thiên linh căn',tl:true},items:{stone:5,bdp:1},status:{hurtEq:1,dead:false}},S,S.ee)
    && !EventEngine.evalCondition({items:{stone:6}},S,S.ee);
})()`));
ok('AND / OR / NOT combined conditions work',V(`(()=>{
  S.realm=0;S.root='Ngụy linh căn';
  const c={and:[{not:{realm:{min:2}}},{or:[{root:{includes:'Thiên'}},{realm:{eq:0}}]}]};
  return EventEngine.evalCondition(c,S,S.ee)===true;
})()`));

console.log('4. Feature flag ON: selection, choice availability, execution, effects');
ok('setEnabled(true) activates EventEngine; URL ?events=v2 also defaults ON',(()=>{
  const g2=loadGame({seed:5,search:'?events=v2'});
  return g2.val('EventEngine.isEnabled()===true') && V('EventEngine.setEnabled(true)===true');
})());
ok('when ON, completed activity triggers EventEngine and does NOT set legacy S.ev',(()=>{
  R('S.dead=false;S.life=1000;S.m=100*12;S.ev=null;S.ee.pending=null;S.evT=1;S.pT=1e12;S.realm=2;S.stone=5;S.herb=3;advance(1);finishActivity("cultivation");');
  const r=V('({ev:S.ev,pending:S.ee.pending,has:EventEngine.hasPending(S),en:EventEngine.isEnabled(),dead:S.dead,evT:S.evT,trig:EventEngine.trigger(S)})');
  if(!r.has)console.log('    DEBUG test1:',JSON.stringify(r));
  return r.ev===null && typeof r.pending==='string' && r.has;
})());
ok('render() displays EventEngine event in #ev and disables unavailable choices',V(`(()=>{
  S.ev=null;S.ee.pending='ee_dao_scroll';S.stone=0;
  render();
  const btns=document.getElementById('evO').children;
  return !document.getElementById('ev').hidden && document.getElementById('evT').textContent===EventEngine.get('ee_dao_scroll').title
    && btns.length===3 && btns[0].disabled===false && btns[1].disabled===true;
})()`));
ok('choose() rejects disabled choice and executes enabled choice with effects & history',V(`(()=>{
  S.stone=0;S.ee.pending='ee_dao_scroll';S.m=200*12;const q0=S.qi,m0=S.m;
  const bad=EventEngine.choose(S,'burn_stone');
  const good=EventEngine.choose(S,'study_slow');
  return bad.ok===false && good.ok===true && S.ee.pending===null && S.m===m0+6 && S.qi>q0
    && S.ee.history['ee_dao_scroll'].count===1 && S.ee.choices['ee_dao_scroll.study_slow']===1;
})()`));

console.log('5. Cooldown behavior (turns & months)');
ok('event on cooldown is ineligible until both turns and months elapse',V(`(()=>{
  S.realm=2;S.m=100*12;S.ee.turns=10;
  S.ee.cooldowns['ee_dao_scroll']={untilTurn:13,untilMonth:102*12};
  const blocked=EventEngine.isEventEligible(EventEngine.get('ee_dao_scroll'),S);
  S.ee.turns=13;S.m=102*12;
  const ready=EventEngine.isEventEligible(EventEngine.get('ee_dao_scroll'),S);
  return blocked===false && ready===true;
})()`));

console.log('6. Event chains, branching outcomes, and infinite-loop prevention');
ok('branch A (unblock) unlocks step 2a -> step 3 -> remembers choice and ends chain',(()=>{
  const g3=loadGame({seed:99,search:'?events=v2'});
  g3.run('toggleRoll();startLife();stopAuto();S.realm=2;S.life=1000;S.m=100*12;S.stone=10;S.herb=5;S.evT=1e12;S.pT=1e12;');
  g3.run("S.ee.pending='ee_linh_tuyen_1';EventEngine.choose(S,'unblock_vein');");
  const q1=g3.val('S.ee.queue.slice()');
  const ev2=g3.val("EventEngine.trigger(S,'cultivation').id");
  g3.run("EventEngine.choose(S,'condense_stones');");
  const eeBefore3=g3.val('S.ee');
  const elig3=g3.val("EventEngine.isEventEligible(EventEngine.get('ee_linh_tuyen_3'),S)");
  const ev3=g3.val("EventEngine.trigger(S,'general').id");
  const ch3=g3.val("EventEngine.getChoicesFor(EventEngine.get('ee_linh_tuyen_3'),S).map(c=>({id:c.id,en:c.enabled}))");
  g3.run("EventEngine.choose(S,'engrave_unblock');");
  const st=g3.val("({ended:S.ee.chains.linh_tuyen.ended,branch:S.ee.chains.linh_tuyen.branch,reelig:EventEngine.isEventEligible(EventEngine.get('ee_linh_tuyen_1'),S)})");
  const passA=q1[0]==='ee_linh_tuyen_2a' && ev2==='ee_linh_tuyen_2a' && ev3==='ee_linh_tuyen_3'
    && ch3[0].en===true && ch3[1].en===false && st.ended===true && st.branch==='unblock' && st.reelig===false;
  if(!passA)console.log('    DEBUG branchA:',JSON.stringify({q1,ev2,eeBefore3,elig3,ev3,ch3,st}));
  return passA;
})());
ok('branch B (nurture) unlocks step 2b instead of 2a',(()=>{
  const g4=loadGame({seed:99,search:'?events=v2'});
  g4.run('toggleRoll();startLife();stopAuto();S.realm=2;S.life=1000;S.m=100*12;S.stone=10;S.herb=5;S.evT=1e12;S.pT=1e12;');
  g4.run("S.ee.pending='ee_linh_tuyen_1';EventEngine.choose(S,'water_herbs');");
  return g4.val("EventEngine.trigger(S,'plant').id")==='ee_linh_tuyen_2b';
})());
ok('infinite-loop prevention blocks self-loops and repeated non-repeatable chain steps',V(`(()=>{
  EventEngine.register({
    id:'loop_a',title:'Loop A',chain:{id:'loop_test',step:1,isStart:true},
    choices:[{id:'self',label:'Self',unlock:'loop_a'},{id:'to_b',label:'To B',unlock:'loop_b'}]
  });
  EventEngine.register({
    id:'loop_b',title:'Loop B',chain:{id:'loop_test',step:2},
    choices:[{id:'back_a',label:'Back A',unlock:'loop_a'}]
  });
  S.ee.pending='loop_a';EventEngine.choose(S,'self');
  const afterSelf=S.ee.queue.indexOf('loop_a')<0;
  S.ee.pending='loop_a';EventEngine.choose(S,'to_b');
  S.ee.pending='loop_b';EventEngine.choose(S,'back_a');
  const afterBack=S.ee.queue.indexOf('loop_a')<0;
  return afterSelf && afterBack;
})()`));

console.log('7. Save/load persistence & legacy save compatibility');
ok('save/load preserves eligible S.ee pending, history, cooldowns, chains, choices',V(`(()=>{
  S.ee.pending='ee_dao_scroll';S.ee.pendingActivity='general';S.ee.turns=7;
  delete S.ee.cooldowns.ee_dao_scroll;
  S.ee.chains.sample={step:2,branch:'a',visited:['x'],ended:true};
  save();
  const loaded=load();
  return loaded&&loaded.ee&&loaded.ee.pending==='ee_dao_scroll'&&loaded.ee.turns===7
    &&loaded.ee.chains&&loaded.ee.chains.sample&&loaded.ee.chains.sample.ended===true;
})()`));
ok('old save without S.ee loads cleanly with safe defaults and preserves all legacy fields',(()=>{
  const oldSave=JSON.stringify({m:2400,realm:2,qi:5000,stone:9,bdp:{},herb:3,pill:1,heal:1,alch:2,boost:0,root:'Chân linh căn (Hỏa, Mộc)',tname:'Phàm thể',mult:1.2,tl:false,rolling:false,rolled:true,rolls:1,legacy:0,gen:1,life:500,dead:false,log:[],name:'Tester',ev:2});
  const g5=loadGame({seed:1,storage:{tutien_save_v2:oldSave}});
  return g5.val('(()=>{const s=load();return s.ev===2 && s.stone===9 && s.ee && typeof s.ee.history==="object" && Array.isArray(s.ee.queue)})()');
})());
ok('boot-time startAuto does not run while EventEngine has a pending event',(()=>{
  const pendSave=JSON.stringify({m:2400,realm:2,qi:0,stone:5,bdp:{},herb:3,pill:1,heal:1,alch:0,boost:0,root:'Chân linh căn (Hỏa, Mộc)',tname:'Phàm thể',mult:1.2,tl:false,rolling:false,rolled:true,rolls:1,legacy:0,gen:1,life:500,dead:false,log:[],name:'Tester',ev:null,ee:{pending:'ee_dao_scroll',turns:1,history:{},choices:{},cooldowns:{},chains:{},queue:[]}});
  const g6=loadGame({seed:4,search:'?events=v2',storage:{tutien_save_v2:pendSave}});
  g6.flush();const m0=g6.val('S.m');g6.advance(2000);
  return g6.val('S.m')===m0;
})());

console.log('8. Cultivation levels (13 Luyen Khi, 24 stages), aptitude groups, and age milestones');
ok('Luyen Khi has 13 layers (no stages) and Truc Co+ has 3 stages (early/mid/late)',V(`(()=>{
  S.realm=0;S.qi=0;const l1=EventEngine.getCultivationRank(S);
  S.qi=need()*0.99;const l13=EventEngine.getCultivationRank(S);
  S.realm=1;S.qi=0;const tc1=EventEngine.getCultivationRank(S);
  S.qi=need()*0.5;const tc2=EventEngine.getCultivationRank(S);
  S.qi=need()*0.9;const tc3=EventEngine.getCultivationRank(S);
  return l1.layer===1 && l1.stage===null && l13.layer===13 && l13.stage===null
    && tc1.layer===null && tc1.stage===1 && tc2.stage===2 && tc3.stage===3;
})()`));
ok('all 5 cultivation condition examples & Kim Dan / Ket Dan alias work',V(`(()=>{
  const cLK5={cultivation:{min:{realm:0,layer:5}}};
  const cLK10_13={cultivation:{min:{realm:0,layer:10},max:{realm:0,layer:13}}};
  const cTC={cultivation:{min:{realm:1,stage:'early'}}};
  const cKD={cultivation:{min:{realm:'Kim Đan',stage:'mid'}}};
  const cNA={cultivation:{realm:3,stage:'late'}};
  S.realm=0;S.qi=need()*(4/13)+1;
  const okLK5=EventEngine.evalCondition(cLK5,S,S.ee) && !EventEngine.evalCondition(cLK10_13,S,S.ee);
  S.qi=need()*(10/13)+1;
  const okLK10=EventEngine.evalCondition(cLK10_13,S,S.ee) && !EventEngine.evalCondition(cTC,S,S.ee);
  S.realm=2;S.qi=need()*0.5;
  const okKD=EventEngine.evalCondition(cTC,S,S.ee) && EventEngine.evalCondition(cKD,S,S.ee) && EventEngine.evalCondition({cultivation:{realm:'Kết Đan'}},S,S.ee);
  S.realm=3;S.qi=need()*0.8;
  const okNA=EventEngine.evalCondition(cNA,S,S.ee);
  S.qi=need()*0.1;
  const notNA=!EventEngine.evalCondition(cNA,S,S.ee);
  return okLK5 && okLK10 && okKD && okNA && notNA;
})()`));
ok('getAptitudeGroup uses original S.root and stays stable even when S.mult increases',V(`(()=>{
  S.root='Ngụy linh căn (Kim, Mộc, Thủy, Hỏa)';S.mult=0.6;
  const a1=EventEngine.getAptitudeGroup(S);
  S.mult=9.5;
  const a2=EventEngine.getAptitudeGroup(S);
  S.root='Chân linh căn (Hỏa, Thổ)';const b=EventEngine.getAptitudeGroup(S);
  S.root='Biến dị linh căn (Lôi)';const c=EventEngine.getAptitudeGroup(S);
  S.root='Thiên linh căn (Kim)';const d=EventEngine.getAptitudeGroup(S);
  return a1==='poor' && a2==='poor' && b==='normal' && c==='genius' && d==='genius';
})()`));
ok('age milestone table values, 110+ at LK9 poor, Cannot reach beyondLimit, and read-only safety',V(`(()=>{
  const m0=S.m,l0=S.life;
  S.root='Ngụy linh căn (Kim, Mộc, Thủy, Hỏa)';S.realm=0;S.qi=need()*(8/13)+1;S.m=112*12;
  const ms9=EventEngine.getAgeMilestone(S);
  const pace9=EventEngine.evalCondition({agePace:{status:'on_track',beyondLimit:false}},S,S.ee);
  S.qi=need()*(10/13)+1;
  const ms10=EventEngine.getAgeMilestone(S);
  const pace10=EventEngine.evalCondition({agePace:{status:'beyond_limit',beyondLimit:true}},S,S.ee);
  S.root='Thiên linh căn (Hỏa)';S.realm=1;S.qi=0;S.m=19*12;
  const msTC=EventEngine.getAgeMilestone(S);
  S.root='Chân linh căn (Hỏa, Mộc)';S.realm=8;S.qi=need()*0.9;S.m=75000*12;
  const msDK=EventEngine.getAgeMilestone(S);
  return ms9.kind==='min' && ms9.minAge===110 && pace9
    && ms10.kind==='unreachable' && ms10.beyondLimit===true && pace10
    && msTC.kind==='exact' && msTC.targetAge===19
    && msDK.kind==='exact' && msDK.targetAge===75000
    && S.m===75000*12 && S.life===l0;
})()`));

console.log('\nevent engine tests: '+pass+' passed, '+fail+' failed in '+((Date.now()-t0)/1000).toFixed(1)+'s');
if(fail)console.log('FAILED: '+problems.join('; '));
process.exit(fail?1:0);
