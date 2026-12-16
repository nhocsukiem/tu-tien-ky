'use strict';
// Seeded stress sample for the last 24 months of a life. This is not a full-life
// balance comparison: it isolates age, vitality and resource accounting by mode.
const {loadGame}=require('./harness');
const game=loadGame({seed:270000});
const sample=game.run(`(function(index){
  S=newLife(0,1);
  const modes=['normal','pill','refine','death','mixed'];
  const strategy=modes[index%5];
  S.realm=2;S.life=LIFE[2];DaoCo.restore(S);
  S.rolling=false;S.paused=true;S.m=S.life*12-24;S.qi=Math.floor(need(S)*.4);
  S.pill=2;S.evT=1e9;S.pT=1e9;
  DanDao.restore(S);Seclusion.restore(S);SaveManager.restoreWorld(S);
  EventEngine.setEnabled(false);
  if(strategy==='refine'){S.danDao.toxicity=40;S.danDao.month=S.m}
  const startMonth=S.m,startQi=S.qi,startToxin=DanDao.read(S).toxicity;
  function begin(mode,months){
    const options={mode,limitMonths:months,pillId:'qi',refineTarget:'detox',
      stop:{full:false,lowLife:false,pillOut:false,toxicity:false,injury:false,breakthrough:false}};
    if(!Seclusion.enter(S,options))throw Error('Cannot enter '+mode);
  }
  begin(strategy==='mixed'?'normal':strategy,strategy==='mixed'?6:12);
  for(let tick=0;tick<(strategy==='mixed'?6:12)&&!S.dead;tick++)seclusionTick();
  if(!S.dead&&S.seclusion.active)Seclusion.exit(S);
  const first=S.seclusion.lastSummary;
  if(strategy==='mixed'&&!S.dead){
    begin('pill',6);
    for(let tick=0;tick<6&&!S.dead;tick++)seclusionTick();
    if(!S.dead&&S.seclusion.active)Seclusion.exit(S);
  }
  const beforeDeath={months:S.m-startMonth,qi:S.qi-startQi,pills:2-S.pill,
    toxin:DanDao.read(S).toxicity-startToxin,lifeDamage:S.seclusion.lifeDamage,
    remaining:Seclusion.remainingLifeMonths(S),dead:S.dead};
  if(!S.dead)advance(Math.ceil(Seclusion.remainingLifeMonths(S)),true,'cultivation');
  if(!S.dead)throw Error('Life did not finish');
  if(S.pill<0||beforeDeath.lifeDamage<0||beforeDeath.months<0)throw Error('Invalid accounting');
  return {strategy,...beforeDeath,deathMonth:S.m-startMonth,firstMonths:first?.months||0};
})`);
const totals={};
const count=10000;
for(let index=0;index<count;index++){
  game.reseed(270000+Math.floor(index/5));
  const result=game.val('('+sample.toString()+')('+index+')');
  const row=totals[result.strategy]??={n:0,qi:0,months:0,deathMonth:0,damage:0,pills:0,toxin:0,earlyDeaths:0};
  row.n++;row.qi+=result.qi;row.months+=result.months;row.deathMonth+=result.deathMonth;
  row.damage+=result.lifeDamage;row.pills+=result.pills;row.toxin+=result.toxin;
  row.earlyDeaths+=Number(result.dead);
}
for(const row of Object.values(totals))for(const key of ['qi','months','deathMonth','damage','pills','toxin'])
  row[key]=Math.round(row[key]/row.n*100)/100;
console.log(JSON.stringify({scope:'24-month paired late-life stress sample, not full-life balance',seedRange:[270000,271999],count,totals},null,2));
