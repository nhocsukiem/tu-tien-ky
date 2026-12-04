'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {loadGame}=require('./harness');
const SEED=0x0C0A6;
const DRAWS=20000;
const game=loadGame({seed:SEED});
const result=game.val(`(()=>{
  S=newLife(0,1);S.rolling=false;S.paused=true;S.qi=need()*.75;
  EventEngine.restoreState(S);
  const rows=[];
  for(const activity of ['explore','quan']){
    const counts={spring:0,cave:0,other:0,none:0};
    for(let i=0;i<${DRAWS};i++){
      const ev=EventEngine.selectNextEvent(S,activity);
      if(!ev)counts.none++;
      else if(ev.id==='ee_dao_co_spring')counts.spring++;
      else if(ev.id==='ee_dao_co_cave')counts.cave++;
      else counts.other++;
    }
    rows.push({activity,draws:${DRAWS},counts});
  }
  return rows;
})()`);
const out=path.join(__dirname,'results','local','phase6-opportunities.json');
fs.mkdirSync(path.dirname(out),{recursive:true});
fs.writeFileSync(out,JSON.stringify({command:'node dev/phase6-opportunities.cjs',seed:SEED,
  scope:'Conditional Event Engine selection at realm 0, 75% qi, empty recent/history. Not a natural lifetime encounter rate.',rows:result},null,2));
console.log(JSON.stringify(result));
