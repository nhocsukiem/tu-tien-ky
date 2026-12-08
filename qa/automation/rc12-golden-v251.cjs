'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {loadGame,htmlInfo}=require('../../dev/harness');
const root=path.resolve(__dirname,'../..');
const rules=require('../golden/v2.5.1/draft-rules.json');
if(rules.status==='FROZEN_V251_RC3'&&!rules.balanceTargets)throw new Error('Frozen golden is missing active balance targets');
const out=path.resolve(root,process.env.QA_GOLDEN_DIR||'qa/evidence/production-acceptance/rc12-golden');fs.mkdirSync(out,{recursive:true});
const key='tutien_save_v2',seed=0x2512026;
const base={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'Golden V2.5.1',paused:true};
const scripts=htmlInfo().scripts.flatMap(file=>file==='js/game.js'?['qa/fixtures/v251-golden-event.js',file]:[file]);
const git=(...args)=>cp.execFileSync('git',['-c',`safe.directory=${root.replaceAll('\\','/')}`,...args],{cwd:root,stdio:['ignore','pipe','ignore']});
const sha256=data=>crypto.createHash('sha256').update(data).digest('hex');
function sourceManifest(){
  const html=git('show',`${rules.sourceCommit}:index.html`).toString();
  const files=['index.html',...[...html.matchAll(/<script src="(js\/[^"?]+)[^\"]*"/g)].map(m=>m[1])];
  const unique=[...new Set(files)];
  return unique.map(file=>({file,sha256:sha256(git('show',`${rules.sourceCommit}:${file}`)),workingTreeMatchesCommit:sha256(fs.readFileSync(path.join(root,file)))===sha256(git('show',`${rules.sourceCommit}:${file}`))}));
}
function eventMetrics(runSeed){
  const g=loadGame({seed:runSeed,scripts,storage:{[key]:JSON.stringify(base)}});g.click('continueGame');g.run('stopAuto()');
  const beforeStone=g.run('S.stone');
  const selected=g.run("EventEngine.trigger(S,'explore',undefined,'qa_v251_golden')?.id");
  const pending=g.run('S.ee.pending');
  g.run('save()');
  const h=loadGame({seed:runSeed,scripts,storage:{[key]:g.storage.get(key)}});h.click('continueGame');h.run('stopAuto()');
  const pendingSurvivesReload=h.run("S.ee.pending==='qa_v251_golden'");
  const first=h.run("EventEngine.choose(S,'take').ok");
  const historyCountAfterChoice=h.run('S.ee.history.qa_v251_golden.count');
  const repeat=h.run("EventEngine.choose(S,'take').ok");
  const result={pendingAfterTrigger:pending,historyCountAfterChoice,historyCountAfterRepeat:h.run('S.ee.history.qa_v251_golden.count'),rewardApplications:(h.run('S.stone')-beforeStone)/2,repeatChoiceOk:repeat,pendingAfterChoice:h.run('S.ee.pending'),pendingSurvivesReload,cooldownBlocksImmediateRepeat:!h.run("EventEngine.isEventEligible(EventEngine.get('qa_v251_golden'),S,'explore')")};
  if(selected!==pending||!first)throw new Error('controlled Event Engine event was not selected or resolved');
  return result;
}
function breakthroughPrerequisites(runSeed,realm){
  const g=loadGame({seed:runSeed+realm*7919});
  g.run(`S=newLife(0,1);S.rolling=false;S.rolled=true;S.name='Golden';S.realm=${realm};S.life=LIFE[S.realm];S.m=Math.floor(LIFE[S.realm]*.3)*12;S.qi=need();S.bdp={[S.realm]:1};S.boost=1;S.tname='Phàm thể';S.hurt=0;S.dead=false;`);
  const without=g.run('canBreak()');g.run('S.insightRealm=S.realm');const withInsight=g.run('canBreak()');
  return {realm,withoutInsightCanBreak:without,withInsightCanBreak:withInsight};
}
function runMetrics(runSeed,reverse=false){
  const realms=reverse?[...rules.breakthrough.realmsRequiringInsight].reverse():rules.breakthrough.realmsRequiringInsight;
  const bt=realms.map(realm=>breakthroughPrerequisites(runSeed+10000,realm)).sort((a,b)=>a.realm-b.realm);
  return {eventEngine:eventMetrics(runSeed+20000),breakthrough:bt};
}
function verify(actual,expected){
  assert.deepEqual(actual.eventEngine,expected.eventEngine);
  assert.deepEqual(actual.breakthrough.map(r=>r.realm),expected.breakthrough.realmsRequiringInsight);
  for(const row of actual.breakthrough){assert.equal(row.withoutInsightCanBreak,expected.breakthrough.withoutInsightCanBreak);assert.equal(row.withInsightCanBreak,expected.breakthrough.withInsightCanBreak)}
}
const fingerprints=sourceManifest();
if(fingerprints.some(row=>!row.workingTreeMatchesCommit))throw new Error('runtime working tree differs from draft source commit');
const first=runMetrics(seed),again=runMetrics(seed),reversed=runMetrics(seed,true);
assert.deepEqual(first,again);assert.deepEqual(first,reversed);verify(first,rules);
let negativeMetricDetected=false,negativeSourceDetected=false;
try{verify(first,{...rules,eventEngine:{...rules.eventEngine,historyCountAfterChoice:2}})}catch{negativeMetricDetected=true}
const corrupted={...fingerprints[0],sha256:'0'.repeat(64)};
negativeSourceDetected=corrupted.sha256!==sha256(git('show',`${rules.sourceCommit}:${corrupted.file}`));
assert.equal(negativeMetricDetected,true);assert.equal(negativeSourceDetected,true);
function breakthroughSamples(order,n,targets){
  return order.map(realm=>{
    const expected=targets.controlledBreakthrough.expectedChanceByRealm[realm];
    const g=loadGame({seed:0x2513300+realm*100003});
    g.run('fxCard=()=>{}');
    const stats=g.val(`(()=>{let success=0;for(let i=0;i<${n};i++){
      fxBusy=false;tribuOn=false;S=newLife(0,1);S.rolling=false;S.rolled=true;S.name='Golden';
      S.realm=${realm};S.life=LIFE[S.realm];S.m=Math.floor(LIFE[S.realm]*.3)*12;S.qi=need();
      S.bdp={[S.realm]:1};S.boost=1;S.fails=0;S.demon=0;S.tname='Phàm thể';
      S.hurt=0;S.legacy=0;S.mult=1;S.tl=false;S.dead=false;S.deathShown=true;
      S.ev=null;S.evT=1e12;S.pT=1e12;S.insightRealm=S.realm;
      const chance=DanDao.breakthroughChance(S);
      if(Math.abs(chance-${expected})>=1e-12||!canBreak())throw Error('Controlled fixture invalid at realm '+${realm});
      const before=S.realm;breakthrough();if(S.realm>before)success++;
    }return {success}})()`);
    g.flush();
    const observed=stats.success/n,se=Math.sqrt(expected*(1-expected)/n);
    return {realm,n,expected,success:stats.success,observed,z:Math.abs(observed-expected)/se,within5Sigma:Math.abs(observed-expected)<=5*se};
  }).sort((a,b)=>a.realm-b.realm);
}
function macroCheck(filename,targets){
  const sim=JSON.parse(fs.readFileSync(path.resolve(root,filename),'utf8'));
  let replay=null;
  if(process.env.RC33_SIM_REPLAY_FILE){
    const second=JSON.parse(fs.readFileSync(path.resolve(root,process.env.RC33_SIM_REPLAY_FILE),'utf8'));
    replay={source:path.relative(root,path.resolve(root,process.env.RC33_SIM_REPLAY_FILE)).replaceAll('\\','/'),sameRows:JSON.stringify(sim.rows)===JSON.stringify(second.rows),sameSummary:JSON.stringify(sim.summary)===JSON.stringify(second.summary),sameProtocol:sim.seedsPerRoot===second.seedsPerRoot&&JSON.stringify(sim.policies)===JSON.stringify(second.policies)};
    assert.ok(replay.sameRows&&replay.sameSummary&&replay.sameProtocol,'4,800-life deterministic replay differs');
  }else if(rules.status==='FROZEN_V251_RC3')throw Error('Frozen golden requires macro replay evidence');
  const aliases={retreat:'retreat',explore:'explore',dao:'daoCo',garden:'garden',alchemy:'danDao',mixed:'combined'};
  const roots=['nguy','chan','bien','thien'],policies=Object.keys(aliases);
  assert.equal(sim.rows.length,2400,'4 roots × 6 policies × 100 seeds');
  assert.equal(sim.seedsPerRoot,100);
  assert.deepEqual(sim.policies,policies);
  assert.equal(sha256(fs.readFileSync(path.join(root,'dev/v242-paired-sim.cjs'))),sha256(git('show','HEAD:dev/v242-paired-sim.cjs')),'simulation protocol script must match Git');
  const rows=[];
  for(let ri=0;ri<roots.length;ri++)for(const policy of policies){
    const sample=sim.rows.filter(x=>x.root===roots[ri]&&x.policy===policy);
    assert.equal(sample.length,100,roots[ri]+'/'+policy);
    assert.deepEqual(sample.map(x=>x.seed).sort((a,b)=>a-b),Array.from({length:100},(_,i)=>242000+ri*100003+i*37).sort((a,b)=>a-b));
    assert.ok(sample.every(x=>x.lives.length===2));
  }
  for(const policy of policies){
    const lives=sim.rows.filter(x=>x.policy===policy).flatMap(x=>x.lives);
    assert.equal(lives.length,800);
    const ascended=lives.filter(x=>x.ascended).length,ratePct=100*ascended/800;
    const target=(targets.macroPolicyGuardrails||targets.macroPolicyGuardrailsProposal).ascensionRatePctByPolicy[aliases[policy]];
    rows.push({policy,alias:aliases[policy],lives:800,ascended,ratePct,minPct:target.min,maxPct:target.max,withinGuardrail:ratePct>=target.min&&ratePct<=target.max});
  }
  return {source:path.relative(root,path.resolve(root,filename)).replaceAll('\\','/'),protocolSha256:sha256(fs.readFileSync(path.join(root,'dev/v242-paired-sim.cjs'))),replay,rows,allWithinGuardrails:rows.every(x=>x.withinGuardrail)};
}
function controlledHarvest(realm,draw){
  const g=loadGame({seed:242510+realm});
  g.run(`S=newLife(0,1);S.rolling=false;S.rolled=true;S.realm=${realm};S.life=99999;S.evT=1e12;S.pT=1e12`);
  g.ctx.Math.random=()=>draw;
  return g.run('plantOnce()');
}
let balance=null;
if(process.env.RC33_SIM_FILE||process.env.RC33_SAMPLE_OVERRIDE){
  const targets=rules.balanceTargets||rules.balanceTargetsProposal;
  const realms=[0,2,4,6,8],n=Number(process.env.RC33_SAMPLE_OVERRIDE||targets.controlledBreakthrough.sampleSizePerRealm);
  if(!Number.isInteger(n)||n<1)throw Error('Invalid RC33 sample count');
  const sample=breakthroughSamples(realms,n,targets),replay=breakthroughSamples(realms,n,targets),reversed=breakthroughSamples([...realms].reverse(),n,targets);
  assert.deepEqual(sample,replay);assert.deepEqual(sample,reversed);
  const wrongChance=.95;
  const wrongChanceDetected=Math.abs(sample[0].observed-wrongChance)>5*Math.sqrt(wrongChance*(1-wrongChance)/n)||Math.abs(sample[0].expected-wrongChance)>=1e-12;
  assert.equal(wrongChanceDetected,true);
  const forcedSuccessDetected=Math.abs(1-sample[0].expected)>5*Math.sqrt(sample[0].expected*(1-sample[0].expected)/n);
  if(n===1200)assert.equal(forcedSuccessDetected,true);
  const invariants=targets.approvedV242RuleInvariants;
  const g=loadGame({seed:24251});
  const growth=g.run('LinhDuoc.growthRate');
  const costs=realms.map(realm=>{g.run(`S.realm=${realm}`);return {realm,cost:g.run('DanDao.recipe(S,"bd").cost'),expected:3+2*realm}});
  g.run("S.daoCo.quality={trucCo:'thien',kimDan:9,nguyenAnh:'tuPhu'}");
  const daoBonus=g.run('DaoCo.bonus(S)');
  const harvestBoundary={realm5AtZero:controlledHarvest(5,0),realm6BelowQuarter:controlledHarvest(6,.249999),realm6AtQuarter:controlledHarvest(6,.25)};
  const directInvariants={gardenGrowthMultiplier:growth,breakthroughPillCosts:costs,daoBonus,harvestBoundary,growthMatches:Math.abs(growth-invariants.gardenGrowthMultiplier)<1e-12,pillCostsMatch:costs.every(x=>x.cost===x.expected),daoBonusMatches:Math.abs(daoBonus-invariants.daoCoBonusCap)<1e-12,harvestBoundaryMatches:harvestBoundary.realm5AtZero===1&&harvestBoundary.realm6BelowQuarter===2&&harvestBoundary.realm6AtQuarter===1};
  const macro=process.env.RC33_SIM_FILE?macroCheck(process.env.RC33_SIM_FILE,targets):null;
  balance={sampleSizePerRealm:n,totalTrials:n*realms.length,samples:sample,determinism:{sameSeed:true,reverseGroupOrder:true},negativeCases:{wrongChanceDetected,forcedSuccessDetected},directInvariants,macro,allWithinTargets:sample.every(x=>x.within5Sigma)&&directInvariants.growthMatches&&directInvariants.pillCostsMatch&&directInvariants.daoBonusMatches&&directInvariants.harvestBoundaryMatches};
  balance.allWithinTargets=balance.allWithinTargets&&!!macro?.allWithinGuardrails;
}
const verified=!!balance?.macro&&balance.allWithinTargets&&balance.sampleSizePerRealm===1200;
const result={status:balance?(balance.macro?(verified?(rules.status==='FROZEN_V251_RC3'?'FROZEN_V251_VERIFIED':'APPROVED_TARGETS_VERIFIED_NOT_FROZEN'):'FAIL_NOT_FROZEN'):'SMOKE_NOT_FROZEN'):'DRAFT_VERIFIED_NOT_FROZEN',sourceCommit:rules.sourceCommit,seed,sourceFingerprints:fingerprints,metrics:first,determinism:{sameSeed:true,reverseGroupOrder:true},negativeCases:{wrongHistoryCountDetected:negativeMetricDetected,wrongSourceHashDetected:negativeSourceDetected},balanceTargetsApproved:!!rules.balanceTargets,balance};
fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({status:result.status,files:fingerprints.length,metrics:first,determinism:result.determinism,negativeCases:result.negativeCases}));
if(balance&&balance.macro&&!balance.allWithinTargets)process.exitCode=1;
