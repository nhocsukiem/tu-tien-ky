'use strict';
// Builds a snapshot of the LEGACY event system and of the mechanics events must never change.
// Sections marked (exact) must stay identical; sections marked (stat) are compared statistically.
const {loadGame}=require('./harness');
const {hashSrc}=require('./lib');
const N={out:800,explore:4000,passive:4000,rep:15000,timer:15000,bt:1200};
const r6=x=>Math.round(x*1e6)/1e6;
const statM=(n,mean,sd)=>({n,mean:r6(mean),sd:r6(sd)});
const statP=(n,k)=>({n,p:r6(k/n)});

let LAST=null;
function build(seed){
  const g=loadGame({seed}),V=g.val,R=g.run;LAST=g;
  const snap={meta:{schema:1,seed,sizes:N}};

  // (exact) constants of the realm / lifespan / breakthrough / failure systems
  snap.constants=V(`(()=>{
    const at=(r,f)=>{S.realm=r;S.tname='Phàm thể';return f()};
    return {REALMS,LIFE,CHANCE,NEEDT,PTCOST,BDAN,PT,TOP,
      STEP:[0,1,2,3,4,5,6,7,8,9].map(r=>at(r,STEP)),AUTOMS:[0,1,2,5].map(r=>at(r,AUTOMS)),
      need:[0,1,2,3,4,5,6,7,8].map(r=>at(r,need)),ptCost:[0,1,2,3,4,5,6,7,8].map(r=>at(r,ptCost))}})()`);

  // (exact) source hashes of the mechanics the new engine must never touch
  const src=V(`({breakthrough:String(breakthrough),tribulation:String(tribulation),die:String(die),reborn:String(reborn),
    calmMind:String(calmMind),restTrack:String(restTrack),canBreak:String(canBreak),healPill:String(healPill),
    startAuto:String(startAuto),stopAuto:String(stopAuto),need:String(need),useStone:String(useStone),eatPill:String(eatPill)})`);
  snap.protectedSource=Object.fromEntries(Object.entries(src).map(([k,v])=>[k,hashSrc(v)]));

  // (exact) the legacy event definitions themselves (titles, labels, and hashes of every condition / effect function)
  const ed=V(`EV.map((e,i)=>({i,t:e.t,img:e.img||null,c:e.c?String(e.c):null,o:e.o.map(o=>({l:o.l,nb:!!o.nb,ok:o.ok?String(o.ok):null,f:String(o.f)}))}))`);
  snap.eventData=ed.map(e=>({i:e.i,t:e.t,img:e.img,c:e.c&&hashSrc(e.c),o:e.o.map(o=>({l:o.l,nb:o.nb,ok:o.ok&&hashSrc(o.ok),f:hashSrc(o.f)}))}));
  snap.simpleEvents=V(`EVENTS.map(String)`).map(hashSrc);
  snap.passiveEvents=V(`PASS.map(String)`).map(hashSrc);
  snap.counts={EV:ed.length,EVENTS:snap.simpleEvents.length,PASS:snap.passiveEvents.length,options:ed.reduce((s,e)=>s+e.o.length,0)};

  // (exact) which choice events are eligible per realm and player state
  snap.eligible={};
  for(const [name,st] of [['plain','S.heal=0;S.hurt=0'],['heal','S.heal=1;S.hurt=0'],['hurt+heal','S.heal=1;S.hurt=1'],['hurt','S.heal=0;S.hurt=1']])
    snap.eligible[name]=V(`[0,1,2,3,4,5,6,7,8].map(r=>{S.realm=r;${st};return EV.map((e,i)=>(!e.c||e.c())?i:-1).filter(i=>i>=0)})`);

  // (stat) effect of every option, through the REAL pick() path (includes stoneBonus, render, save)
  R(`globalThis.sampleOpt=function(ei,oj,r,N){
    const K=['q','y','st','hurt','life','mult','herb','item'],acc={};K.forEach(k=>acc[k]=[0,0]);let n=0;
    for(let t=0;t<N;t++){
      fxBusy=false;tribuOn=false;bagOpen=false;
      S=newLife(0,1);S.rolling=false;S.rolled=true;S.name='x';S.realm=r;S.life=LIFE[r];S.m=Math.floor(LIFE[r]*0.4)*12;S.qi=need()*0.5;
      S.stone=10;S.heal=1;S.pill=1;S.herb=2;S.hqs=2;S.hurt=0;S.fails=0;S.mult=1;S.evT=1e12;S.pT=1e12;S.ev=ei;
      const o=EV[ei].o[oj];if(o.ok&&!o.ok())return null;
      const q0=S.qi,m0=S.m,s0=S.stone,l0=S.life,h0=S.herb,i0=S.heal+S.pill,mu0=S.mult;
      pick(oj);
      const v={q:(S.qi-q0)/need()*100,y:(S.m-m0)/12,st:S.stone-s0,hurt:S.hurt>0?1:0,life:S.life-l0,mult:S.mult-mu0,herb:S.herb-h0,item:(S.heal+S.pill)-i0};
      K.forEach(k=>{acc[k][0]+=v[k];acc[k][1]+=v[k]*v[k]});n++;
    }
    const out={};K.forEach(k=>{const m=acc[k][0]/n;out[k]=[n,m,Math.sqrt(Math.max(0,acc[k][1]/n-m*m))]});return out}`);
  snap.outcomes={};
  const nOpt=V('EV.map(e=>e.o.length)');
  for(const r of [0,3,7])nOpt.forEach((no,ei)=>{for(let oj=0;oj<no;oj++){
    const o=V(`sampleOpt(${ei},${oj},${r},${N.out})`);g.flush();
    snap.outcomes[`ev${ei}.opt${oj}@realm${r}`]=o===null?'blocked':Object.fromEntries(Object.entries(o).map(([k,[n,m,s]])=>[k,statM(n,m,s)]));
  }});

  // (stat) what Thám hiểm (explore) does: choice event vs simple event, and which one
  R(`globalThis.exploreStats=function(r,N){
    const cnt=new Array(EVENTS.length).fill(0),orig=EVENTS.slice(),choice=new Array(EV.length).fill(0);let nChoice=0;
    EVENTS.forEach((f,i)=>{EVENTS[i]=function(){cnt[i]++;return orig[i].apply(this,arguments)}});
    for(let t=0;t<N;t++){S=newLife(0,1);S.rolling=false;S.rolled=true;S.name='x';S.realm=r;S.life=1e9;S.m=500*12;S.qi=0;S.evT=1e12;S.pT=1e12;S.ev=null;S.heal=0;S.hurt=0;
      explore();if(S.ev!=null){nChoice++;choice[S.ev]++}}
    EVENTS.forEach((f,i)=>{EVENTS[i]=orig[i]});return {N,nChoice,cnt,choice}}`);
  const ex=V(`exploreStats(3,${N.explore})`);g.flush();
  snap.explore={choiceShare:statP(ex.N,ex.nChoice),simple:ex.cnt.map(c=>statP(ex.N,c)),choice:ex.choice.map(c=>statP(ex.N,c))};

  // (stat) passive events: how often each one fires
  R(`globalThis.passiveStats=function(N){
    const cnt=new Array(PASS.length).fill(0),orig=PASS.slice();
    PASS.forEach((f,i)=>{PASS[i]=function(){cnt[i]++;return orig[i].apply(this,arguments)}});
    for(let t=0;t<N;t++){S=newLife(0,1);S.rolling=false;S.rolled=true;S.name='x';S.realm=3;S.life=1e9;S.m=500*12;S.qi=need()*.5;S.evT=1e12;S.pT=1e12;S.ev=null;passive()}
    PASS.forEach((f,i)=>{PASS[i]=orig[i]});return {N,cnt}}`);
  const ps=V(`passiveStats(${N.passive})`);g.flush();
  snap.passive=ps.cnt.map(c=>statP(ps.N,c));

  // (stat) how often raiseEvent() repeats itself (the repetition the new engine is meant to reduce)
  R(`globalThis.repStats=function(r,T){
    S=newLife(0,1);S.rolling=false;S.rolled=true;S.realm=r;S.heal=0;S.hurt=0;S.evT=1e12;S.pT=1e12;
    let prev=-1,rep1=0,rep3=0,hist=[],seen=new Set(),d10=0,w=0;
    for(let i=0;i<T;i++){S.ev=null;raiseEvent();const e=S.ev;if(e===prev)rep1++;if(hist.slice(-3).indexOf(e)>=0)rep3++;hist.push(e);prev=e;seen.add(e);if((i+1)%10===0){d10+=seen.size;w++;seen=new Set()}}
    return {T,rep1,rep3,d10:d10/w,w}}`);
  snap.repetition={};
  for(const r of [0,2,4,6]){const o=V(`repStats(${r},${N.rep})`);g.flush();snap.repetition['realm'+r]={sameTwice:statP(o.T,o.rep1),withinLast3:statP(o.T,o.rep3),distinctPer10:{n:o.w,mean:r6(o.d10),sd:0.5}}}

  // (stat) timers that decide how often events happen (ticks between events)
  R(`globalThis.timerStats=function(r,T){S=newLife(0,1);S.realm=r;let a=0,a2=0,b=0,b2=0;
    for(let i=0;i<T;i++){const x=nextEv()/STEP(),y=nextP()/STEP();a+=x;a2+=x*x;b+=y;b2+=y*y}
    const ma=a/T,mb=b/T;return {T,ev:[ma,Math.sqrt(a2/T-ma*ma)],pa:[mb,Math.sqrt(b2/T-mb*mb)]}}`);
  snap.timers={};
  for(const r of [0,2,5]){const o=V(`timerStats(${r},${N.timer})`);snap.timers['realm'+r]={choiceTicks:statM(o.T,o.ev[0],o.ev[1]),passiveTicks:statM(o.T,o.pa[0],o.pa[1])}}

  // (stat) breakthrough: success rate, deaths by cause, years lost (this is NOT touched by the event project)
  R(`globalThis.btStats=function(r,fails,N){
    let succ=0,dead=0,three=0,tm=0,other=0,asc=0,nf=0,y=0,y2=0;
    for(let t=0;t<N;t++){
      fxBusy=false;tribuOn=false;
      S=newLife(0,1);S.rolling=false;S.name='x';S.rolled=true;S.realm=r;S.life=LIFE[r];S.m=Math.floor(LIFE[r]*0.3)*12;S.qi=need();S.bdp={[r]:1};S.boost=1;S.fails=fails;
      S.tname='Phàm thể';S.hurt=0;S.legacy=0;S.mult=1;S.tl=false;S.dead=false;S.deathShown=true;S.ev=null;S.evT=1e12;S.pT=1e12;
      const b=S.realm,m0=S.m;breakthrough();const ok=S.realm>b;if(ok)succ++;
      if(S.dead){dead++;if(ok)asc++;else if(S.fails>=3)three++;else if(/tâm ma/i.test(S.dmsg||''))tm++;else other++}
      if(!ok){const v=(S.m-m0)/12;y+=v;y2+=v*v;nf++}
    }
    const my=nf?y/nf:0;return {N,succ,dead,asc,three,tm,other,nf,my,sy:nf?Math.sqrt(Math.max(0,y2/nf-my*my)):0}}`);
  snap.breakthrough={};
  for(const r of [0,2,4,6,8])for(const f of [0,1]){
    const o=V(`btStats(${r},${f},${N.bt})`);g.flush();
    snap.breakthrough[`realm${r}.fails${f}`]={success:statP(o.N,o.succ),dead:statP(o.N,o.dead),ascended:statP(o.N,o.asc),threeStrikes:statP(o.N,o.three),tamMa:statP(o.N,o.tm),otherDeath:statP(o.N,o.other),yearsLostOnFailure:statM(Math.max(o.nf,1),o.my,o.sy)};
  }
  return snap;
}
module.exports={build,N,getLast:()=>LAST};
