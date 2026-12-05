'use strict';
// Counterfactual balance study. This file never changes production formulas or saves.
const fs=require('node:fs');
const {loadGame}=require('./harness');
const roots=[['nguy',.6],['chan',1.2],['bien',2],['thien',2.2]];
const count=Number(process.env.V242_SEEDS||100);
if(!Number.isInteger(count)||count<100)throw Error('V242_SEEDS must be >= 100');
const actions=[...Array(4).fill('purity'),...Array(5).fill('compression'),...Array(4).fill('meridians'),'stability'];
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const round=n=>Math.round(n*100)/100;
const results={baseline:'v2.4.1',releaseCommit:'1835bd8d315a7583eaef6e6ef1c298d17e0460aa',seedsPerRoot:count,
  event:{candidate:{A:'current percentage',B:'percentage * (1 - 0.06 * realm)',C:'min(current percentage, 120 equivalent cultivation years)'},byRoot:{}},
  dao:{candidate:{A:'max attained bonus, current action time',B:'sum attained bonuses',C:'min(0.10, largest + 0.5 second + 0.25 third)',D:'max attained bonus, action time * 0.85'},byRoot:{}},
  alchemy:{candidate:{A:'19 herbs, 32 months per herb',B:'19 herbs, 1.25 expected herbs per 32-month forage',C:'19 herbs, six sustained plots with 25% faster growth',D:'15 herbs, 32 months per herb',E:'17 herbs, 1.15 expected herbs per 32-month forage'},byRoot:{}}};
function boot(seed,index){
  const game=loadGame({seed});
  game.click('rAuto');game.el('nameIn').value='Balance';game.run('render()');game.click('rGo');
  game.flush();game.run('stopAuto()');
  game.ctx.__rootMult=roots[index][1];
  game.run('S.mult=__rootMult*(S.tname==="Tam Dương Chi Thể"?1.5:S.tname==="Cửu Linh Kiếm Thể"?1.4:["Đoán Kim Chi Thể","Thổ Linh Chi Thể"].includes(S.tname)?1.2:1);S.life=99999;S.m=192;S.evT=1e9;S.pT=1e9;S.paused=true');
  return game;
}
function eventStudy(game){
  const rows=[];
  for(let realm=0;realm<9;realm++){
    game.ctx.__realm=realm;
    game.run('S.realm=__realm;S.qi=Math.floor(need()*.9);S.hurt=0;S.danDao.toxicity=0;S.danDao.month=S.m');
    const info=game.val('({qi:S.qi,need:need(),gain:cultivationGain(1,"cultivation")})');
    const a=info.qi-Math.floor(info.qi*.7);
    const b=info.qi-Math.floor(info.qi*(1-.3*(1-.06*realm)));
    const c=Math.min(a,info.gain*120*12);
    rows.push({realm,need:info.need,monthlyGain:info.gain,lossYears:{A:a/info.gain/12,B:b/info.gain/12,C:c/info.gain/12},
      lossPctBar:{A:a/info.need,B:b/info.need,C:c/info.need}});
  }
  return rows;
}
function bonusParts(q){return [q.trucCo==='thien'?.04:q.trucCo==='dia'?.02:0,
  Number.isInteger(q.kimDan)?Math.max(0,Math.min(6,q.kimDan-1))*.0075:0,
  q.nguyenAnh==='tuPhu'?.08:q.nguyenAnh==='chan'?.04:0];}
function daoStudy(game){
  const quality={},at=[],cost=[];
  for(let source=0;source<3;source++){
    game.ctx.__realm=source;
    game.run('S.realm=__realm;S.qi=Math.ceil(need()*.8);S.hurt=0;S.evT=1e9;S.pT=1e9');
    let invested=0;
    for(const id of actions){
      game.ctx.__action=id;
      if(!game.run('DaoCo.apply(S,__action)'))throw Error('Dao action rejected '+source+' '+id);
      const months=game.run('DaoCo.actions[__action].months');
      invested+=months;game.ctx.__months=months;
      game.run('advance(__months,true,"meditate")');
    }
    const prediction=game.val('DaoCo.predict(S)');
    game.run('S.realm++;S.qi=0');game.ctx.__prediction=prediction;
    if(!game.run('DaoCo.commit(S,__prediction)'))throw Error('Dao commit rejected');
    quality[prediction.key]=prediction.grade;at.push(prediction.grade);cost.push(invested);
  }
  const saved={A:0,B:0,C:0,D:0},byRealm=[];
  for(let realm=1;realm<9;realm++){
    game.ctx.__realm=realm;
    game.run('S.realm=__realm;S.qi=0;S.danDao.toxicity=0;S.danDao.month=S.m');
    const base=game.val('({need:need(),monthly:gain()})');
    const attained={trucCo:quality.trucCo};
    if(realm>=2)attained.kimDan=quality.kimDan;
    if(realm>=3)attained.nguyenAnh=quality.nguyenAnh;
    const parts=bonusParts(attained).sort((a,b)=>b-a);
    const bonuses={A:parts[0],B:parts.reduce((s,v)=>s+v,0),C:Math.min(.10,parts[0]+(parts[1]||0)*.5+(parts[2]||0)*.25),D:parts[0]};
    const months=base.need/base.monthly;
    for(const id of Object.keys(saved))saved[id]+=months*bonuses[id]/(1+bonuses[id]);
    byRealm.push({realm,baseCultivationYears:months/12,bonus:bonuses});
  }
  const spent=cost.reduce((s,v)=>s+v,0);
  return {quality,spentMonths:spent,monthsSaved:saved,netMonths:{A:saved.A-spent,B:saved.B-spent,C:saved.C-spent,D:saved.D-spent*.85},byRealm};
}
function alchemyStudy(game){
  game.run('S.realm=8;S.qi=0;S.herb=1000;S.hqs=0;S.alch=100;S.life=99999;S.m=192;S.evT=1e9;S.pT=1e9;S.bdp={};S.daoCo.quality={};S.danDao.toxicity=0;S.danDao.month=S.m');
  const quote=game.val('DanDao.quote(S,"bd")');
  let tries=0,pills=0,success=0,blast=0,high=0,supreme=0;
  for(let i=0;i<25;i++){
    const row=game.val('alchemyOnce("bd")');
    if(!row)throw Error('Alchemy attempt rejected');
    tries++;pills+=row.produced;success+=Number(row.produced>0);blast+=Number(!!row.res.boom);
    high+=Number(row.grade==='high');supreme+=Number(row.grade==='supreme');
  }
  game.run('S.danDao.toxicity=0;S.danDao.resistance.bd=0;S.danDao.month=S.m');
  const consumed=game.val('DanDao.takeDose(S,"bd")');
  if(!consumed)throw Error('Breakthrough pill dose rejected');
  const dose=game.val('({toxicity:DanDao.read(S).toxicity,resistance:DanDao.read(S).resistance.bd,nextFactor:DanDao.dose(S,"bd").factor})');
  game.run('S.m+=19*32');
  const recovered=game.val('({toxicity:DanDao.read(S).toxicity,resistance:DanDao.read(S).resistance.bd})');
  game.run('S.garden.seeds["thien-huong"]=6');
  for(let plot=0;plot<6;plot++){
    game.ctx.__plot=plot;
    if(!game.run('LinhDuoc.sow(S,__plot,"thien-huong")'))throw Error('High-realm garden sow rejected');
  }
  game.run('S.m+=168;LinhDuoc.sync(S)');
  const garden=game.val('Array.from({length:6},(_,i)=>LinhDuoc.harvest(S,i))');
  if(garden.some(row=>!row||row.seed!==1))throw Error('Sustained garden seed invariant failed');
  game.run('S.herb=19;S.herbGrades={low:13}');
  const gardenQuote=game.val('DanDao.quote(S,"bd")');
  const gardenCraft=game.val('alchemyOnce("bd")');
  if(!gardenCraft)throw Error('Garden ingredient alchemy rejected');
  const perPill=pills/tries;
  const gardenBaseline=2*84/6; // Six concurrent sustained plots, one seed returned at level 2.
  const variants={A:{cost:19,monthsPerHerb:32},B:{cost:19,monthsPerHerb:32/1.25},
    C:{cost:19,monthsPerHerb:gardenBaseline/1.25},D:{cost:15,monthsPerHerb:32},
    E:{cost:17,monthsPerHerb:32/1.15}};
  return {tries,pills,success,blast,high,supreme,quotedSuccess:quote.success,quotedBlast:quote.blast,
    quotedOdds:quote.odds,monthsPerHerbQuick:32,monthsPerHerbGardenSix:gardenBaseline,
    dose,recovered,gardenHarvested:garden.length,gardenSeedsReturned:garden.reduce((s,row)=>s+row.seed,0),
    gardenQuotedSuccess:gardenQuote.success,gardenCraftPills:gardenCraft.produced,
    collectionYearsPerPill:Object.fromEntries(Object.entries(variants).map(([id,v])=>[id,v.cost*v.monthsPerHerb/12/perPill]))};
}
for(let rootIndex=0;rootIndex<roots.length;rootIndex++){
  const name=roots[rootIndex][0],events=[],daos=[],alchemy=[];
  for(let i=0;i<count;i++){
    const seed=2420000+rootIndex*100003+i*37;
    const game=boot(seed,rootIndex);
    events.push(eventStudy(game));daos.push(daoStudy(game));alchemy.push(alchemyStudy(game));
  }
  results.event.byRoot[name]=Array.from({length:9},(_,realm)=>({realm,
    lossYears:Object.fromEntries(['A','B','C'].map(id=>[id,round(mean(events.map(e=>e[realm].lossYears[id])))])),
    lossPctBar:Object.fromEntries(['A','B','C'].map(id=>[id,round(100*mean(events.map(e=>e[realm].lossPctBar[id])))]))}));
  results.dao.byRoot[name]={seeds:count,qualityCounts:Object.fromEntries(['trucCo','kimDan','nguyenAnh'].map(key=>
    [key,Object.fromEntries([...new Set(daos.map(d=>d.quality[key]))].map(grade=>[grade,daos.filter(d=>d.quality[key]===grade).length]))])),
    spentMonths:round(mean(daos.map(d=>d.spentMonths))),
    monthsSaved:Object.fromEntries(['A','B','C','D'].map(id=>[id,round(mean(daos.map(d=>d.monthsSaved[id])))])),
    netMonths:Object.fromEntries(['A','B','C','D'].map(id=>[id,round(mean(daos.map(d=>d.netMonths[id])))])),
    meanCultivationYearsByRealm:Array.from({length:8},(_,i)=>round(mean(daos.map(d=>d.byRealm[i].baseCultivationYears))))};
  const totals=fields=>alchemy.reduce((s,r)=>s+r[fields],0);
  results.alchemy.byRoot[name]={seeds:count,attempts:totals('tries'),successRate:round(totals('success')/totals('tries')),
    pillsPerAttempt:round(totals('pills')/totals('tries')),blastRate:round(totals('blast')/totals('tries')),
    highRate:round(totals('high')/totals('tries')),supremeRate:round(totals('supreme')/totals('tries')),
    quotedSuccess:round(mean(alchemy.map(a=>a.quotedSuccess))),
    dose:{toxicity:round(mean(alchemy.map(a=>a.dose.toxicity))),resistance:round(mean(alchemy.map(a=>a.dose.resistance))),
      nextFactor:round(mean(alchemy.map(a=>a.dose.nextFactor))),recoveredToxicity:round(mean(alchemy.map(a=>a.recovered.toxicity))),
      recoveredResistance:round(mean(alchemy.map(a=>a.recovered.resistance)))},
    sustainedGarden:{plots:6,monthsPerCycle:168,herbsPerCycle:round(mean(alchemy.map(a=>a.gardenHarvested))),
      seedsReturned:round(mean(alchemy.map(a=>a.gardenSeedsReturned))),
      mixedRecipeQuotedSuccess:round(mean(alchemy.map(a=>a.gardenQuotedSuccess))),
      mixedRecipePillsPerAttempt:round(mean(alchemy.map(a=>a.gardenCraftPills)))},
    collectionYearsPerPill:Object.fromEntries(['A','B','C','D','E'].map(id=>[id,round(mean(alchemy.map(a=>a.collectionYearsPerPill[id])))]))};
  console.log('[V242]',name,count,'seeds complete');
}
if(process.env.V242_OUT)fs.writeFileSync(process.env.V242_OUT,JSON.stringify(results,null,2));
console.log('V242_CANDIDATES '+JSON.stringify(results));
