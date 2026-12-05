'use strict';
// Paired natural-life Dao Co strategy test against the v2.4.1 runtime.
const {loadGame} = require('./harness');
const fs = require('node:fs');
const roots = [
  {id:'nguy',name:'Ngụy linh căn (Kim, Mộc, Thủy, Hỏa)',mult:.6},
  {id:'chan',name:'Chân linh căn (Kim, Mộc)',mult:1.2},
  {id:'bien',name:'Biến dị linh căn (Lôi)',mult:2},
  {id:'thien',name:'Thiên linh căn (Kim)',mult:2.2,tl:true}
];
const strategies=['long-retreat','dao-invest'];
const count=Number(process.env.V242_SEEDS||100);
if(!Number.isInteger(count)||count<100)throw Error('V242_SEEDS must be at least 100');
const policy=strategy=>`(() => {
  if(fxBusy){if(!$('fxres').hidden)fxClose();return 'effects'}
  if(EventEngine.hasPending(S)){
    const event=EventEngine.get(S.ee.pending),choices=EventEngine.getChoicesFor(event,S);
    const choice=choices.findIndex(c=>c.enabled);
    if(choice<0)throw Error('No enabled event choice: '+event.id);
    $('evO').children[choice].click();return 'event:'+event.id;
  }
  ${strategy==='dao-invest'?`if(S.realm<3&&S.qi>=need()*.75){
    const plan=[...Array(4).fill('purity'),...Array(5).fill('compression'),...Array(4).fill('meridians'),'stability'];
    let total=0,step=plan.findIndex(id=>{const at=total;total+=DaoCo.actions[id].months;return at===S.daoCo.spent});
    if(step<0&&S.daoCo.spent===36)step=plan.length;
    if(step>=0&&step<plan.length){
      const id=plan[step],months=DaoCo.actions[id].months;
      if(S.m+months<S.life*12&&DaoCo.apply(S,id)){
        S.daoCo.spent+=months;advance(months,true,'meditate');finishActivity('quan');return 'dao';
      }
    }
  }`:''}
  if(S.qi>=need()){
    if(needsInsight(S)){seekInsight(false);return 'insight'}
    if(!bdHave()){
      if(S.herb<bdHerbs()){
        if(S.m+plantT()>=S.life*12){advance(Math.max(1,S.life*12-S.m));return 'end-of-life'}
        plant();return 'plant';
      }
      if(S.m+DanDao.quote(S,'bd').months>=S.life*12){advance(Math.max(1,S.life*12-S.m));return 'end-of-life'}
      alchemy('bd');return 'alchemy';
    }
    if(needPT()&&!S.boost){
      if(S.m+3>=S.life*12){advance(Math.max(1,S.life*12-S.m));return 'end-of-life'}
      if(S.stone<ptCost()){thamhiem();return 'explore'}
      useStone();
    }
    breakthrough();if(S.dead)deathCard();return 'breakthrough';
  }
  const retreat=retreatMonths()*2;
  if(S.m+retreat<S.life*12){bequan(retreat);return 'retreat'}
  cult(STEP());return 'cultivation';
})()`;
function forceRoot(game,root){
  game.ctx.__root=root;
  game.run('S.root=__root.name;S.mult=__root.mult;S.tname="Phàm thể";S.tl=!!__root.tl;render()');
}
function start(game,root){
  game.click('rAuto');game.el('nameIn').value='Balance';game.run('render()');
  game.click('rGo');game.flush();game.run('stopAuto()');forceRoot(game,root);
}
function natural(seed,root,strategy){
  const game=loadGame({seed});start(game,root);
  const lives=[],actions={},events={},penalties={event:[],breakthrough:[]};
  let alchemyHerbs=0,alchemyTries=0,progressRealm=0,prevEvent=null,repeated=0;
  for(let i=0;i<12000&&lives.length<2;i++){
    const before=game.val('({m:S.m,qi:S.qi,need:need(),realm:S.realm,herb:S.herb,alch:S.alch})');
    const action=game.run(policy(strategy));
    const kind=action.split(':')[0];actions[kind]=(actions[kind]||0)+1;
    if(kind==='event'){
      const id=action.slice(6);events[id]=(events[id]||0)+1;
      if(id===prevEvent)repeated++;prevEvent=id;
    }
    game.run('stopAuto();render()');game.flush();
    if(game.run('fxBusy && $("fxres").hidden'))game.advance(4000);
    game.run('stopAuto()');
    const after=game.val('({m:S.m,qi:S.qi,realm:S.realm,herb:S.herb,alch:S.alch,dead:S.dead})');
    progressRealm=Math.max(progressRealm,after.realm);
    if(kind==='event'&&before.realm===after.realm&&after.qi<before.qi)
      penalties.event.push((before.qi-after.qi)/before.need);
    if(kind==='breakthrough'&&!after.dead&&before.realm===after.realm&&after.qi<before.qi)
      penalties.breakthrough.push((before.qi-after.qi)/before.need);
    if(kind==='alchemy'){
      alchemyHerbs+=Math.max(0,before.herb-after.herb);
      alchemyTries+=after.alch-before.alch;
    }
    if(!game.run('sane(S)'))throw Error('Invalid save at '+seed+' '+i);
    if(after.dead){
      lives.push(game.val('({realm:S.realm,age:age(),life:S.life,ascended:S.realm===TOP,failures:S.totalFailures||0,daoBonus:DaoCo.bonus(S),daoQuality:{...S.daoCo.quality},legacy:S.legacy})'));
      if(game.run('S.realm===TOP'))game.run('if(fxBusy)fxClose()');
      if(game.run('fxBusy'))game.click('fxok');
      if(game.run('S.dead'))game.click('bBreak');
      if(lives.length<2)start(game,root);
    }
  }
  if(lives.length!==2)throw Error('Incomplete two lives: '+seed+' '+root.id+' '+strategy+' '+JSON.stringify({lives,actions,state:game.val('({m:S.m,life:S.life,realm:S.realm,qi:S.qi,need:need(),dead:S.dead,rolling:S.rolling,herb:S.herb,stone:S.stone,pending:S.ee?.pending})')}));
  return {seed,root:root.id,strategy,lives,progressRealm,actions,events,repeated,
    alchemyHerbs,alchemyTries,penalties};
}
function endgame(seed,root){
  const game=loadGame({seed});start(game,root);
  game.run('stopAuto();S.realm=8;S.life=30000;S.m=16000*12;S.qi=need();S.herb=1000;S.hqs=0;S.alch=100;S.insightRealm=8;render()');
  const monthsPerHerb=game.run('plantT()'),cost=game.run("DanDao.recipe(S,'bd').cost");
  let spent=0,successes=0,tries=0;
  for(let i=0;i<25;i++){
    const before=game.val('({herb:S.herb,bd:S.bdp[8]||0,m:S.m})');
    game.run("alchemyOnce('bd')");game.run('stopAuto()');
    const after=game.val('({herb:S.herb,bd:S.bdp[8]||0,m:S.m})');
    if(after.herb===before.herb)break;
    spent+=before.herb-after.herb;successes+=Math.max(0,after.bd-before.bd);tries++;
  }
  return {seed,root:root.id,monthsPerHerb,cost,tries,successes,spent,
    collectionYears:spent*monthsPerHerb/12};
}
function summarize(rows){
  const avg=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:0;
  const groups={};
  for(const root of roots)for(const strategy of strategies){
    const subset=rows.filter(row=>row.root===root.id&&row.strategy===strategy);
    const lives=subset.flatMap(row=>row.lives);
    groups[root.id+'/'+strategy]={seeds:subset.length,lives:lives.length,
      meanAge:avg(lives.map(l=>l.age)),meanLife:avg(lives.map(l=>l.life)),
      survivalRate:lives.filter(l=>l.realm>=1).length/lives.length,
      ascensionRate:lives.filter(l=>l.ascended).length/lives.length,
      meanMaxRealm:avg(subset.map(r=>r.progressRealm)),
      meanAlchemyHerbsPerTry:avg(subset.map(r=>r.alchemyTries?r.alchemyHerbs/r.alchemyTries:0)),
      eventPenalty:avg(subset.flatMap(r=>r.penalties.event)),
      breakthroughPenalty:avg(subset.flatMap(r=>r.penalties.breakthrough)),
      meanDaoBonus:avg(lives.map(l=>l.daoBonus)),daoActions:subset.reduce((s,r)=>s+(r.actions.dao||0),0),
      meanRemainingLife:avg(lives.map(l=>l.life-l.age)),
      eventDraws:subset.reduce((s,r)=>s+Object.values(r.events).reduce((a,b)=>a+b,0),0),
      repeatedEvents:subset.reduce((s,r)=>s+r.repeated,0)};
  }
  return groups;
}
if(process.env.V242_DEBUG_SEED){
  console.log(natural(Number(process.env.V242_DEBUG_SEED),roots.find(r=>r.id===process.env.V242_DEBUG_ROOT),process.env.V242_DEBUG_STRATEGY));
  process.exit(0);
}
const rows=[];
for(const root of roots){
  for(const strategy of strategies){
    for(let i=0;i<count;i++){
      const seed=100000+i*17+(roots.indexOf(root)+1)*100003+1000003;
      rows.push(natural(seed,root,strategy));
    }
    console.log('[PROGRESS]',root.id,strategy,count,'seeds');
  }
}
const result={version:'v2.4.1',seedCountPerGroup:count,strategies,natural:summarize(rows)};
if(process.env.V242_OUT)fs.writeFileSync(process.env.V242_OUT,JSON.stringify(result,null,2));
console.log('V242_NATURAL_DAO '+JSON.stringify(result));
