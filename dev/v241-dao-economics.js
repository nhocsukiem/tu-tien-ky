'use strict';
const {loadGame}=require('./harness');
const fs=require('node:fs');
const roots=[['nguy',.6],['chan',1.2],['bien',2],['thien',2.2]];
const actions=[...Array(4).fill('purity'),...Array(5).fill('compression'),...Array(4).fill('meridians'),'stability'];
const count=Number(process.env.V241_SEEDS||100);
if(!Number.isInteger(count)||count<100)throw Error('At least 100 seeds required');
const result={version:process.env.V241_LABEL||'working',seedsPerRoot:count,root:{}};
for(const [name,mult] of roots){
  const rows=[];
  for(let i=0;i<count;i++){
    const game=loadGame({seed:400000+i*37+roots.findIndex(row=>row[0]===name)*100003});
    game.click('rAuto');game.el('nameIn').value='Dao';game.run('render()');game.click('rGo');
    game.flush();game.run('stopAuto()');
    game.ctx.__mult=mult;
    // Retain the rolled body factor while comparing root groups.
    game.run('S.mult=__mult*(S.tname==="Tam Dương Chi Thể"?1.5:S.tname==="Cửu Linh Kiếm Thể"?1.4:["Đoán Kim Chi Thể","Thổ Linh Chi Thể"].includes(S.tname)?1.2:1);S.qi=need()*.76');
    let invested=0;
    for(const id of actions){
      game.ctx.__action=id;
      const applied=game.run('DaoCo.apply(S,__action)');
      if(!applied)throw Error('Dao Co action unavailable '+name+' '+id+' '+i);
      const months=game.run('DaoCo.actions[__action].months');
      invested+=months;
      game.run('advance(DaoCo.actions[__action].months,true,"meditate")');
    }
    const predicted=game.val('DaoCo.predict(S)');
    game.run('S.realm=1;S.qi=0');
    game.ctx.__prediction=predicted;
    game.run('DaoCo.commit(S,__prediction)');
    const bonus=game.run('DaoCo.bonus(S)');
    const monthly=game.run('cultivationGain(1,"cultivation")');
    const total=game.run('need()');
    rows.push({invested,bonus,realm1MonthsWithBonus:total/monthly,
      realm1MonthsSaved:(total/monthly)*bonus,
      netMonths:(total/monthly)*bonus-invested,quality:predicted.grade});
  }
  const mean=field=>rows.reduce((sum,row)=>sum+row[field],0)/rows.length;
  result.root[name]={seeds:rows.length,heavenRate:rows.filter(r=>r.quality==='thien').length/rows.length,
    meanInvestedMonths:mean('invested'),meanBonus:mean('bonus'),
    meanRealm1MonthsSaved:mean('realm1MonthsSaved'),meanNetMonths:mean('netMonths')};
}
if(process.env.V241_OUT)fs.writeFileSync(process.env.V241_OUT,JSON.stringify(result,null,2));
console.log('V241_DAO '+JSON.stringify(result));
