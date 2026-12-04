'use strict';
// Frequency over scheduled Event Engine draws with real eligibility, history and choice effects.
const fs=require('node:fs');
const path=require('node:path');
const {loadGame}=require('./harness');
const SEED=0xE6C0;
const LIVES=1000;
const DRAWS=40;
const game=loadGame({seed:SEED});
game.ctx.encounterSeed=n=>game.reseed(n);
const rows=game.val(`(()=>{
  const result=[];
  for(let i=0;i<${LIVES};i++){
    encounterSeed(${SEED}+i);
    S=newLife(0,1);S.rolling=false;S.paused=true;S.name='Tần suất';
    S.life=5000;S.qi=need()*.8;S.evT=1e9;S.pT=1e9;
    LinhDuoc.restore(S);DanDao.restore(S);EventEngine.restoreState(S);
    const found={spring:0,cave:0,rewarded:0,other:0,blocked:0};
    for(let n=0;n<${DRAWS}&&!S.dead;n++){
      const activity=n%2?'quan':'explore';
      advance(3,true,activity);
      if(S.dead)break;
      const event=EventEngine.trigger(S,activity);
      if(!event)continue;
      const kind=event.id==='ee_dao_co_spring'?'spring':event.id==='ee_dao_co_cave'?'cave':null;
      if(kind)found[kind]++;else found.other++;
      const options=EventEngine.getChoicesFor(event,S).filter(c=>c.enabled);
      const chosen=kind?options.find(c=>c.id===(kind==='spring'?'purify':'strengthen')):
        options.find(c=>c.id==='leave')||options[0];
      if(!chosen){found.blocked++;EventEngine.clearPending(S);continue}
      const resolution=EventEngine.choose(S,chosen.id);
      if(!resolution.ok)throw Error('Event choice failed: '+event.id+' seed '+(${SEED}+i));
      if(kind&&chosen.id!=='leave')found.rewarded++;
    }
    result.push({seed:${SEED}+i,root:S.root,found});
  }
  return result;
})()`);
const count=key=>rows.filter(row=>row.found[key]>0).length;
const summary={command:'node dev/phase6-encounters.cjs',seed:SEED,lifetimes:LIVES,
  scheduledDrawsPerLife:DRAWS,
  scope:'Forced Event Engine draw every three months, alternating explore/quan; actual catalogue, eligibility, history, and choice effects. Upper-exposure rate, not ordinary gameplay timer rate.',
  springLives:count('spring'),caveLives:count('cave'),bothLives:rows.filter(x=>x.found.spring&&x.found.cave).length,
  rewarded:rows.reduce((n,x)=>n+x.found.rewarded,0),blocked:rows.reduce((n,x)=>n+x.found.blocked,0),
  duplicateSpring:rows.filter(x=>x.found.spring>1).length,duplicateCave:rows.filter(x=>x.found.cave>1).length,
  rows};
const out=path.join(__dirname,'results','local','phase6-encounters.json');
fs.writeFileSync(out,JSON.stringify(summary));
console.log(JSON.stringify({...summary,rows:undefined}));
