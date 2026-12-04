'use strict';
// Seeded policy simulation. All state transitions and random outcomes use production scripts via harness.
const fs=require('node:fs');
const path=require('node:path');
const {loadGame}=require('./harness');
const BASE=0xDA0C0;
const REPS=Number(process.env.PHASE6_REPS||210); // Default: 10,080 lifetimes.
const out=process.env.PHASE6_OUTPUT||path.join(__dirname,'results','local','phase6-simulation.json');
const game=loadGame({seed:BASE});
game.ctx.simSeed=n=>game.reseed(n);
game.run(`
const SIM_POLICIES=['fast','balanced','maximum','opportunity','legacy-save','legacy-no-bonus'];
const SIM_ROOTS=[
  {id:'nguy',root:'Ngụy linh căn (Kim, Mộc, Thủy, Hỏa)',mult:.6,tl:false},
  {id:'chan',root:'Chân linh căn (Kim, Mộc)',mult:1.2,tl:false},
  {id:'bien-di',root:'Biến dị linh căn (Lôi)',mult:2,tl:false},
  {id:'thien',root:'Thiên linh căn (Kim)',mult:2.2,tl:true}
];
function simNew(seed,root,tight,legacySave,legacyStart){
  simSeed(seed);
  S=newLife(legacyStart,legacyStart?5:1);S.name='Mô phỏng';S.rolling=false;S.paused=true;
  S.root=root.root;S.mult=root.mult;S.tl=root.tl;S.tname='Phàm thể';
  S.life=tight?80:LIFE[0];S.evT=1e9;S.pT=1e9;
  S.stone=50;S.herb=90;S.hqs=0;
  LinhDuoc.restore(S);DanDao.restore(S);EventEngine.restoreState(S);
  if(legacySave){
    const old={...S};delete old.daoCo;
    localStorage.setItem(KEY,JSON.stringify(old));
    S=load();
    if(!S||S.daoCo.preparation.purity!==40)throw Error('legacy migration failed, seed '+seed);
  }
  // Equal gameplay RNG start for paired strategies, regardless of fixture construction/load draws.
  simSeed(seed^0x9e3779b9);
}
function simPrepare(policy,counts){
  if(policy==='fast'||policy.startsWith('legacy'))return 0;
  let months=0;
  if(policy==='opportunity'&&S.realm===0){
    for(const [eventId,choice,activity] of [
      ['ee_dao_co_spring','purify','explore'],['ee_dao_co_cave','strengthen','quan']]){
      const ee=EventEngine.ensureState(S);
      ee.pending=eventId;ee.pendingActivity=activity;
      const result=EventEngine.choose(S,choice);
      if(result.ok)counts.opportunities++;
      else {ee.pending=null;ee.pendingActivity=null}
    }
  }
  const target=policy==='maximum'?'maximum':'balanced';
  const targetMet=()=>{
    const p=DaoCo.predict(S);
    if(!p)return false;
    if(target==='maximum')return S.realm===0?p.grade==='thien':S.realm===1?p.grade===9:p.grade==='tuPhu';
    return S.realm===0?p.grade==='dia'||p.grade==='thien':S.realm===1?p.grade>=5:p.grade==='chan'||p.grade==='tuPhu';
  };
  // Decision queues are policy only; DaoCo.quote/apply and advance determine every cost and result.
  const plan=target==='maximum'
    ?['purity','purity','purity','compression','compression','compression','compression',
      'meridians','meridians','meridians','purity','stability','meridians']
    :policy==='opportunity'&&S.realm===0
      ?['purity','purity','compression','compression','meridians','meridians']
    :['purity','purity','purity','compression','compression','meridians','meridians'];
  for(const id of plan){
    if(targetMet())break;
    if(S.dead||S.qi<need()*.75)break;
    const q=DaoCo.quote(S,id);
    if(q.reason)continue;
    const before=S.m;
    if(!DaoCo.apply(S,id))throw Error('preparation quote/apply disagreement');
    advance(q.action.months,true,'meditate');
    finishActivity('quan');
    months+=S.m-before;
    counts.actions++;
  }
  return months;
}
function simPill(counts){
  let guard=0;
  while(!S.dead&&bdHave()<1&&guard++<32){
    const quote=DanDao.quote(S,'bd');
    if(!quote.r)throw Error('no breakthrough recipe at realm '+S.realm);
    while(S.herb<quote.r.cost&&!S.dead)plantOnce();
    if(S.dead)break;
    const before=S.herb,receipt=alchemyOnce('bd');
    if(!receipt)throw Error('alchemy returned no receipt');
    counts.herbs+=before-S.herb;
    counts.brews++;
    if(receipt.produced)counts.pillsMade+=receipt.produced;
  }
  return bdHave()>0;
}
function simLife(policy,root,tight,seed,legacyStart){
  simNew(seed,root,tight,policy==='legacy-save',legacyStart);
  const counts={actions:0,opportunities:0,herbs:0,brews:0,pillsMade:0,pillsUsed:0,
    stones:0,attempts:0,successes:0,failures:0,prepMonths:0,cultMonths:0};
  const milestones=[];let guard=0;
  while(!S.dead&&S.realm<3&&guard++<5000){
    const realm=S.realm;
    // One-year meditation is an available production action; cult applies all real gain modifiers.
    while(!S.dead&&S.qi<need()*.75&&guard++<5000){const before=S.m;cult(12,'quan');counts.cultMonths+=S.m-before}
    if(S.dead)break;
    counts.prepMonths+=simPrepare(policy,counts);
    while(!S.dead&&S.qi<need()&&guard++<5000){const before=S.m;cult(12,'quan');counts.cultMonths+=S.m-before}
    if(S.dead)break;
    if(!simPill(counts)||S.dead)break;
    if(S.realm>0){const before=S.stone;useStone();counts.stones+=before-S.stone}
    if(!canBreak())break;
    const beforeRealm=S.realm,beforePill=bdHave();
    counts.attempts++;
    breakthrough();
    counts.pillsUsed+=beforePill-bdHave();
    if(S.realm>beforeRealm){
      counts.successes++;
      milestones.push({realm:S.realm,age:S.m/12,life:S.life,quality:DaoCo.history(S).at(-1),
        bonus:DaoCo.bonus(S)});
    }else counts.failures++;
    if(realm===S.realm&&S.dead)break;
  }
  if(guard>=5000&&!S.dead)throw Error('simulation guard reached at seed '+seed);
  const reached=S.realm;
  const premature=!!S.dead&&reached<3;
  if(!S.dead&&S.realm>=3){
    // Close the observed life through the actual time/death function after the three quality milestones.
    advance(Math.max(0,S.life*12-S.m),true,'meditate');
  }
  return {policy,root:root.id,tight,seed,legacyStart,reached,premature,dead:S.dead,age:S.m/12,
    bonus:DaoCo.bonus(S),quality:{...S.daoCo.quality},milestones,counts};
}
function simBatch(reps){
  const rows=[];
  for(const policy of SIM_POLICIES)for(const root of SIM_ROOTS)for(const tight of [false,true])
    for(let rep=0;rep<reps;rep++){
      const seed=${BASE}+SIM_ROOTS.indexOf(root)*10000+(tight?5000:0)+rep;
      const legacyStart=rep<Math.floor(reps/2)?0:20;
      try{rows.push(simLife(policy,root,tight,seed,legacyStart))}
      catch(e){throw Error('policy='+policy+' root='+root.id+' tight='+tight+' seed='+seed+': '+e.stack)}
    }
  return rows;
}
`);
const start=Date.now();
const caseSpec=process.env.PHASE6_CASE;
const rows=caseSpec?(()=>{
  const [policy,root,tight,seed,legacy]=caseSpec.split(',');
  if(!['fast','balanced','maximum','opportunity','legacy-save','legacy-no-bonus'].includes(policy)||
    !['nguy','chan','bien-di','thien'].includes(root)||!['true','false'].includes(tight)||
    !Number.isSafeInteger(Number(seed))||![0,20].includes(Number(legacy)))throw Error('Invalid PHASE6_CASE');
  return [game.val(`simLife(${JSON.stringify(policy)},SIM_ROOTS.find(r=>r.id===${JSON.stringify(root)}),${tight},${Number(seed)},${Number(legacy)})`)];
})():game.val(`simBatch(${REPS})`);
const result={command:caseSpec?`$env:PHASE6_CASE='${caseSpec}'; node dev/phase6-sim.cjs`:REPS===210?'node dev/phase6-sim.cjs':`$env:PHASE6_REPS=${REPS}; node dev/phase6-sim.cjs`,node:process.version,baseSeed:BASE,reps:REPS,
  assumptions:['Four fixed root multipliers from production rollTraits, Phàm thể',
    'Half of matched seeds start with 0 legacy/gen 1; half with 20 legacy/gen 5 via production newLife',
    'Normal life=120, constrained life=80 at birth; later lifespan gains use production breakthrough',
    'Initial stone=50, herb=90; alchemy consumes real herbs and time, stone formation consumes real stone',
    'One-year meditation for cultivation; scripted opportunity case is an upper bound, not natural spawn frequency',
    'Observation ends at Nguyên Anh or premature death; survivors age out through production advance/die'],
  durationMs:Date.now()-start,lifetimes:rows.length,rows};
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,JSON.stringify(result));
console.log(JSON.stringify({path:out,lifetimes:rows.length,durationMs:result.durationMs,
  reached3:rows.filter(x=>x.reached>=3).length,premature:rows.filter(x=>x.premature).length}));
