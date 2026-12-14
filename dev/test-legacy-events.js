'use strict';
// Behavior tests of the LEGACY event system (17 choice events, 9 explore events, 7 passive events).
// Nothing here changes game code. The game is loaded read-only into a Node vm (see harness.js).
const fs=require('fs'),path=require('path');
const {loadGame}=require('./harness');
const {hashSrc}=require('./lib');
let pass=0,fail=0;const problems=[];
const ok=(name,cond,extra)=>{cond?pass++:(fail++,problems.push(name));console.log('  ['+(cond?'OK':'FAIL')+'] '+name+(extra?'  '+extra:''))};
const info=(msg)=>console.log('  [INFO] '+msg);
const t0=Date.now();

// ---------------------------------------------------------------------------------------------
console.log('1. The legacy event definitions match the V2.3.1 checkpoint snapshot');
{
  const g=loadGame({seed:1}),V=g.val;
  // The original Phase 0 golden predates the released Linh Dược and V2.2.1 event rewards.
  // Choice events and all unaffected exploration/passive entries remain pinned
  // to V2.3.1. V2.4.2 approved exactly three ordinary Qi-loss entries; their
  // behavior is exercised independently by v242-balance.test.js.
  const gold=JSON.parse(fs.readFileSync(path.join(__dirname,'golden','legacy-events-v231.json'),'utf8'));
  const approved=JSON.parse(fs.readFileSync(path.join(__dirname,'golden','events-v242-approved.json'),'utf8'));
  // V2.5.2 changed only this injury description; compare the exact V2.5.1 source after reversing that copy edit.
  const oldCopy='Bị yêu thú đánh trọng thương, mất "+lost+" tu vi và bị thương nhẹ.';
  const newCopy='Bị yêu thú tấn công, mất "+lost+" tu vi và chịu thêm thương tích.';
  const eventSource=fs.readFileSync(path.join(__dirname,'..','js','events.js'),'utf8');
  const normalized=eventSource.replace(newCopy,oldCopy);
  const normalizedHash=require('crypto').createHash('sha256').update(normalized).digest('hex');
  ok('event source matches V2.5.1 except the reviewed V2.5.2 injury copy',
    eventSource.split(newCopy).length===2&&normalizedHash===approved.source);
  const ed=V(`EV.map((e,i)=>({i,t:e.t,img:e.img||null,c:e.c?String(e.c):null,o:e.o.map(o=>({l:o.l,nb:!!o.nb,ok:o.ok?String(o.ok):null,f:String(o.f)}))}))`)
    .map(e=>({i:e.i,t:e.t,img:e.img,c:e.c&&hashSrc(e.c),o:e.o.map(o=>({l:o.l,nb:o.nb,ok:o.ok&&hashSrc(o.ok),f:hashSrc(o.f)}))}));
  ok('17 choice events: titles, labels, conditions and effect functions match the golden',JSON.stringify(ed)===JSON.stringify(gold.eventData),'('+ed.length+' events, '+ed.reduce((s,e)=>s+e.o.length,0)+' options)');
  const expectedExplore=gold.simpleEvents.slice();
  expectedExplore[2]=approved.explore2;expectedExplore[8]=approved.explore8;
  const expectedPassive=gold.passiveEvents.slice();expectedPassive[1]=approved.passive1;
  const explore=V('EVENTS.map(String)').map((text,i)=>hashSrc(i===2?text.replace(newCopy,oldCopy):text));
  ok('9 explore events match historical entries plus the exact V2.5.2 injury copy',JSON.stringify(explore)===JSON.stringify(expectedExplore));
  ok('7 passive events match historical entries plus approved V2.4.2 change',JSON.stringify(V('PASS.map(String)').map(hashSrc))===JSON.stringify(expectedPassive));
  ok('every event has a title and at least 2 options; every option has a label and an effect function',
    V('EV.every(e=>e.t&&e.o.length>=2&&e.o.every(o=>o.l&&typeof o.f==="function"))'));
}

// ---------------------------------------------------------------------------------------------
console.log('2. Every option of all 17 choice events through the real pick(), on many player states');
const g=loadGame({seed:20260101,search:'?events=legacy'}),R=g.run,V=g.val;
R(`globalThis.TRAP={d:0,reads:0,writes:0};
(function wrap(){            // flag the moment an event-defined function (c / ok / f / EVENTS / PASS) is running
  const w=fn=>function(){TRAP.d++;try{return fn.apply(this,arguments)}finally{TRAP.d--}};
  EV.forEach(e=>{if(e.c)e.c=w(e.c);e.o.forEach(o=>{o.f=w(o.f);if(o.ok)o.ok=w(o.ok)})});
  EVENTS.forEach((f,i)=>{EVENTS[i]=w(f)});PASS.forEach((f,i)=>{PASS[i]=w(f)});
})();
globalThis.mkState=function(st){
  fxBusy=false;tribuOn=false;bagOpen=false;
  S=newLife(0,1);SaveManager.restoreWorld(S);S.rolling=false;S.rolled=true;S.name='x';S.realm=st.r;S.life=LIFE[st.r];S.m=Math.floor(LIFE[st.r]*0.4)*12;S.qi=need()*0.5;
  EventEngine.pruneStatuses(S);
  S.stone=st.stone;S.heal=st.heal;S.pill=st.pill;S.herb=st.herb;S.hqs=st.herb;S.hurt=st.hurt;S.fails=st.fails;S.mult=1;S.legacy=0;
  S.evT=1e12;S.pT=1e12;S.ev=null;S.bdp={[st.r]:1};S.boost=1;
  // watch S.fails: any WRITE anywhere on the pick path, and any READ by event-defined code, is counted
  S=new Proxy(S,{get(t,k){if(k==='fails'&&TRAP.d>0)TRAP.reads++;return t[k]},set(t,k,v){if(k==='fails')TRAP.writes++;t[k]=v;return true}});
};
globalThis.FORBIDDEN=['realm','bdp','boost','legacy','gen','name','root','tname','rolling','rolled','tl','alch','restM','dead'];
globalThis.runCase=function(i,j,st){
  mkState(st);const e=EV[i];
  if(e.c&&!e.c())return {skip:1};
  const o=e.o[j],enabled=!(o.ok&&!o.ok());
  S.ev=i;
  const before=JSON.parse(JSON.stringify(S)),w0=TRAP.writes,r0=TRAP.reads;
  let err=null;try{pick(j)}catch(x){err=String(x&&x.message||x)}
  const after=JSON.parse(JSON.stringify(S)),viol=[],changed=[];
  new Set(Object.keys(before).concat(Object.keys(after))).forEach(k=>{if(JSON.stringify(before[k])!==JSON.stringify(after[k]))changed.push(k)});
  if(err)viol.push('exception: '+err);
  if(enabled&&after.ev!==null)viol.push('event not resolved');
  if(!enabled&&(after.ev!==i||changed.length))viol.push('a disabled option changed the game');
  changed.filter(k=>FORBIDDEN.indexOf(k)>=0).forEach(k=>viol.push('changed forbidden field '+k));
  if(after.dead)viol.push('the event killed the player');
  if(!Number.isFinite(after.qi)||after.qi<0||after.qi>need()+1e-6)viol.push('qi out of range: '+after.qi);
  if([0,1,2].indexOf(after.hurt)<0)viol.push('hurt='+after.hurt);
  ['stone','herb','pill','heal','hqs'].forEach(k=>{if(!Number.isFinite(after[k])||after[k]<0)viol.push(k+'='+after[k])});
  if(enabled&&after.m<before.m)viol.push('time went backwards');
  if(enabled&&after.life<before.life)viol.push('lifespan decreased');
  return {enabled,viol,changed,fw:TRAP.writes-w0,fr:TRAP.reads-r0};
}`);
const nOpt=V('EV.map(e=>e.o.length)'),titles=V('EV.map(e=>e.t.slice(0,40))');
const states=[];
for(const r of [0,1,2,3,5,8])for(const hurt of [0,2])for(const stone of [0,3,60])for(const heal of [0,2])for(const pill of [0,2])for(const herb of [0,6])for(const fails of [0,1,2])states.push({r,hurt,stone,heal,pill,herb,fails});
let ran=0,refused=0,skipped=0,viols=[],fwTotal=0,frTotal=0;const cover=nOpt.map(n=>({elig:0,run:new Array(n).fill(0),ref:new Array(n).fill(0)})),keysSeen=new Set();
nOpt.forEach((n,i)=>{
  for(const st of states){
    let eligible=false;
    for(let j=0;j<n;j++){
      const res=V(`runCase(${i},${j},${JSON.stringify(st)})`);
      if(res.skip){skipped++;continue}
      eligible=true;
      res.changed.forEach(k=>keysSeen.add(k));fwTotal+=res.fw;frTotal+=res.fr;
      if(res.enabled){ran++;cover[i].run[j]++}else{refused++;cover[i].ref[j]++}
      res.viol.forEach(v=>viols.push('event '+i+' option '+j+' '+JSON.stringify(st)+': '+v));
    }
    if(eligible)cover[i].elig++;
    g.flush();
  }
});
console.log('     '+states.length+' player states x '+nOpt.reduce((a,b)=>a+b,0)+' options -> '+ran+' picks executed, '+refused+' refused (option disabled in that state), '+skipped+' skipped (event not eligible in that state)');
ok('no violation in any executed pick',viols.length===0,viols.length?viols.length+' violations, first: '+viols.slice(0,3).join(' | '):'');
const unrun=[];nOpt.forEach((n,i)=>{for(let j=0;j<n;j++)if(cover[i].run[j]===0)unrun.push(i+'.'+j)});
ok('every one of the '+nOpt.reduce((a,b)=>a+b,0)+' options was executed at least once',unrun.length===0,unrun.join(','));
// An option with an enabling condition must be refused when the condition is false. The only options that can never
// be observed disabled are those whose event is itself only eligible when that condition already holds
// (e.g. 'give the old man a Hoi Thuong Dan' only appears when the player owns one). We prove that, we do not assume it.
const noRefusal=[],alwaysOn=[];
nOpt.forEach((n,i)=>{for(let j=0;j<n;j++){const hasOk=V(`!!EV[${i}].o[${j}].ok`);if(!hasOk||cover[i].ref[j]>0)continue;
  if(cover[i].run[j]===cover[i].elig)alwaysOn.push(i+'.'+j);else noRefusal.push(i+'.'+j)}});
ok('every option with an enabling condition was observed disabled and refused, or is provably enabled in every state where its event can appear',noRefusal.length===0,noRefusal.join(','));
if(alwaysOn.length)info('options whose enabling condition is already guaranteed by the event\'s own eligibility (so they can never be disabled): '+alwaysOn.join(', '));
console.log('     coverage per event (eligible states / picks per option / refusals per option):');
nOpt.forEach((n,i)=>console.log('       '+String(i).padStart(2)+' '+titles[i].padEnd(42)+String(cover[i].elig).padStart(4)+' | '+cover[i].run.map(x=>String(x).padStart(4)).join(' ')+' | '+cover[i].ref.map(x=>String(x).padStart(3)).join(' ')));
console.log('     fields the events actually changed: '+[...keysSeen].sort().join(', '));
// V2.2.0 adds graded herbs, garden rewards and ingredient effects; V2.2.1 caps exploration longevity.
const allowed=['qi','stone','herb','hqs','pill','heal','hurt','hm','m','life','mult','ev','evT','pT','log','herbGrades','garden','danDao','explorationYears'];
const others=[...keysSeen].filter(k=>k!=='fails'&&k!=='_saveRevision'&&allowed.indexOf(k)<0);
ok('baseline characterization: legacy events change only these fields (S.fails is deliberately not policed here): '+allowed.join(', '),others.length===0,others.join(','));
if(keysSeen.has('fails'))info('a legacy event changed S.fails in this sample (allowed: calmMind-style mechanics are legitimate legacy gameplay)');

// ---------------------------------------------------------------------------------------------
console.log('3. S.fails: what the legacy events do TODAY (recorded observation, not a rule for legacy code)');
{
  const src=fs.readFileSync(path.join(__dirname,'..','js','events.js'),'utf8').replace(/^\uFEFF/,'');
  const code=src.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:])\/\/.*$/gm,'$1');
  info('events.js mentions "fails" in code: '+(/\bfails\b/.test(code)?'YES':'no')+' ('+(src.match(/\bfails\b/g)||[]).length+' raw matches including comments)');
  info('across '+ran+' picks (S.fails was 0, 1 or 2 in the test states): legacy event code READ S.fails '+frTotal+' times, and the whole pick() path WROTE it '+fwTotal+' times');
  info('S.fails mechanics that DO exist in legacy gameplay and are preserved/tested in test-legacy-mechanics.js: calmMind (via Hoi Thuong Dan and bé quan), +1 on a failed breakthrough, reset on success, death on the 3rd.');
  info('The rule "never read or write S.fails" is an approved restriction on the FUTURE Event Engine only; it is enforced by test-static.js on the new engine files.');
  R(`globalThis.exploreRun=function(r,N){let choice=0;
    for(let t=0;t<N;t++){mkState({r,hurt:0,stone:5,heal:1,pill:1,herb:2,fails:1});explore();if(S.ev!=null)choice++}
    return {N,choice}}`);
  R(`globalThis.passiveRun=function(N){let dead=0,err=0;
    for(let t=0;t<N;t++){mkState({r:t%9,hurt:t%3,stone:5,heal:1,pill:1,herb:2,fails:t%3});try{passive()}catch(e){err++}if(S.dead)dead++}
    return {N,dead,err}}`);
  const ex=V('exploreRun(3,4000)');g.flush();
  ok('explore() raises a choice event about half of the time (0.50 +/- 0.04)',Math.abs(ex.choice/ex.N-0.5)<0.04,'('+(ex.choice/ex.N).toFixed(3)+', 4000 explores)');
  const ps=V('passiveRun(7000)');g.flush();
  ok('passive events never kill and never throw (7000 passives over realms 0-8)',ps.dead===0&&ps.err===0);
}

// ---------------------------------------------------------------------------------------------
console.log('4. The event overlay: what the player sees and clicks (render() + the buttons it creates)');
{
  R(`globalThis.overlayCase=function(i,j,click){
    mkState({r:4,hurt:2,stone:60,heal:2,pill:2,herb:6,fails:0});S.ev=i;render();
    const e=EV[i],box=document.getElementById('evO'),kids=box.children.slice(),image=$('evim');
    if(image.onload)image.onload();
    const out={shown:!document.getElementById('ev').hidden,title:$('evT').textContent===e.title&&$('evDesc').textContent===e.t,
      n:kids.length===e.o.length,labels:kids.every((b,k)=>b.textContent===e.o[k].l),
      dis:kids.every((b,k)=>b.disabled===!!(e.o[k].ok&&!e.o[k].ok())),img:!image.hidden&&image.src===encounterPresentation(e).src};
    if(click){const b=kids[j];if(typeof b.onclick==='function'&&!b.disabled)b.onclick();out.resolved=S.ev===null;out.hiddenAfter=document.getElementById('ev').hidden}
    return out}`);
  let bad=[],clicked=0;
  nOpt.forEach((n,i)=>{const a=V(`overlayCase(${i},0,false)`);if(!(a.shown&&a.title&&a.n&&a.labels&&a.dis&&a.img))bad.push('event '+i+' '+JSON.stringify(a));
    for(let j=0;j<n;j++){const b=V(`overlayCase(${i},${j},true)`);if(b.dis&&b.resolved!==undefined&&!(b.resolved&&b.hiddenAfter))bad.push('click '+i+'.'+j+' '+JSON.stringify(b));clicked++}g.flush()});
  ok('for all 17 events the overlay shows the title, every option label, the right disabled state and the image rule',bad.length===0,bad.slice(0,2).join(' | '));
  ok('clicking each option button resolves the event and hides the overlay ('+clicked+' clicks)',bad.length===0);
}

// ---------------------------------------------------------------------------------------------
console.log('5. Plumbing facts the new engine must preserve');
{
  R(`globalThis.raiseRun=function(r,heal,hurt,T){mkState({r,hurt,stone:5,heal,pill:1,herb:2,fails:0});
    const elig=EV.map((e,i)=>(!e.c||e.c())?i:-1).filter(i=>i>=0);let bad=0,seen=new Set(),stopped=0;
    for(let t=0;t<T;t++){S.ev=null;auto=1;raiseEvent();if(elig.indexOf(S.ev)<0||!Number.isInteger(S.ev))bad++;seen.add(S.ev);if(auto===null)stopped++}
    return {bad,seen:seen.size,elig:elig.length,stopped,T}}`);
  let badAll=0,notStopped=0,cases=0;
  for(const r of [0,2,4,6,8])for(const [heal,hurt] of [[0,0],[1,0],[1,1],[0,1]]){const o=V(`raiseRun(${r},${heal},${hurt},1500)`);badAll+=o.bad;if(o.stopped!==o.T)notStopped++;cases++}
  ok('raiseEvent() only ever picks an eligible event and stores an integer index in S.ev ('+cases+' realm/state combos x 1500 draws)',badAll===0);
  ok('raiseEvent() always stops auto-run (stopAuto) so the overlay is not run over',notStopped===0);
  R(`globalThis.stoneCase=function(r,s0,s1){mkState({r,hurt:0,stone:s1,heal:0,pill:0,herb:0,fails:0});stoneBonus(s0);return S.stone}`);
  ok('stoneBonus: gain of 5 at realm 4 (k=2) becomes 5 + 5*2',V('stoneCase(4,5,10)')===20);
  ok('stoneBonus: no bonus at realm 1 (k=0), no bonus when nothing was gained',V('stoneCase(1,5,10)')===10&&V('stoneCase(4,10,10)')===10&&V('stoneCase(4,10,7)')===7);
  ok('kyngo(n) = floor(need * n * 0.0015 * (1 + 0.4 * realm)) at realms 0, 3, 8',V('[0,3,8].every(r=>[2,12,30].every(n=>{S.realm=r;return kyngo(n)===Math.floor(need()*n*0.0015*(1+.4*r))}))'));
  const tm=V('(()=>{S=newLife(0,1);S.realm=2;let a=0,b=0;const T=20000;for(let i=0;i<T;i++){a+=nextEv()/STEP();b+=nextP()/STEP()}return [a/T,b/T]})()');
  ok('timers: a choice event every ~72 ticks, a passive event every ~30 ticks (realm 2)',Math.abs(tm[0]-72)<2.5&&Math.abs(tm[1]-30)<1.2,'('+tm[0].toFixed(1)+', '+tm[1].toFixed(1)+')');
  const gd=V('(()=>{S=newLife(0,1);let h=0;const T=20000;for(let i=0;i<T;i++){S.heal=0;S.pill=0;giveDan();if(S.heal)h++}return h/T})()');
  ok('giveDan(): 50% Hoi Thuong Dan, 50% Tu Linh Dan (+/- 0.03)',Math.abs(gd-0.5)<0.03,'('+gd.toFixed(3)+')');
  // pick() writes the save
  g.storage.delete('tutien_save_v2');
  R('SaveManager.read(sane)'); // reset the revision expectation for this isolated empty-slot case
  R(`mkState({r:3,hurt:0,stone:60,heal:2,pill:2,herb:6,fails:0});S.ev=1;pick(2)`);
  const raw=g.storage.get('tutien_save_v2');
  ok('pick() saves the game (the saved JSON equals the live state)',!!raw&&JSON.stringify(JSON.parse(raw))===g.run('JSON.stringify(S)'));
}

// ---------------------------------------------------------------------------------------------
console.log('6. Characterization of an existing indirect death path (reported, not changed)');
{
  R(`globalThis.nearDeath=function(i,j){mkState({r:2,hurt:0,stone:60,heal:2,pill:2,herb:6,fails:1});
    S.life=100;S.m=100*12-1;S.ev=i;const o=EV[i].o[j];if(o.ok&&!o.ok())return null;
    let err=null;try{pick(j)}catch(e){err=String(e)}
    return {dead:!!S.dead,byAge:Math.floor(S.m/12)>=S.life,fails:S.fails,err}}`);
  const killers=[];let errs=0,failsMoved=0;
  nOpt.forEach((n,i)=>{for(let j=0;j<n;j++){const o=V(`nearDeath(${i},${j})`);if(!o)continue;if(o.err)errs++;if(o.fails!==1)failsMoved++;if(o.dead&&o.byAge)killers.push(i+'.'+j)}g.flush()});
  ok('with 1 month of life left no option throws',errs===0);
  info('options that changed S.fails in this near-death sample: '+failsMoved);
  info('options that can end the game ONLY because they cost time and age reaches lifespan (existing pick() rule: if(!S.dead&&age()>=S.life)die()): '+(killers.length?killers.join(', '):'none in this sample'));
  info('the approved new-engine rule (events can never push age past lifespan) is therefore a tightening of today\'s behavior, to be introduced in a later phase, not in Phase 0');
}

// ---------------------------------------------------------------------------------------------
console.log('7. Nothing was swallowed during this run');
const bad=g.logs.filter(l=>l[0]==='error'||l[0]==='warn');
ok('no console.error / console.warn from the game',bad.length===0,bad.length?JSON.stringify(bad[0]).slice(0,100):'');
ok('no lookup of a missing HTML element',g.stats.nullLookups===0,'('+g.stats.lookups+' lookups, '+g.stats.domReads+' DOM reads, '+g.stats.domWrites+' DOM writes, '+g.stats.timersRun+' deferred timers run)');
ok('the harness storage is an in-memory Map (no real save can be touched)',g.storage instanceof Map);

console.log('\nlegacy event tests: '+pass+' passed, '+fail+' failed in '+((Date.now()-t0)/1000).toFixed(1)+'s');
if(fail)console.log('FAILED: '+problems.join('; '));
process.exit(fail?1:0);
