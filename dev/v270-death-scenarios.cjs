'use strict';
// Seeded boundary study for breakthrough preparation. Each attempt starts from a fresh life.
const {loadGame}=require('./harness');
const game=loadGame({seed:270000});
game.run(String.raw`
function deathScenario(realm,remaining,purity,mode){
  S=newLife(0,1);S.name='Cân bằng';S.rolling=false;S.paused=true;
  S.realm=realm;S.life=LIFE[realm];S.m=S.life*12-remaining;
  S.qi=need();S.bdp[realm]=1;S.insightRealm=realm;S.boost=realm?1:0;
  DaoCo.restore(S);S.daoCo.preparation.purity=purity;
  Seclusion.restore(S);if(realm===1)S.seclusion.stageCleared=8;
  S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false);
  const startMonth=S.m;
  const accepted=Seclusion.enter(S,{mode,limitMonths:60,stop:{full:false,lowLife:false,
    pillOut:false,toxicity:false,injury:false,breakthrough:true}});
  if(!accepted)return {accepted:false};
  let guard=0;
  while(!S.dead&&!S.seclusion.breakthrough?.resolved&&guard++<60)seclusionTick();
  const prepared=!!S.seclusion.breakthrough?.resolved;
  const base=DanDao.breakthroughChance(S),bonus=Seclusion.breakthroughBonus(S);
  const ageBefore=S.m;
  if(prepared&&!S.dead)resolveSeclusionBreakthrough();
  return {accepted:true,prepared,success:S.realm>realm,dead:S.dead,bonus,base,
    months:ageBefore-startMonth,remaining:Seclusion.remainingLifeMonths(S),
    quality:S.daoCo.quality,death:S.dmsg||null};
}
`);
const groups={};
for(const realm of [0,2])for(const remaining of [12,24,60,120])
  for(const purity of [40,90])for(const mode of ['normal','death']){
    const key=[realm,remaining,purity,mode].join('/');
    const row=groups[key]={realm,remaining,purity,mode,runs:200,accepted:0,prepared:0,success:0,
      deaths:0,bonus:0,months:0,remainingAfter:0};
    for(let i=0;i<200;i++){
      game.reseed(270000+i);
      const result=game.val(`deathScenario(${realm},${remaining},${purity},${JSON.stringify(mode)})`);
      if(!result.accepted)continue;
      row.accepted++;row.prepared+=Number(result.prepared);row.success+=Number(result.success);
      row.deaths+=Number(result.dead);row.bonus+=result.bonus;
      row.months+=result.months;row.remainingAfter+=result.remaining;
    }
    for(const field of ['bonus','months','remainingAfter'])row[field]=row.accepted?
      Math.round(row[field]/row.accepted*100)/100:null;
  }
console.log(JSON.stringify({scope:'seeded breakthrough boundary study; no Event Engine, no resource acquisition',
  seedRange:[270000,270199],groups},null,2));
