'use strict';
const {loadGame}=require('./harness');
const assert=require('node:assert/strict');
const game=loadGame();
function life(strategy){
  S=newLife(0,1);
  S.rolling=false;
  S.paused=true;
  const report={group:S.root.split(' linh')[0],strategy,attempts:0,wins:0,gather:0,peakToxin:0,peakResistance:0,
    grades:{},advanced:{},uses:{},discoveries:{},realms:{},actions:0};
  function brew(kind){
    const q=DanDao.quote(S,kind),before=S.herb,xp=S.alch;
    if(!q.max||S.m+q.months>=S.life*12)return false;
    const result=alchemyOnce(kind,q);
    if(S.herb!==before-q.r.cost||S.alch!==xp+1)throw Error('Sai kế toán mẻ');
    report.attempts++;
    if(result.produced){
      report.wins++;
      report.grades[result.grade]=(report.grades[result.grade]||0)+1;
      if(q.r.ingredient)report.advanced[kind]=(report.advanced[kind]||0)+1;
    }
    if(kind==='bd'){
      const cell=report.realms[S.realm]??={attempts:0,wins:0};
      cell.attempts++;cell.wins+=Number(result.produced>0);
    }
    return true;
  }
  for(;report.actions<6000&&!S.dead;report.actions++){
    if(S.ev!=null){pick(EV[S.ev].o.findIndex(o=>!o.ok||o.ok()));continue}
    if(EventEngine.hasPending(S)){
      const ev=EventEngine.get(S.ee.pending);
      const choices=EventEngine.getChoicesFor(ev,S).filter(c=>c.enabled);
      const result=EventEngine.choose(S,choices[0].id);
      if(!result.ok)throw Error('Cơ duyên chưa xử lý');
      if(age()>=S.life)die();
      continue;
    }
    const d=DanDao.read(S);
    report.peakToxin=Math.max(report.peakToxin,d.toxicity);
    report.peakResistance=Math.max(report.peakResistance,...Object.values(d.resistance));
    for(const id of DanDao.advanced)if(DanDao.known(S,id))report.discoveries[id]=true;
    if(strategy!==0){
      const plot=LinhDuoc.stage(S,0);
      if(plot?.ready)LinhDuoc.harvest(S,0);
      if(!plot)for(const id of ['bang-tam','thanh-nguyen'])if(LinhDuoc.sow(S,0,id))break;
      if(d.toxicity>=25&&DanDao.stock(S,'detox')&&DanDao.dose(S,'detox').useful){takeDetox();report.uses.detox=(report.uses.detox||0)+1;continue}
      if(S.qi<need()&&DanDao.stock(S,'essence')){eatPill('essence');report.uses.essence=(report.uses.essence||0)+1;continue}
      if(S.qi<need()&&S.pill){eatPill();continue}
      if(brew('essence')||brew('detox'))continue;
    }
    if(canBreak()){breakthrough();continue}
    if(needsInsight(S)){seekInsight(false);if(!$('cf').hidden)$('cfy').onclick();continue}
    if(needPT()&&!S.boost){if(S.stone>=ptCost())useStone();else explore();continue}
    if(!bdHave()||(strategy===2&&S.alch<18)){
      const kind=strategy===2&&S.alch<18?'qi':'bd';
      if(brew(kind))continue;
      plantOnce();report.gather++;continue;
    }
    cult(monthsUntilFull(retreatMonths()*2,'quan'),'quan');
  }
  return {...report,realm:S.realm,dead:S.dead};
}
const lives=[];
for(let i=0;i<120;i++){
  game.reseed(230000+i);
  lives.push(game.val('('+life.toString()+')('+i%3+')'));
}
assert.ok(lives.every(l=>l.dead));
assert.ok(lives.some(l=>l.uses.detox)&&lives.some(l=>l.uses.essence));
assert.ok(lives.some(l=>l.realm>=8));
assert.ok(lives.every(l=>l.peakToxin<=100&&l.peakResistance<=80));
function counts(values){return values.reduce((a,v)=>(a[v]=(a[v]||0)+1,a),{})}
const total=k=>lives.reduce((n,l)=>n+l[k],0);
const combined=k=>lives.reduce((a,l)=>{for(const [id,n] of Object.entries(l[k]))a[id]=(a[id]||0)+Number(n);return a},{});
console.log(JSON.stringify({seeds:[230000,230119],groups:counts(lives.map(l=>l.group)),strategies:counts(lives.map(l=>l.strategy)),
 realms:counts(lives.map(l=>l.realm)),attempts:total('attempts'),wins:total('wins'),gather:total('gather'),grades:combined('grades'),
 discoveries:combined('discoveries'),advanced:combined('advanced'),uses:combined('uses'),peakToxin:Math.max(...lives.map(l=>l.peakToxin)),
 peakResistance:Math.max(...lives.map(l=>l.peakResistance)),breakthrough:lives.reduce((a,l)=>{for(const [r,c] of Object.entries(l.realms)){
 const t=a[r]??={attempts:0,wins:0};t.attempts+=c.attempts;t.wins+=c.wins}return a},{})},null,2));
