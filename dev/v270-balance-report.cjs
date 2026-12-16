'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const modes=['normal','pill','refine','death','mixed'];
const baseline=JSON.parse(fs.readFileSync(path.join(root,'outputs/v270-paired-production-250.json')));
assert.equal(baseline.rows.length,1000);
assert.equal(baseline.seedsPerRoot,250);
const key=row=>`${row.root}/${row.policy}/${row.seed}`;
const baselineMap=new Map(baseline.rows.map(row=>[key(row),row]));
const mean=(rows,pick)=>rows.reduce((sum,row)=>sum+(Number(pick(row))||0),0)/rows.length;
const histogram=(rows,pick)=>Object.fromEntries([...new Set(rows.map(pick))].sort()
  .map(value=>[String(value),rows.filter(row=>pick(row)===value).length]));
const stats=rows=>({
  lives:rows.length,
  ascensions:rows.filter(row=>row.ascended).length,
  ascensionRate:mean(rows,row=>row.ascended),
  meanMaxRealm:mean(rows,row=>row.maxRealm),
  meanAge:mean(rows,row=>row.age),
  meanToxicity:mean(rows,row=>row.toxicity),
  meanPurity:mean(rows,row=>row.purity),
  meanLifeDamage:mean(rows,row=>row.lifeDamage),
  meanWorldDevelopments:mean(rows,row=>row.worldDevelopments),
  meanResources:Object.fromEntries(['stone','herb','pill'].map(name=>
    [name,mean(rows,row=>row.resources?.[name])])),
  reachedRealm:Object.fromEntries(Array.from({length:10},(_,realm)=>
    [realm,mean(rows,row=>row.maxRealm>=realm)])),
  quality:{trucCo:histogram(rows,row=>row.quality?.trucCo??'none'),
    kimDan:histogram(rows,row=>row.quality?.kimDan??'none'),
    nguyenAnh:histogram(rows,row=>row.quality?.nguyenAnh??'none')},
  death:histogram(rows,row=>row.ascended?'ascended':/thọ nguyên/i.test(row.death)?'lifespan':
    /tâm ma|lôi kiếp/i.test(row.death)?'breakthrough':'other')
});
const reports=[];
for(const mode of modes){
  const candidate=JSON.parse(fs.readFileSync(path.join(root,`outputs/v270-paired-${mode}-250.json`)));
  assert.equal(candidate.seedsPerRoot,250);
  assert.equal(candidate.seclusionMode,mode);
  assert.equal(candidate.rows.length,baseline.rows.length);
  const paired=[];
  for(const row of candidate.rows){
    const reference=baselineMap.get(key(row));
    assert.ok(reference,`Missing Production row ${key(row)}`);
    assert.equal(row.lives.length,2);
    assert.equal(reference.lives.length,2);
    for(let i=0;i<2;i++)paired.push({root:row.root,seed:row.seed,
      candidate:row.lives[i],production:reference.lives[i]});
  }
  const current=stats(paired.map(row=>row.candidate));
  const production=stats(paired.map(row=>row.production));
  const modesUsed=Object.fromEntries(['normal','pill','refine','death'].map(name=>
    [name,candidate.rows.reduce((sum,row)=>sum+(row.counts.seclusionModes?.[name]||0),0)]));
  reports.push({mode,pairedLives:paired.length,uniqueSeeds:candidate.rows.length,
    candidate:current,production,
    pairedDelta:{ascensions:current.ascensions-production.ascensions,
      meanMaxRealm:current.meanMaxRealm-production.meanMaxRealm,
      meanAge:current.meanAge-production.meanAge,
      meanToxicity:current.meanToxicity-production.meanToxicity,
      meanWorldDevelopments:current.meanWorldDevelopments-production.meanWorldDevelopments},
    modesUsed});
}
const result={status:'COMPARED',productionCommit:'41486986039e47b78c7e3e0b6a76630ea23e8daa',
  protocol:'same root, policy and seed; two complete lives per row; Production rows reused for five candidate modes',
  candidateLives:reports.reduce((sum,row)=>sum+row.pairedLives,0),
  productionUniqueLives:baseline.rows.length*2,
  pairedLifeComparisons:reports.reduce((sum,row)=>sum+row.pairedLives,0),
  reports};
assert.equal(result.candidateLives,10000);
assert.equal(result.pairedLifeComparisons,10000);
const output=path.join(root,'qa/evidence/v270-release/balance-10000.json');
fs.writeFileSync(output,JSON.stringify(result,null,2));
console.log(JSON.stringify({status:result.status,pairedLifeComparisons:result.pairedLifeComparisons,
  modes:reports.map(row=>({mode:row.mode,ascensions:row.candidate.ascensions,
    baselineAscensions:row.production.ascensions,meanMaxRealm:row.candidate.meanMaxRealm,
    meanAge:row.candidate.meanAge,modesUsed:row.modesUsed}))},null,2));
