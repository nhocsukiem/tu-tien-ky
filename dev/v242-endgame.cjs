'use strict';
// Controlled realm-8 supply and alchemy comparison; same seed policy on tag and working tree.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.env.V242_GAME_ROOT||path.join(__dirname,'..'));
const {loadGame}=require(path.join(root,'dev','harness.js'));
const count=Number(process.env.V242_SEEDS||100);
if(!Number.isInteger(count)||count<100)throw Error('V242_SEEDS must be >= 100');
const game=loadGame({seed:842000});game.ctx.simSeed=n=>game.reseed(n);
game.run(String.raw`
function highStart(seed,mult){
  simSeed(seed);S=newLife(0,1);S.name='Endgame';S.rolling=false;S.paused=true;
  S.realm=8;S.mult=mult;S.life=99999;S.m=192;S.qi=0;S.alch=100;
  S.evT=1e9;S.pT=1e9;S.herb=0;S.hqs=0;S.bdp={};
  LinhDuoc.restore(S);DanDao.restore(S);EventEngine.restoreState(S);
}
function highForage(seed,mult){
  highStart(seed,mult);
  let forage=0,herbsCollected=0,spent=0,brews=0,pills=0,success=0,blast=0;
  const first=S.m;
  for(let i=0;i<25;i++){
    while(S.herb<19){const before=S.herb;plantOnce();forage++;herbsCollected+=S.herb-before}
    const before=S.herb,result=alchemyOnce('bd');
    if(!result)throw Error('Forage alchemy rejected');
    spent+=before-S.herb;brews++;pills+=result.produced;
    success+=Number(result.produced>0);blast+=Number(!!result.res.boom);
  }
  return {forage,herbsCollected,spent,brews,pills,success,blast,collectionYears:(S.m-first-25*DanDao.quote(S,'bd').months)/12};
}
function highGarden(seed,mult){
  highStart(seed,mult);S.garden.seeds['thien-huong']=6;
  let cycles=0,harvested=0,returned=0,spent=0,brews=0,pills=0,success=0,blast=0;
  const first=S.m;
  for(let i=0;i<25;i++){
    while(S.herb<19){
      for(let plot=0;plot<6;plot++)if(!LinhDuoc.sow(S,plot,'thien-huong'))throw Error('Garden sow rejected');
      S.m+=2*84/(LinhDuoc.growthRate||1);LinhDuoc.sync(S);cycles++;
      for(let plot=0;plot<6;plot++){
        const crop=LinhDuoc.harvest(S,plot);if(!crop||crop.seed!==1)throw Error('Garden seed/age invariant');
        harvested+=crop.n;returned+=crop.seed;
      }
    }
    const before=S.herb,result=alchemyOnce('bd');
    if(!result)throw Error('Garden alchemy rejected');
    spent+=before-S.herb;brews++;pills+=result.produced;
    success+=Number(result.produced>0);blast+=Number(!!result.res.boom);
  }
  return {cycles,harvested,returned,spent,brews,pills,success,blast,collectionYears:(S.m-first-25*DanDao.quote(S,'bd').months)/12,
    finalSeeds:S.garden.seeds['thien-huong'],remainingHerbs:S.herb};
}
`);
const roots=[['nguy',.6],['chan',1.2],['bien',2],['thien',2.2]],rows=[],start=Date.now();
for(let ri=0;ri<roots.length;ri++){
  for(let i=0;i<count;i++){
    const seed=842000+ri*100003+i*53;
    for(const mode of ['forage','garden']){
      const result=game.val(`high${mode==='forage'?'Forage':'Garden'}(${seed},${roots[ri][1]})`);
      rows.push({seed,root:roots[ri][0],mode,...result});
    }
  }
  console.log('[PROGRESS]',roots[ri][0],count);
}
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
const summary={};
for(const [rootId] of roots)for(const mode of ['forage','garden']){
  const sample=rows.filter(r=>r.root===rootId&&r.mode===mode),tries=sample.reduce((s,r)=>s+r.brews,0),pills=sample.reduce((s,r)=>s+r.pills,0);
  summary[rootId+'/'+mode]={seeds:sample.length,attempts:tries,pills,successRate:sample.reduce((s,r)=>s+r.success,0)/tries,
    blastRate:sample.reduce((s,r)=>s+r.blast,0)/tries,pillsPerAttempt:pills/tries,
    meanCollectionYears:avg(sample.map(r=>r.collectionYears)),
    yearsPerPill:sample.reduce((s,r)=>s+r.collectionYears,0)/pills,
    herbsSpent:sample.reduce((s,r)=>s+r.spent,0),
    meanForages:mode==='forage'?avg(sample.map(r=>r.forage)):null,
    meanGardenCycles:mode==='garden'?avg(sample.map(r=>r.cycles)):null,
    gardenSeedInvariant:mode==='garden'?sample.every(r=>r.harvested===r.returned&&r.finalSeeds===6):null};
}
const output={version:process.env.V242_LABEL||'working',root,seedsPerRoot:count,durationMs:Date.now()-start,summary,rows};
if(process.env.V242_OUT){fs.mkdirSync(path.dirname(process.env.V242_OUT),{recursive:true});fs.writeFileSync(process.env.V242_OUT,JSON.stringify(output));}
console.log('V242_ENDGAME '+JSON.stringify({version:output.version,summary}));
