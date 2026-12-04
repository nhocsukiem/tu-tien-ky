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
function simulate(seed,style){
 let x=seed;
 Math.random=()=>((x=(Math.imul(1664525,x)+1013904223)>>>0)/4294967296);
 render=()=>{};save=()=>{};askConfirm=(text,yes)=>yes();
 S=newLife(0,1);
 const realms=REALMS.slice(0,TOP).map(name=>({name,explores:0,enc:0,stone:0,herb:0,pill:0,heal:0,seed:0,flower:0,scroll:0}));
 const encounters={},lives=[],seen=new Set(),qualities=new Set();
 let harvests=0,mutations=0,waterings=0,ancient=0,maxBytes=0,minLiquid=Infinity,maxLiquid=0;
 const interval=[3,7,8,9,5][style];let repeat=0,resolved=0,last=null;
 for(let i=0;i<200000&&lives.length<12;i++){
  if(S.dead){lives.push([S.gen,S.realm,age()]);reborn();last=null;continue}
  if(S.rolling){reroll();S.rolled=true;$('nameIn').value='Audit';startLife();continue}
  const r=realms[S.realm],ee=EventEngine.ensureState(S);
  const stocks=()=>[S.stone,S.herb,S.pill,S.heal,...['mysterySeed','violetFlower','scrollFragment'].map(id=>ee.items[id]||0)];
  const before=stocks();
  const garden=LinhDuoc.sync(S);
  if(!ee.pending){
    for(let slot=0;slot<LinhDuoc.slots(S);slot++){
      const stage=LinhDuoc.stage(S,slot);
      if(!stage){const seeds=Object.keys(garden.seeds);const key=seeds.at(-1);if(key&&LinhDuoc.sow(S,slot,key)&&key.startsWith('ancient:'))ancient++}
      else if(stage.ready&&(style!==1||stage.level>=2)){const crop=LinhDuoc.harvest(S,slot);harvests++;mutations+=+crop.mut;seen.add(crop.id);qualities.add(crop.q)}
      else if(style===1&&LinhDuoc.nurture(S,slot))waterings++;
    }
  }
  minLiquid=Math.min(minLiquid,garden.liquid);maxLiquid=Math.max(maxLiquid,garden.liquid);
  if(i%37===0){const copy=JSON.parse(JSON.stringify(S));LinhDuoc.restore(copy);if(JSON.stringify(copy.garden)!==JSON.stringify(S.garden))throw Error('migration drift');maxBytes=Math.max(maxBytes,JSON.stringify(garden).length)}
  if(ee.pending){
    const id=ee.pending,ev=EventEngine.get(id);
    const choices=EventEngine.getChoicesFor(ev,S).filter(c=>c.enabled);
    const choice=(style===4&&choices.find(c=>c.def.unlock))||(style===1&&choices.find(c=>c.def.effects?.gardenReward))||choices[Math.floor(Math.random()*choices.length)];
    if(!choice||!EventEngine.choose(S,choice.id).ok)throw Error('Blocked: '+id);
    if(age()>=S.life&&!S.dead)die();
    encounters[id]=(encounters[id]||0)+1;resolved++;if(id===last)repeat++;last=id;
  }else if(i%interval===0 || (S.qi>=need()&&needPT()&&!S.boost&&S.stone<ptCost())){
    explore();r.explores++;if(ee.pending)r.enc++;
  }else if(style===2&&i%4===0&&S.herb>=alchCost('qi'))alchemyOnce('qi');
  else if(style===2&&i%4===1)plantOnce();
  else if(S.hurt&&S.heal)healPill();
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
 return {seed,style,realms,lives,harvests,mutations,ancient,waterings,species:[...seen],qualities:[...qualities],minLiquid,maxLiquid,maxBytes,resolved};
}

const runs=[];
for(let i=0;i<10;i++)runs.push(run('('+simulate.toString()+')('+(22200+i)+','+(i%5)+')'));
fs.writeFileSync(path.join(out,'garden-simulation.json'),JSON.stringify(runs,null,2));
for(const r of runs)console.log(r.seed,r.style,r.lives.length,r.lives.filter(x=>x[1]===9).length,r.harvests,r.mutations,r.maxBytes);
