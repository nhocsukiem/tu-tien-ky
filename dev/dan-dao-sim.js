'use strict';
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');
const g=loadGame({seed:202312});
const attempts=180;
g.run('stopAuto()');

console.log('Đột phá bằng linh thảo chung Hạ phẩm · 180 mẻ/ô · seed 202312');
console.log('Cảnh giới | XP | % dự kiến | % thực tế | Nổ lò/mẻ | Tháng/mẻ | Thảo/mẻ');
for(let realm=0;realm<9;realm++){
  for(const xp of [0,100]){
    const result=g.val(`(()=>{
      Object.assign(S,{realm:${realm},m:192,life:50000,dead:false,rolling:false,
        evT:1e8,pT:1e8,herb:0,hqs:0,alch:${xp},bdp:{},log:[]});
      delete S.danDao;delete S.garden;delete S.pillGrades;
      const cost=DanDao.recipe(S,'bd').cost;
      addHerb(${attempts}*cost,0);
      const q=DanDao.quote(S,'bd');
      let wins=0,booms=0,elapsed=0;
      for(let i=0;i<${attempts};i++){
        S.alch=${xp};
        const r=alchemyOnce('bd');
        wins+=Number(r.produced>0);booms+=Number(r.res.boom===true);elapsed+=r.months;
      }
      return {realm:REALMS[S.realm],wins,booms,elapsed,cost,odds:q.success,months:S.m-192,herb:S.herb};
    })()`);
    assert.equal(result.herb,0);
    assert.equal(result.elapsed,result.months);
    assert.ok(Math.abs(result.wins/attempts-result.odds)<.13);
    console.log([result.realm,xp,(result.odds*100).toFixed(1),(result.wins/attempts*100).toFixed(1),
      result.booms+'/'+attempts,result.months/attempts,result.cost].join(' | '));
  }
}
const medicine=g.val(`(()=>{
  Object.assign(S,{realm:2,m:192,life:500,herb:0,hqs:0,alch:18,qi:0,log:[],evT:1e8,pT:1e8,pill:6});
  delete S.danDao;delete S.garden;delete S.pillGrades;
  LinhDuoc.restore(S);
  const lot=LinhDuoc.sow(S,0,'thanh-nguyen');
  advance(6);const harvest=LinhDuoc.harvest(S,0);
  addHerb(3,0);const able=DanDao.quote(S,'detox').max;
  const gains=[];
  for(let i=0;i<6;i++){S.qi=0;eatPill();gains.push(S.qi)}
  const before=DanDao.read(S);
  Math.random=()=>0;alchemyOnce('detox');takeDetox();
  const after=DanDao.read(S);
  advance(40,false,'quan');const recovered=DanDao.read(S);
  return {lot,harvest:harvest.id,able,gains,first:before.toxicity,after:after.toxicity,recovered:recovered.toxicity,res:recovered.resistance.qi};
})()`);
assert.equal(medicine.lot,true);
assert.equal(medicine.harvest,'thanh-nguyen');
assert.equal(medicine.able,1);
assert.ok(medicine.gains.every((n,i)=>!i||n<medicine.gains[i-1]));
assert.ok(medicine.after<medicine.first);
assert.ok(medicine.recovered<medicine.after&&medicine.recovered>0);
assert.ok(medicine.res<80&&medicine.res>0);
console.log('Linh Điền → luyện thuốc → dùng đan → hồi phục:',medicine);
