'use strict';
// Controlled Độ Kiếp entry: one actual breakthrough attempt per seed.
const {loadGame}=require('./harness');
const fs=require('node:fs');
const roots=[['nguy',.6],['chan',1.2],['bien',2],['thien',2.2]];
const count=Number(process.env.V241_SEEDS||100);
if(!Number.isInteger(count)||count<100)throw Error('At least 100 seeds per root');
const result={version:process.env.V241_LABEL||'working',seedsPerRoot:count,root:{}};
for(const [name,mult] of roots){
  result.root[name]={};
  for(const formation of [1,3]){
    let ascended=0,died=0,failed=0,qiLoss=0,lifeLoss=0,chance=0;
    for(let i=0;i<count;i++){
      const seed=900000+i*53+roots.findIndex(row=>row[0]===name)*100003+formation*1000003;
      const game=loadGame({seed});
      game.click('rAuto');game.el('nameIn').value='Độ Kiếp';game.run('render()');
      game.click('rGo');game.flush();game.run('stopAuto()');
      game.ctx.__mult=mult;
      game.ctx.__formation=formation;
      game.run('S.realm=8;S.mult=__mult;S.m=16000*12;S.life=30000;S.qi=need();S.bdp[8]=1;S.boost=__formation;S.insightRealm=8;S.fails=0;S.demon=0');
      const prior=game.val('({qi:S.qi,m:S.m,life:S.life})');
      chance+=game.run('DanDao.breakthroughChance(S)');
      game.run('breakthrough()');
      const after=game.val('({realm:S.realm,dead:S.dead,qi:S.qi,m:S.m,life:S.life})');
      if(after.realm===9)ascended++;
      else{
        failed++;
        if(after.dead)died++;
        qiLoss+=(prior.qi-after.qi)/prior.qi;
        lifeLoss+=(after.m-prior.m)/12;
      }
      if(!game.run('sane(S)'))throw Error('Invalid state '+name+' '+formation+' '+seed);
    }
    result.root[name]['formation'+formation]={seeds:count,predictedChance:chance/count,
      observedAscension:ascended/count,deathOnFailure:failed?died/failed:0,
      meanQiLossOnFailure:failed?qiLoss/failed:0,
      meanYearsLostOnFailure:failed?lifeLoss/failed:0};
  }
}
if(process.env.V241_OUT)fs.writeFileSync(process.env.V241_OUT,JSON.stringify(result,null,2));
console.log('V241_ENDGAME '+JSON.stringify(result));
