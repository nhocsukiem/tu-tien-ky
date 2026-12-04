/* Run with node dev/exploration-audit.cjs. UI and wall-clock timers are omitted. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const out=path.join(__dirname,'results/local');
fs.mkdirSync(out,{recursive:true});
const element={value:'',hidden:true,dataset:{},style:{setProperty(){}},classList:{toggle(){}},appendChild(){}};
const ctx=vm.createContext({document:{getElementById:()=>element,querySelector:()=>element,addEventListener(){}},localStorage:{getItem(){},setItem(){}},addEventListener(){},setTimeout(){},setInterval(){},clearInterval(){}});
ctx.window=ctx;
const run=s=>vm.runInContext(s,ctx);
for(const f of ['linh-duoc','character','events','assets','fx','alchemy','inventory','activity-cards','tribulation','event-engine','events-v2','game']){
 let src=fs.readFileSync(path.join(__dirname,'../js/'+f+'.js'),'utf8');
 if(f==='game')src=src.replace(/showMenu\(\);\s*$/,'');
 run(src);
}
const catalog=ctx.EventEngine.list();
fs.writeFileSync(path.join(out,'catalog.json'),JSON.stringify(catalog,null,2));
function simulate(seed){
 let x=seed;
 Math.random=()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296);
 render=()=>{};save=()=>{};askConfirm=(text,yes)=>yes();
 S=newLife(0,1);
 const realms=REALMS.slice(0,TOP).map(name=>({name,explores:0,enc:0,stone:0,herb:0,pill:0,heal:0,seed:0,flower:0,scroll:0}));
 const encounters={},lives=[];let repeat=0,resolved=0,last=null;
 for(let i=0;i<200000&&lives.length<18;i++){
  if(S.dead){lives.push([S.gen,S.realm,age()]);reborn();last=null;continue}
  if(S.rolling){reroll();S.rolled=true;$('nameIn').value='Audit';startLife();continue}
  const r=realms[S.realm],ee=EventEngine.ensureState(S);
  const stocks=()=>[S.stone,S.herb,S.pill,S.heal,...['mysterySeed','violetFlower','scrollFragment'].map(id=>ee.items[id]||0)];
  const before=stocks();
  if(ee.pending){
    const id=ee.pending,ev=EventEngine.get(id);
    const choices=EventEngine.getChoicesFor(ev,S).filter(c=>c.enabled);
    const choice=choices[Math.floor(Math.random()*choices.length)];
    if(!choice||!EventEngine.choose(S,choice.id).ok)throw Error('Blocked: '+id);
    if(age()>=S.life&&!S.dead)die();
    encounters[id]=(encounters[id]||0)+1;resolved++;if(id===last)repeat++;last=id;
  }else if(i%9===0 || (S.qi>=need()&&needPT()&&!S.boost&&S.stone<ptCost())){
    explore();r.explores++;if(ee.pending)r.enc++;
  }else if(S.hurt&&S.heal)healPill();
  else if(S.qi<need()&&S.pill)eatPill();
  else if(S.qi<need())cult(monthsUntilFull(retreatMonths()*2,'quan'),'quan');
  else if(needsInsight(S))seekInsight(false);
  else if(!bdHave()&&S.herb<alchCost('bd'))plantOnce();
  else if(!bdHave())alchemyOnce('bd');
  else if(needPT()&&!S.boost)useStone();
  else breakthrough();
  const after=stocks();
  ['stone','herb','pill','heal','seed','flower','scroll'].forEach((k,j)=>r[k]+=Math.max(0,after[j]-before[j]));
 }
 return {seed,realms,lives,encounters,repeat,resolved};
}
const data=[2201,2202,2203].map(seed=>run('('+simulate.toString()+')('+seed+')'));
fs.writeFileSync(path.join(out,'exploration.json'),JSON.stringify(data,null,2));
console.log(data.map(d=>[d.seed,d.lives.length,d.lives.filter(l=>l[1]===9).length,d.resolved,d.repeat]));
/* Independent single-excursion trials. Start with an empty purse and virgin event history. */
function sampleExcursions(){
 let x=2204;
 Math.random=()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296);
 const results=[];
 for(let realm=0;realm<TOP;realm++){
  const totals={realm:REALMS[realm],trials:1000,pending:0,stone:0,herb:0,heal:0,pill:0};
  for(let i=0;i<totals.trials;i++){
   S=newLife(0,1);S.realm=realm;S.life=LIFE[realm];S.rolling=false;
   explore();
   const ee=EventEngine.ensureState(S);
   if(ee.pending){
    const choices=EventEngine.getChoicesFor(EventEngine.get(ee.pending),S).filter(c=>c.enabled);
    EventEngine.choose(S,choices[Math.floor(Math.random()*choices.length)].id);
    totals.pending++;
   }
   for(const key of ['stone','herb','heal','pill'])totals[key]+=S[key];
  }
  results.push(totals);
 }
 return results;
}
const snapshots=run('('+sampleExcursions.toString()+')()');
fs.writeFileSync(path.join(out,'excursions.json'),JSON.stringify(snapshots,null,2));
fs.writeFileSync(path.join(out,'legacy-catalog.json'),run("JSON.stringify({direct:EVENTS.map(String),passive:PASS.map(String),choices:EV},(key,value)=>typeof value==='function'?String(value):value,2)"));
