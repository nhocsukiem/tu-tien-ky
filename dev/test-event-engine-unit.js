'use strict';
// ===== UNIT TESTS: Event Engine (Phase 1) ======================================
const {loadGame}=require('./harness');
let pass=0,fail=0;const problems=[];
const ok=(name,cond,extra)=>{cond?pass++:(fail++,problems.push(name));console.log('  ['+(cond?'OK':'FAIL')+'] '+name+(extra?'  '+extra:''))};
const throws=(f)=>{try{f();return null}catch(e){return e}};
const t0=Date.now();

const fresh=(seed,search)=>loadGame({seed,search});
const boot=(g)=>{
  g.run("toggleRoll();$('nameIn').value='Tester';startLife();stopAuto();S.dead=false;S.life=1000;S.m=100*12;S.evT=1e12;S.pT=1e12;");
};
const val=(g,c)=>g.val(c);

console.log('1. Event eligibility and condition evaluation');
{
  const g=fresh(1,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.qi=need()*0.5;S.life=500;S.m=100*12;S.stone=5;S.herb=3;S.hurt=0;S.dead=false;');
  run("EventEngine.register({id:'u_nocond',title:'NoCond',weight:1,choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  ok('event with no conditions is eligible',v('EventEngine.isEventEligible(EventEngine.get("u_nocond"),S)')===true);
  ok('realm min/max: realm 2 matches [1,3]',v('EventEngine.evalCondition({realm:{min:1,max:3}},S,S.ee)')===true);
  ok('realm min/max: realm 2 rejects [3]',v('!EventEngine.evalCondition({realm:{min:3}},S,S.ee)')===true);
  ok('qiPct 50% matches [0.4,0.6]',v('EventEngine.evalCondition({qiPct:{min:0.4,max:0.6}},S,S.ee)')===true);
  ok('remainingLife 400 matches [350,500]',v('EventEngine.evalCondition({remainingLife:{min:350,max:500}},S,S.ee)')===true);
  ok('remainingLife 400 rejects [450]',v('!EventEngine.evalCondition({remainingLife:{min:450}},S,S.ee)')===true);
  ok('AND: realm>=1 AND qiPct>=0.4 passes',v('EventEngine.evalCondition({and:[{realm:{min:1}},{qiPct:{min:0.4}}]},S,S.ee)')===true);
  ok('OR: realm>=3 OR realm==2 passes',v('EventEngine.evalCondition({or:[{realm:{min:3}},{realm:{eq:2}}]},S,S.ee)')===true);
  ok('NOT: NOT realm>=3 passes',v('EventEngine.evalCondition({not:{realm:{min:3}}},S,S.ee)')===true);
  ok('invalid realm min (string) does not filter (returns true - lenient)',v('EventEngine.evalCondition({realm:{min:"not a number"}},S,S.ee)')===true);
  ok('realm min:99 on realm 2 returns false',v('EventEngine.evalCondition({realm:{min:99}},S,S.ee)')===false);
  ok('empty condition {} returns true',v('EventEngine.evalCondition({},S,S.ee)')===true);
  ok('null condition returns true',v('EventEngine.evalCondition(null,S,S.ee)')===true);
  ok('condition function that throws returns false',v('(()=>{try{return EventEngine.evalCondition(()=>{throw new Error("x")},S,S.ee);}catch(e){return false}})()')===false);
}

console.log('\n2. Event selection and priority');
{
  const g=fresh(2,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;S.herb=5;');
  run("EventEngine.register({id:'u_hi',title:'Hi',category:'cultivation',weight:1,priority:100,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("EventEngine.register({id:'u_lo',title:'Lo',category:'cultivation',weight:100,priority:1,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  ok('higher priority wins over higher weight for the same activity',v("EventEngine.selectNextEvent(S,'cultivation').id")==='u_hi');
  run("EventEngine.register({id:'u_inelig',title:'Ineligible',weight:1,priority:999,conditions:{realm:{min:8}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  ok('ineligible event not selected',v("EventEngine.selectNextEvent(S,'cultivation').id")!=='u_inelig');
  run('S.dead=true;');
  ok('dead state: selectNextEvent returns null',v('EventEngine.selectNextEvent(S)')===null);
  run('S.dead=false;');
  run('EventEngine.setEnabled(false);');
  ok('trigger returns null when OFF',v('EventEngine.trigger(S)')===null);
  run('EventEngine.setEnabled(true);');
}

console.log('\n3. Event choice processing');
{
  const g=fresh(3,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=0;S.herb=5;S.qi=0;');
  run("EventEngine.register({id:'u_choices',title:'Choices',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'c_a',label:'A',conditions:{items:{stone:2}},effects:{stone:-2,qiScale:10}},{id:'c_b',label:'B',conditions:{items:{stone:9}},effects:{stone:-9,qiScale:50}},{id:'c_c',label:'C',effects:{log:'C'}}]});");
  run("S.ee.pending='u_choices';");
  ok('getChoicesFor returns all 3 choices',v('EventEngine.getChoicesFor(EventEngine.get("u_choices"),S).length')===3);
  ok('choice A disabled (stone<2)',v('EventEngine.getChoicesFor(EventEngine.get("u_choices"),S)[0].enabled')===false);
  ok('choice B disabled (stone<9)',v('EventEngine.getChoicesFor(EventEngine.get("u_choices"),S)[1].enabled')===false);
  ok('choice C enabled (no conditions)',v('EventEngine.getChoicesFor(EventEngine.get("u_choices"),S)[2].enabled')===true);
  // add enough stone for A
  run('S.stone=10;');
  ok('choice A enabled after stone=10',v('EventEngine.getChoicesFor(EventEngine.get("u_choices"),S)[0].enabled')===true);
  ok('choice B enabled after stone=10',v('EventEngine.getChoicesFor(EventEngine.get("u_choices"),S)[1].enabled')===true);
  const before=v('S.stone');
  const res=v('EventEngine.choose(S,"c_a")');
  ok('choose enabled choice returns ok:true',res.ok===true);
  ok('choice A consumed 2 stone',v('S.stone')===before-2);
  ok('choice B now disabled (stone=8<9)',v('EventEngine.getChoicesFor(EventEngine.get("u_choices"),S)[1].enabled')===false);
  // re-set pending before testing unknown choice
  run("S.ee.pending='u_choices';");
  ok('choose unknown choice: ok:false reason:unknown-choice',JSON.stringify(v('EventEngine.choose(S,"nope")'))==='{"ok":false,"reason":"unknown-choice"}');
  run('S.ee.pending=null;');
  ok('choose with no pending: ok:false reason:no-pending-event',JSON.stringify(v('EventEngine.choose(S,"c_a")'))==='{"ok":false,"reason":"no-pending-event"}');
  run("S.ee.pending='u_choices';");
  const res2=v('EventEngine.choose(S,"c_a")');
  ok('choose enabled choice returns ok:true',res2.ok===true);
  ok('choice A consumed 2 stone (total)',v('S.stone')===before-4);
  ok('choice A applied qiScale 10',v('S.qi>0')===true);
  ok('pending cleared after choose',v('S.ee.pending')===null);
  ok('history records choice count',v('S.ee.history["u_choices"].count')===2);
  ok('choices map records c_a pick',v('S.ee.choices["u_choices.c_a"]')===2);
}

console.log('\n4. Event effects and resource changes');
{
  const g=fresh(4,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=0;S.m=100*12;S.qi=0;S.stone=10;S.herb=5;S.pill=0;S.heal=0;S.alch=0;S.life=500;S.hurt=0;S.mult=1;');
  run("EventEngine.register({id:'u_effects',title:'Effects',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:3,herb:2,pill:1,heal:1,alch:1,qiScale:20,life:10,months:3,hurt:1,mult:0.5,log:'eff test',logColor:'g'}}]});");
  const s0=v('({stone:S.stone,herb:S.herb,pill:S.pill,heal:S.heal,alch:S.alch,qi:S.qi,life:S.life,m:S.m,hurt:S.hurt,mult:S.mult})');
  run("S.ee.pending='u_effects';EventEngine.choose(S,'a');");
  const s1=v('({stone:S.stone,herb:S.herb,pill:S.pill,heal:S.heal,alch:S.alch,qi:S.qi,life:S.life,m:S.m,hurt:S.hurt,mult:S.mult})');
  ok('stone +3',s1.stone===s0.stone+3);
  ok('herb +2 (addHerb path)',s1.herb===s0.herb+2);
  ok('pill +1',s1.pill===s0.pill+1);
  ok('heal +1',s1.heal===s0.heal+1);
  ok('alch +1',s1.alch===s0.alch+1);
  ok('qi increased by qiScale 20',s1.qi>s0.qi);
  ok('life +10',s1.life===s0.life+10);
  ok('months +3',s1.m===s0.m+3);
  ok('hurt set to 1',s1.hurt===1);
  ok('mult +0.5',s1.mult===s0.mult+0.5);
  run("EventEngine.register({id:'u_neg',title:'Neg',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{herb:-10}}]});");
  run('S.herb=5;S.ee.pending="u_neg";');
  ok('negative herb cannot spend beyond stock',v('EventEngine.choose(S,"a").ok===false&&S.herb===5')===true);
  run('S.herb=10;EventEngine.choose(S,"a");');
  ok('negative herb exact payment reaches 0',v('S.herb')===0);
  run('S.realm=0;S.qi=0;S.m=100*12;');
  run("EventEngine.register({id:'u_qipct',title:'QIPct',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{qiPct:0.5}}]});");
  const qi0=v('S.qi');run("S.ee.pending='u_qipct';EventEngine.choose(S,'a');");
  ok('qiPct 0.5 sets qi to half of need',v('S.qi===Math.floor(need()*0.5)')===true);
  run('S.realm=0;S.qi=0;S.m=100*12;');
  run("EventEngine.register({id:'u_qiscale',title:'QIScale',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{qiScale:100}}]});");
  run("S.ee.pending='u_qiscale';EventEngine.choose(S,'a');");
  ok('qiScale 100 increases qi',v('S.qi>0')===true);
}

console.log('\n5. Event cooldowns (turns & months)');
{
  const g=fresh(5,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;');
  run("EventEngine.register({id:'u_cd',title:'CD',weight:1,priority:999,cooldown:{turns:3,months:12},conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_cd';EventEngine.choose(S,'a');");
  ok('cooldown recorded: untilTurn=turns+3',v('S.ee.cooldowns["u_cd"].untilTurn')===v('S.ee.turns+3'));
  ok('cooldown recorded: untilMonth=m+12',v('S.ee.cooldowns["u_cd"].untilMonth')===v('S.m+12'));
  ok('event on cooldown (turns not elapsed) ineligible',v('EventEngine.isEventEligible(EventEngine.get("u_cd"),S)')===false);
  run('S.ee.turns=S.ee.cooldowns["u_cd"].untilTurn;');
  ok('after turns elapsed but months not, still ineligible',v('EventEngine.isEventEligible(EventEngine.get("u_cd"),S)')===false);
  run('S.m=S.ee.cooldowns["u_cd"].untilMonth;');
  ok('after both elapsed, eligible again',v('EventEngine.isEventEligible(EventEngine.get("u_cd"),S)')===true);
  run("EventEngine.register({id:'u_nocd',title:'NoCD',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run('S.ee.pending="u_nocd";EventEngine.choose(S,"a");');
  ok('no-cooldown event eligible immediately after',v('EventEngine.isEventEligible(EventEngine.get("u_nocd"),S)')===true);
}

console.log('\n6. One-time and repeatable events');
{
  const g=fresh(6,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;');
  run("EventEngine.register({id:'u_repeat',title:'Repeat',chain:{id:'rep_chain',step:1,allowRepeat:true},conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_repeat';EventEngine.choose(S,'a');");
  ok('repeatable chain event marked visited but still eligible (allowRepeat)',v('EventEngine.isEventEligible(EventEngine.get("u_repeat"),S)')===true);
  ok('chain visited contains u_repeat',JSON.stringify(v('S.ee.chains.rep_chain.visited')).indexOf('u_repeat')>=0);
  const g2=fresh(7,'?events=v2');boot(g2);
  const run2=c=>g2.run(c);const v2=c=>val(g2,c);
  run2('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;');
  run2("EventEngine.register({id:'u_once',title:'Once',chain:{id:'once_chain',step:1},conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1},unlock:'u_once'}]});");
  run2("S.ee.pending='u_once';EventEngine.choose(S,'a');");
  ok('non-repeatable event visited once NOT eligible again',v2('EventEngine.isEventEligible(EventEngine.get("u_once"),S)')===false);
}

console.log('\n7. Immediate and delayed event chains');
{
  const g=fresh(8,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;S.herb=5;');
  run("EventEngine.register({id:'u_chain_a',title:'ChainA',chain:{id:'ch',step:1,isStart:true},conditions:{chain:{id:'ch',started:false}},choices:[{id:'a',label:'A',effects:{stone:1},unlock:'u_chain_b',chain:{id:'ch',step:1,branch:'x'}}]});");
  run("EventEngine.register({id:'u_chain_b',title:'ChainB',chain:{id:'ch',step:2},conditions:{chain:{id:'ch',step:1,branch:'x',completed:false}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_chain_a';EventEngine.choose(S,'a');");
  ok('chain step 2 queued immediately after step 1',v('S.ee.queue.indexOf("u_chain_b")')>=0);
  ok('chain state: step=1 after start event',v('S.ee.chains.ch.step')===1);
  ok('chain state: branch=x',v('S.ee.chains.ch.branch')==='x');
  ok('chain state: visited contains u_chain_a',JSON.stringify(v('S.ee.chains.ch.visited')).indexOf('u_chain_a')>=0);
  ok('chain state: not ended',v('S.ee.chains.ch.ended')===false);
  const ev=v('EventEngine.trigger(S).id');
  ok('trigger returns queued chain event u_chain_b',ev==='u_chain_b');
  run("EventEngine.register({id:'u_chain_end',title:'ChainEnd',chain:{id:'ch',step:3,isEnd:true},conditions:{chain:{id:'ch',step:2,completed:false}},choices:[{id:'a',label:'A',effects:{stone:1},chain:{id:'ch',end:true}}]});");
  run("S.ee.pending='u_chain_b';EventEngine.choose(S,'a');");
  run("S.ee.pending='u_chain_end';EventEngine.choose(S,'a');");
  ok('chain marked ended',v('S.ee.chains.ch.ended')===true);
  ok('ended chain event not eligible again',v('EventEngine.isEventEligible(EventEngine.get("u_chain_end"),S)')===false);
}

console.log('\n8. Branching event outcomes');
{
  const g=fresh(9,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;S.herb=5;');
  run("EventEngine.register({id:'u_branch_root',title:'BranchRoot',chain:{id:'br',step:1,isStart:true},conditions:{chain:{id:'br',started:false}},choices:[{id:'left',label:'Left',effects:{stone:1},unlock:'u_branch_left',chain:{id:'br',step:1,branch:'L'}},{id:'right',label:'Right',effects:{stone:1},unlock:'u_branch_right',chain:{id:'br',step:1,branch:'R'}}]});");
  run("EventEngine.register({id:'u_branch_left',title:'Left',chain:{id:'br',step:2},conditions:{chain:{id:'br',step:1,branch:'L',completed:false}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("EventEngine.register({id:'u_branch_right',title:'Right',chain:{id:'br',step:2},conditions:{chain:{id:'br',step:1,branch:'R',completed:false}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_branch_root';EventEngine.choose(S,'left');");
  ok('branch L queues u_branch_left only',v('S.ee.queue.indexOf("u_branch_left")')>=0&&v('S.ee.queue.indexOf("u_branch_right")')<0);
  ok('chain branch recorded L',v('S.ee.chains.br.branch')==='L');
  const g2=fresh(10,'?events=v2');boot(g2);
  const run2=c=>g2.run(c);const v2=c=>val(g2,c);
  run2('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;S.herb=5;');
  run2("EventEngine.register({id:'u_branch_root',title:'BranchRoot',chain:{id:'br',step:1,isStart:true},conditions:{chain:{id:'br',started:false}},choices:[{id:'left',label:'Left',effects:{stone:1},unlock:'u_branch_left',chain:{id:'br',step:1,branch:'L'}},{id:'right',label:'Right',effects:{stone:1},unlock:'u_branch_right',chain:{id:'br',step:1,branch:'R'}}]});");
  run2("EventEngine.register({id:'u_branch_left',title:'Left',chain:{id:'br',step:2},conditions:{chain:{id:'br',step:1,branch:'L',completed:false}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run2("EventEngine.register({id:'u_branch_right',title:'Right',chain:{id:'br',step:2},conditions:{chain:{id:'br',step:1,branch:'R',completed:false}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run2("S.ee.pending='u_branch_root';EventEngine.choose(S,'right');");
  ok('branch R queues u_branch_right only',v2('S.ee.queue.indexOf("u_branch_right")')>=0&&v2('S.ee.queue.indexOf("u_branch_left")')<0);
  ok('chain branch recorded R',v2('S.ee.chains.br.branch')==='R');
}

console.log('\n9. Temporarily ineligible queued events (deferred queue)');
{
  const g=fresh(11,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=0;S.herb=0;');
  run("EventEngine.register({id:'u_def_a',title:'DefA',chain:{id:'df',step:1,isStart:true},weight:1,priority:999,conditions:{chain:{id:'df',started:false}},choices:[{id:'a',label:'A',effects:{stone:1},unlock:'u_def_b',chain:{id:'df',step:1}}]});");
  run("EventEngine.register({id:'u_def_b',title:'DefB',chain:{id:'df',step:2},conditions:{chain:{id:'df',step:1},items:{stone:5}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_def_a';EventEngine.choose(S,'a');");
  ok('u_def_b queued after u_def_a',v('S.ee.queue.indexOf("u_def_b")')>=0);
  ok('chain step=1 after u_def_a',v('S.ee.chains.df.step')===1);
  ok('u_def_b ineligible now (stone<5)',v('EventEngine.isEventEligible(EventEngine.get("u_def_b"),S)')===false);
  run('S.stone=10;');
  ok('u_def_b eligible after stone>=5',v('EventEngine.isEventEligible(EventEngine.get("u_def_b"),S)')===true);
  run('S.ee.pending=null;');
  const chosen=v('EventEngine.selectNextEvent(S).id');
  ok('selectNextEvent picks u_def_b once eligible',chosen==='u_def_b');
}

console.log('\n10. Event history and persistent flags');
{
  const g=fresh(12,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;');
  run("EventEngine.register({id:'u_hist',title:'Hist',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_hist';EventEngine.choose(S,'a');");
  run("S.ee.pending='u_hist';EventEngine.choose(S,'a');");
  ok('history count increments per pick',v('S.ee.history["u_hist"].count')===2);
  ok('history lastChoice recorded',v('S.ee.history["u_hist"].lastChoice')==='a');
  ok('history lastTurn recorded',typeof v('S.ee.history["u_hist"].lastTurn')==='number');
  ok('choices map count',v('S.ee.choices["u_hist.a"]')===2);
  run("EventEngine.register({id:'u_hist_cond',title:'HistCond',weight:1,priority:999,conditions:{history:{minCount:{u_hist:2}}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  ok('event requiring history minCount>=2 is eligible',v('EventEngine.isEventEligible(EventEngine.get("u_hist_cond"),S)')===true);
  run("EventEngine.register({id:'u_hist_notseen',title:'NotSeen',weight:1,priority:999,conditions:{history:{notSeen:['u_hist']}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  ok('event requiring notSeen u_hist is ineligible (already seen)',v('EventEngine.isEventEligible(EventEngine.get("u_hist_notseen"),S)')===false);
}

console.log('\n11. Save/load serialization and backward compatibility');
{
  const g=fresh(13,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;S.legacy=5;S.gen=2;S.name="Nguyen Van A";S.rolling=false;S.rolled=true;');
  run("EventEngine.register({id:'u_save',title:'Save',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_save';S.ee.turns=42;S.ee.history['u_save']={count:3,lastTurn:5,lastMonth:1200,lastChoice:'a'};S.ee.choices['u_save.a']=3;S.ee.cooldowns['ee_dao_scroll']={untilTurn:50,untilMonth:150*12};S.ee.chains['cs']={step:2,branch:'L',visited:['u_save'],ended:false};S.ee.queue=['ee_spirit_flame'];");
  run('save();');
  const raw=g.storage.get('tutien_save_v2');
  ok('save() wrote JSON with ee key',typeof raw==='string'&&raw.includes('"ee"'));
  ok('saved ee.pending preserved',JSON.parse(raw).ee.pending==='u_save');
  ok('saved ee.turns preserved',JSON.parse(raw).ee.turns===42);
  ok('saved ee.history preserved',JSON.parse(raw).ee.history['u_save'].count===3);
  ok('saved ee.chains preserved',JSON.parse(raw).ee.chains['cs'].ended===false);
  const loaded=run('load();');
  ok('load() restores ee.pending',loaded.ee.pending==='u_save');
  ok('load() restores ee.turns',loaded.ee.turns===42);
  ok('load() restores ee.history',loaded.ee.history['u_save'].count===3);
  ok('load() restores ee.chains',loaded.ee.chains['cs'].ended===false);
  ok('load() restores ee.queue',Array.isArray(loaded.ee.queue)&&loaded.ee.queue[0]==='ee_spirit_flame');
  ok('load() preserves legacy fields',loaded.realm===2&&loaded.legacy===5&&loaded.gen===2&&loaded.name==='Nguyen Van A');
  const oldSave=JSON.stringify({m:2400,realm:2,qi:5000,stone:9,bdp:{},herb:3,pill:1,heal:1,alch:2,boost:0,root:'Chân linh căn (Hỏa, Mộc)',tname:'Phàm thể',mult:1.2,tl:false,rolling:false,rolled:true,rolls:1,legacy:0,gen:1,life:500,dead:false,log:[],name:'Tester',ev:2});
  const g2=loadGame({seed:14,storage:{tutien_save_v2:oldSave}});
  ok('old save without ee loads',g2.val('S.ee&&typeof S.ee.history==="object"&&Array.isArray(S.ee.queue)')===true);
  ok('old save preserves legacy fields',g2.val('(()=>{const s=load();return s.ev===2&&s.stone===9&&s.realm===2})()')===true);
}

console.log('\n12. Pending event restoration after reload');
{
  const g=fresh(15,'?events=v2');boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=2;S.m=100*12;S.stone=10;');
  run("EventEngine.register({id:'u_pend',title:'Pend',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  run("S.ee.pending='u_pend';");
  ok('pending event set before save',v('S.ee.pending')==='u_pend');
  run('save();');
  const raw=g.storage.get('tutien_save_v2');
  const g2=loadGame({seed:16,search:'?events=v2',storage:{tutien_save_v2:raw}});
  g2.run("EventEngine.register({id:'u_pend',title:'Pend',weight:1,priority:999,conditions:{realm:{min:0}},choices:[{id:'a',label:'A',effects:{stone:1}}]});");
  g2.run('S=load()');
  ok('after reload, pending restored',g2.val('S.ee.pending')==='u_pend');
  ok('hasPending true after reload',g2.val('EventEngine.hasPending(S)')===true);
}

console.log('\n13. Herb cultivation boundary conditions');
{
  const g=fresh(17);boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=0;S.m=100*12;S.herb=0;S.hqs=0;');
  const t0=v('plantT()');run('S.evT=1e12;S.pT=1e12;plantOnce();');
  ok('quick forage adds exactly 1 herb at realm 0',v('S.herb')===1);
  ok('quick forage advances time by plantT()',v('S.m')===100*12+t0);
  run('fxBusy=false;S.herb=3;S.hqs=3;alchemyOnce("qi");');
  ok('alchemy qi consumes 3 herbs',v('S.herb')===0);
  ok('alchemy qi advances 2 months',v('S.m')===100*12+t0+2);
  run('fxBusy=false;S.herb=2;S.hqs=2;alchemyOnce("qi");');
  ok('alchemy with 2 herbs leaves state unchanged',v('S.herb')===2&&v('S.pill')===0);
  run('fxBusy=false;S.realm=1;S.herb=5;S.hqs=5;alchemyOnce("bd");');
  const bdHerbs=v("DanDao.recipe(S,'bd').cost");
  ok('breakthrough alchemy consumes quoted herb cost',v('S.herb')===5-bdHerbs);
}

console.log('\n14. Alchemy resource consumption and calculations');
{
  const g=fresh(18);boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=0;S.m=100*12;S.herb=10;S.hqs=10;S.alch=0;S.pill=0;S.heal=0;');
  ok('avgQ() = hqs/herb = 1',v('avgQ()')===1);
  run('S.hqs=20;S.herb=10;');
  ok('avgQ() = 20/10 = 2',v('avgQ()')===2);
  run('S.herb=3;S.hqs=3;');
  const p=v("DanDao.quote(S,'qi').success");
  ok('DanDao.quote qi success is within [0.15,0.92]',p>=0.15&&p<=0.92);
  run('EventEngine.setEnabled(false);S.pill=0;S.alch=0;S.herb=3;S.hqs=3;S.evT=1e12;S.pT=1e12;');
  run('for(let i=0;i<50&&S.pill===0;i++){fxBusy=false;if(S.herb<3){S.herb=3;S.hqs=3;}if(S.herb>=3){alchemy("qi");}}');
  const afterAlch=v('({herb:S.herb,hqs:S.hqs,pill:S.pill,alch:S.alch,m:S.m})');
  ok('alchemy consumed herbs',afterAlch.herb===0);
  ok('alchemy reduced hqs',afterAlch.hqs===0);
  ok('alchemy eventually succeeds: pill +1',afterAlch.pill===1);
  ok('alchemy awards one experience per attempt, including failures',afterAlch.alch===(afterAlch.m-100*12)/2&&afterAlch.alch>=1);
  ok('alchemy advances 2 months per attempt',afterAlch.m>=100*12+2);
  run('EventEngine.setEnabled(true);');
}

console.log('\n15. Seclusion boundary conditions');
{
  const g=fresh(19);boot(g);
  const run=c=>g.run(c);const v=c=>val(g,c);
  run('EventEngine.setEnabled(true);S.realm=0;S.m=100*12;S.dead=false;');
  run('S.realm=0;S.m=100*12;bequan(12);');
  ok('bequan(12) at realm 0 advances 12 months',v('S.m')===100*12+12);
  run('EventEngine.setEnabled(false);fxBusy=false;S.realm=1;S.m=100*12;bequan(60);');
  ok('bequan(60) at realm 1 advances 60 months',v('S.m')===100*12+60);
  run('EventEngine.setEnabled(true);');
  run('S.life=100;S.m=95*12;S.dead=false;');
  const hasAskConfirm=v('typeof askConfirm==="function"');
  ok('askConfirm is a function',hasAskConfirm===true);
  run('S.realm=0;S.qi=need();');
  const cultRes=throws(()=>{run('cult(1);');});
  ok('cult at max qi does not throw',!cultRes);
  ok('cult at max qi stops at need',v('S.qi>=need()')===true);
}

console.log('\nUNIT TESTS: '+pass+' passed, '+fail+' failed in '+((Date.now()-t0)/1000).toFixed(1)+'s');
if(fail)console.log('FAILED: '+problems.join('; '));
process.exit(fail?1:0);
