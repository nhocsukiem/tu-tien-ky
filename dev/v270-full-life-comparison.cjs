'use strict';
// Paired full-life policy comparison. V242_GAME_ROOT selects a clean production extraction.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.env.V242_GAME_ROOT||path.join(__dirname,'..'));
const {loadGame}=require(path.join(root,'dev','harness.js'));
const count=Number(process.env.V242_SEEDS||100);
if(!Number.isInteger(count)||count<100)throw Error('V242_SEEDS must be >= 100');
const requestedMode=process.env.V270_MODE||null;
if(requestedMode&&!['normal','pill','refine','death','mixed'].includes(requestedMode))throw Error('Invalid V270_MODE');
const game=loadGame({seed:242000});
game.ctx.simSeed=n=>game.reseed(n);
game.ctx.balRequestedMode=requestedMode;
game.run(String.raw`
const BAL_ROOTS=[
  {id:'nguy',name:'Ngụy linh căn (Kim, Mộc, Thủy, Hỏa)',mult:.6,tl:false},
  {id:'chan',name:'Chân linh căn (Kim, Mộc)',mult:1.2,tl:false},
  {id:'bien',name:'Biến dị linh căn (Lôi)',mult:2,tl:false},
  {id:'thien',name:'Thiên linh căn (Kim)',mult:2.2,tl:true}
];
const BAL_POLICIES=['retreat','explore','dao','garden','alchemy','mixed'];
const BAL_DAO_PLAN=[...Array(4).fill('purity'),...Array(5).fill('compression'),...Array(4).fill('meridians'),'stability'];
// Visual cards are not gameplay state; suppress them while running in the Node VM.
fxCard=()=>{};
function balRoot(root){S.root=root.name;S.mult=root.mult;S.tl=root.tl;S.tname='Phàm thể'}
function balStart(seed,root){
  simSeed(seed);
  S=newLife(0,1);S.name='Balance';S.rolling=false;S.paused=true;
  balRoot(root);S.evT=nextEv();S.pT=nextP();
  LinhDuoc.restore(S);DanDao.restore(S);EventEngine.restoreState(S);
}
function balPending(){
  if(EventEngine.hasPending(S)){
    const ev=EventEngine.get(S.ee.pending),choices=EventEngine.getChoicesFor(ev,S);
    const choice=choices.find(c=>c.enabled);
    if(!choice)throw Error('No enabled event choice '+ev.id);
    const result=EventEngine.choose(S,choice.id);
    if(!result.ok)throw Error('Event rejected '+ev.id+' '+result.reason);
    return true;
  }
  if(S.ev!=null){
    const event=EV[S.ev],i=event.o.findIndex(o=>!o.ok||o.ok());
    if(i<0)throw Error('No legacy event choice');pick(i);return true;
  }
  return false;
}
function balDao(){
  if(S.realm>=3||S.qi<need()*.75)return false;
  let months=0,step=BAL_DAO_PLAN.findIndex(id=>{const start=months;months+=DaoCo.actions[id].months;return start===S.daoCo.spent});
  if(step<0)return false;
  const id=BAL_DAO_PLAN[step],length=DaoCo.actions[id].months;
  if(S.m+length>=S.life*12||!DaoCo.apply(S,id))return false;
  S.daoCo.spent+=length;advance(length,true,'meditate');finishActivity('quan');return true;
}
function balGarden(counts){
  // A player stops tending plots after stocking enough for several breakthrough brews.
  if(S.herb>=bdHerbs()*3+10)return false;
  const d=LinhDuoc.sync(S),slots=LinhDuoc.slots(S);
  for(let i=0;i<slots;i++){
    const stage=LinhDuoc.stage(S,i);
    if(stage?.level>=2){const result=LinhDuoc.harvest(S,i);if(result){counts.gardenHerbs+=result.n;counts.seedsReturned+=result.seed;return true}}
    if(!stage){
      const seed=Object.keys(d.seeds).find(key=>LinhDuoc.seedSpecies(key).realm<=S.realm);
      if(seed&&LinhDuoc.sow(S,i,seed)){counts.sown++;return true}
    }
  }
  return false;
}
function balSeclude(months,counts,forceNormal=false,overrideMode=null){
  const requested=overrideMode|| (forceNormal?'normal':balRequestedMode==='mixed'?
    (S.pill>0?'pill':S.realm<3?'refine':'death'):balRequestedMode);
  let mode=requested;
  const refineTarget=ProgressiveCultivation.purification(S)&&DanDao.read(S).toxicity>0?'detox':
    ['purity','compression','meridians','stability'].find(id=>!DaoCo.quote(S,id).reason);
  if(mode==='pill'&&(!S.pill||!DanDao.dose(S,'qi')?.useful))mode='normal';
  if(mode==='refine'&&!refineTarget)mode='normal';
  if(mode==='death'&&S.life*12-S.m-(S.seclusion?.lifeDamage||0)<Math.max(120,months*5))mode='normal';
  const options={mode,limitMonths:months,pillId:'qi',pillInterval:12,refineTarget:refineTarget||'purity',
    stop:{full:false,lowLife:false,pillOut:false,toxicity:true,injury:true,breakthrough:true}};
  if(!Seclusion.enter(S,options)){
    mode='normal';options.mode='normal';
    if(!Seclusion.enter(S,options))throw Error('Seclusion rejected');
  }
  counts.seclusionSessions++;
  counts.seclusionModes[mode]++;
  let ticks=0;
  while(S.seclusion.active&&!S.dead&&S.seclusion.months<months&&ticks++<months*5+20){
    if(balPending()){counts.events++;continue}
    if(S.seclusion.breakthrough?.resolved){
      if(!S.seclusion.breakthrough.attempted)resolveSeclusionBreakthrough();
      break;
    }
    if(S.seclusion.paused||S.seclusion.stopReason)break;
    const before=S.m;seclusionTick();
    counts.seclusionMonths+=S.m-before;
    if(S.seclusion.breakthrough?.resolved)continue;
    if(S.m===before&&ProgressiveCultivation.minorBottleneck(S))break;
    if(S.m===before&&!S.seclusion.paused&&!balPending())throw Error('Seclusion made no progress '+JSON.stringify({
      realm:S.realm,qi:S.qi,need:need(),month:S.m,seclusion:S.seclusion.months,mode:S.seclusion.mode,
      breakthrough:S.seclusion.breakthrough,stop:S.seclusion.stopReason}));
  }
  if(ticks>=months*5+20)throw Error('Seclusion guard reached');
  while(!S.dead&&balPending())counts.events++;
  if(!S.dead&&S.seclusion.breakthrough?.resolved&&!S.seclusion.breakthrough.attempted)
    resolveSeclusionBreakthrough();
  if(S.seclusion.active&&!S.dead&&!Seclusion.exit(S))throw Error('Seclusion exit rejected');
  return true;
}
function balStep(policy,counts){
  if(S.m+(S.seclusion?.lifeDamage||0)>=S.life*12){die();return 'death'}
  if(balPending()){counts.events++;return 'event'}
  if(ProgressiveCultivation.minorBottleneck(S)){
    if(balRequestedMode&&typeof Seclusion.remainingLifeMonths==='function'){
      balSeclude(1,counts,true);counts.retreat++;return 'minor';
    }
    if(!Seclusion.enter(S,{mode:'normal',limitMonths:1}))throw Error('Minor seclusion rejected');
    seclusionTick();
    if(EventEngine.hasPending(S)||S.ev!=null)balPending();
    if(S.seclusion.breakthrough?.resolved&&!S.seclusion.breakthrough.attempted)
      resolveSeclusionBreakthrough();
    if(S.seclusion.active&&!Seclusion.exit(S))throw Error('Minor seclusion exit rejected');
    counts.retreat++;
    return 'minor';
  }
  if(S.qi>=need()){
    if(needsInsight(S)){
      seekInsight(false);
      if(!$('cf').hidden)$('cfy').onclick();
      counts.insight++;return 'insight';
    }
    if(!bdHave()){
      if(S.herb<bdHerbs()){
        if((policy==='garden'||policy==='mixed')&&balGarden(counts))return 'garden';
        const before=S.herb;plantOnce();counts.forageHerbs+=S.herb-before;counts.forages++;return 'forage';
      }
      const before=S.herb,result=alchemyOnce('bd');
      if(!result)throw Error('Breakthrough alchemy rejected');
      counts.herbsSpent+=before-S.herb;counts.brews++;counts.pills+=result.produced;return 'brew';
    }
    if(needPT()&&!S.boost){
      if(S.stone<ptCost()){explore();counts.explores++;return 'explore'}
      useStone();
    }
    if((balRequestedMode==='death'||balRequestedMode==='mixed')&&
       typeof Seclusion.remainingLifeMonths==='function'){
      const beforeRealm=S.realm,beforeFailures=S.totalFailures||0;
      balSeclude(60,counts,false,'death');
      counts.preparedBreakthroughs++;
      if(!S.dead&&S.realm===beforeRealm&&(S.totalFailures||0)===beforeFailures&&canBreak())breakthrough();
      counts.attempts+=(S.realm>beforeRealm?1:(S.totalFailures||0)>beforeFailures?1:0);
      if(S.realm>beforeRealm)counts.breakthroughs++;
      else if((S.totalFailures||0)>beforeFailures)counts.failures++;
      return 'prepared-breakthrough';
    }
    const before=S.realm;breakthrough();counts.attempts++;
    if(S.realm>before)counts.breakthroughs++;else counts.failures++;
    return 'breakthrough';
  }
  if((policy==='dao'||policy==='mixed')&&balDao()){counts.daoActions++;return 'dao'}
  if((policy==='garden'||policy==='mixed')&&balGarden(counts))return 'garden';
  if((policy==='alchemy'||policy==='mixed')&&S.herb>=bdHerbs()+6&&S.qi<need()*.75&&S.pill<2){
    const before=S.herb,result=alchemyOnce('qi');
    if(result){counts.herbsSpent+=before-S.herb;counts.brews++;counts.pills+=result.produced;return 'alchemy'}
  }
  if((policy==='alchemy'||policy==='mixed')&&S.pill>0&&S.qi<need()*.85&&
     balRequestedMode!=='pill'&&balRequestedMode!=='mixed'){
    const before=S.qi;eatPill('qi');if(S.qi>before){counts.pillsUsed++;return 'pill'}
  }
  if(policy==='alchemy'&&counts.retreat>0&&counts.retreat%3===0&&counts.alchemyForages<Math.floor(counts.retreat/3)){
    const before=S.herb;plantOnce();counts.forageHerbs+=S.herb-before;counts.forages++;counts.alchemyForages++;return 'forage';
  }
  if((policy==='explore'||policy==='mixed')&&counts.retreat>0&&counts.retreat%5===0&&counts.optionalExplores<Math.floor(counts.retreat/5)){
    explore();counts.explores++;counts.optionalExplores++;return 'explore';
  }
  let months=12*STEP();
  if((policy==='garden'||policy==='mixed')&&S.herb<bdHerbs()*3+10){
    for(const plot of S.garden.plots)if(plot){
      const sp=LinhDuoc.byId.get(plot.id),remaining=2*sp.months-plot.g;
      if(remaining>0)months=Math.min(months,Math.max(1,Math.ceil(remaining/(LinhDuoc.growthRate||1))));
    }
  }
  if(S.m+months<S.life*12){
    const pillSession=(balRequestedMode==='pill'||balRequestedMode==='mixed')&&S.pill>0&&
      S.qi<need()*.85&&!!DanDao.dose(S,'qi')?.useful;
    if(balRequestedMode&&typeof Seclusion.remainingLifeMonths==='function'&&
      (pillSession||counts.retreat%24===0))
      balSeclude(months,counts);
    else cult(months,'quan');
    counts.retreat++;return 'retreat';
  }
  cult(STEP());counts.cult++;return 'cult';
}
function balLife(policy,counts){
  let maxRealm=S.realm,guard=0;
  const startMonth=S.m;
  while(!S.dead&&guard++<12000){
    const before=S.m,action=balStep(policy,counts);
    if(S.m<before)throw Error('Time reversed '+action);
    maxRealm=Math.max(maxRealm,S.realm);
    if(!sane(S))throw Error('Invalid save '+action);
    if(balRequestedMode&&typeof Seclusion.remainingLifeMonths==='function'&&
      S.seclusion?.lifeDamage!==undefined&&!Number.isSafeInteger(S.seclusion.lifeDamage))
      throw Error('Invalid seclusion lifeDamage '+action);
  }
  if(!S.dead)throw Error('Life guard reached '+policy+' realm='+S.realm+' month='+S.m);
  return {realm:S.realm,maxRealm,ascended:S.realm===TOP,age:Math.floor(S.m/12),life:S.life,
    livedMonths:S.m-startMonth,daoBonus:DaoCo.bonus(S),death:S.dmsg,
    quality:{...S.daoCo?.quality},toxicity:DanDao.read(S).toxicity,
    purity:S.daoCo?.preparation?.purity||0,lifeDamage:S.seclusion?.lifeDamage||0,
    worldDevelopments:S.world?.progress?.retreatWorld?.serial||0,
    resources:{stone:S.stone||0,herb:S.herb||0,pill:S.pill||0}};
}
function balRun(seed,root,policy){
  balStart(seed,root);
  const lives=[],counts={events:0,insight:0,forageHerbs:0,forages:0,herbsSpent:0,brews:0,pills:0,
    explores:0,attempts:0,breakthroughs:0,failures:0,daoActions:0,gardenHerbs:0,seedsReturned:0,sown:0,
    pillsUsed:0,retreat:0,cult:0,optionalExplores:0,alchemyForages:0,
    seclusionSessions:0,seclusionMonths:0,preparedBreakthroughs:0,
    seclusionModes:{normal:0,pill:0,refine:0,death:0}};
  for(let life=0;life<2;life++){
    lives.push(balLife(policy,counts));
    if(life===0){reborn();S.rolling=false;S.paused=true;balRoot(root)}
  }
  return {seed,root:root.id,policy,lives,counts};
}
`);
if(process.env.V242_CASE){
  const [rootId,policy,seedText]=process.env.V242_CASE.split(',');
  const index=['nguy','chan','bien','thien'].indexOf(rootId);
  if(index<0||!['retreat','explore','dao','garden','alchemy','mixed'].includes(policy)||!Number.isSafeInteger(Number(seedText)))
    throw Error('Invalid V242_CASE; use root,policy,seed');
  console.log(JSON.stringify(game.val(`balRun(${Number(seedText)},BAL_ROOTS[${index}],${JSON.stringify(policy)})`)));
  process.exit(0);
}
const rows=[],start=Date.now();
const policies=process.env.V242_POLICIES?process.env.V242_POLICIES.split(','):['retreat','explore','dao','garden','alchemy','mixed'];
for(const rootDef of [['nguy',0],['chan',1],['bien',2],['thien',3]]){
  for(const policy of policies){
    for(let i=0;i<count;i++){
      const seed=242000+rootDef[1]*100003+i*37;
      try{rows.push(game.val(`balRun(${seed},BAL_ROOTS[${rootDef[1]}],${JSON.stringify(policy)})`))}
      catch(e){throw Error(rootDef[0]+'/'+policy+' seed '+seed+': '+e.stack)}
    }
    console.log('[PROGRESS]',rootDef[0],policy,count);
  }
}
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
const summary={};
for(const rootDef of ['nguy','chan','bien','thien'])for(const policy of policies){
  const sample=rows.filter(r=>r.root===rootDef&&r.policy===policy),lives=sample.flatMap(r=>r.lives);
  summary[rootDef+'/'+policy]={seeds:sample.length,lives:lives.length,
    ascensionRate:lives.filter(l=>l.ascended).length/lives.length,
    deathRate:lives.filter(l=>!l.ascended).length/lives.length,
    reachedRealm:Object.fromEntries(Array.from({length:10},(_,realm)=>[realm,lives.filter(l=>l.maxRealm>=realm).length/lives.length])),
    meanAge:avg(lives.map(l=>l.age)),meanLivedYears:avg(lives.map(l=>l.livedMonths/12)),
    meanMaxRealm:avg(lives.map(l=>l.maxRealm)),meanDaoBonus:avg(lives.map(l=>l.daoBonus)),
    meanCounts:Object.fromEntries(Object.keys(sample[0].counts).filter(key=>typeof sample[0].counts[key]==='number')
      .map(key=>[key,avg(sample.map(row=>row.counts[key]))])),
    modeSessions:Object.fromEntries(['normal','pill','refine','death'].map(mode=>
      [mode,avg(sample.map(row=>row.counts.seclusionModes[mode]))]))};
}
const output={version:process.env.V242_LABEL||'working',root,seedsPerRoot:count,policies,
  seclusionMode:requestedMode,durationMs:Date.now()-start,summary,rows};
const file=process.env.V242_OUT;
if(file){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(output));}
console.log('V242_PAIRED '+JSON.stringify({version:output.version,root,seedsPerRoot:count,policies,durationMs:output.durationMs,summary}));
