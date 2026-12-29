/* Đan Đạo DD1–DD3. Các ví đan cũ và kho linh thảo vẫn là nguồn dữ liệu gốc. */
const DanDao=(()=>{
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const bounded=(n,max)=>Number.isFinite(n)?clamp(n,0,max):0;
  const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
  const grades=['low','medium','high','supreme'];
  const ranks=Object.freeze([
    {name:'Học Đồ',xp:0,fire:0}, {name:'Đan Sĩ',xp:6,fire:1},
    {name:'Đan Sư',xp:18,fire:2}, {name:'Đan Tông',xp:45,fire:3},
    {name:'Đan Thánh',xp:100,fire:4}
  ].map(Object.freeze));
  const recipes=Object.freeze({
    qi:{name:'Tụ Linh Đan',stock:'pill',family:'qi',cost:3,months:2,base:.45,blast:.25,toxin:12,tolerance:16,qi:.15},
    heal:{name:'Hồi Thương Đan',stock:'heal',family:'heal',cost:3,months:2,base:.41,blast:.25,toxin:10,tolerance:18},
    detox:{name:'Thanh Độc Đan',stock:'detox',cost:4,months:3,base:.41,blast:.22,xp:2,study:6,detox:28,
      ingredient:{id:'thanh-nguyen',n:1,age:100,potency:100}},
    essence:{name:'Tinh Nguyên Đan',stock:'essence',family:'qi',realm:2,cost:6,months:4,base:.39,blast:.30,xp:6,study:18,
      toxin:20,tolerance:26,qi:.24,ingredient:{id:'bang-tam',n:1,age:300,potency:170}}
  });
  for(const recipe of Object.values(recipes)){
    if(recipe.ingredient)Object.freeze(recipe.ingredient);
    Object.freeze(recipe);
  }
  const breakthrough=Object.freeze(BDAN.map((name,realm)=>Object.freeze({
    name,realm,stock:'bdp:'+realm,family:'bd',cost:3+2*realm,months:2+Math.floor(realm/3),
    base:.41-.045*Math.min(realm,5),blast:.25+.025*realm,toxin:15,tolerance:20
  })));
  const advanced=Object.freeze(['detox','essence']);
  const families=['qi','heal','bd'];
  const recipe=(s,id)=>id==='bd'?breakthrough[s.realm]:Object.hasOwn(recipes,id)?recipes[id]:undefined;

  function progression(s){
    const xp=count(s.alch),rank=ranks.findLast(r=>xp>=r.xp);
    return {xp,rank,next:ranks[rank.fire+1],proficiency:Math.min(xp,100)};
  }
  const requirementText=r=>r.ingredient?[
    r.ingredient.n+' '+LinhDuoc.byId.get(r.ingredient.id).name,
    'từ '+fmtNum(r.ingredient.age)+' năm', 'dược lực ≥ '+r.ingredient.potency
  ].join(' · '):'';
  function known(s,id){
    const r=recipe(s,id);
    return !!r&&(!r.study||s.danDao?.discovered?.[id]===true||progression(s).xp>=r.study);
  }
  function discover(s,id){
    if(!advanced.includes(id)||known(s,id))return false;
    settle(s).discovered[id]=true;
    return true;
  }
  function gradeOdds(shift){
    const supreme=.02+shift,high=.08+shift*.75,medium=.30+shift;
    return [1-medium,medium-high,high-supreme,supreme];
  }
  function quote(s,id){
    const r=recipe(s,id);
    if(!r)return {max:0,reason:'Không có công thức tại cảnh giới này.'};
    const {xp,rank,proficiency}=progression(s),fire=rank.fire;
    const mix=LinhDuoc.planIngredients(s,r.cost,r.ingredient);
    const months=Math.max(1,r.months-Math.floor(fire/2));
    const success=clamp(r.base+.035*Math.min(xp,6)+.0035*Math.max(0,proficiency-6)
      +.06*((mix?.quality??0)-1)+(mix?.bonus??0)-.02*s.realm,
      id==='bd'&&s.realm>=6?.20+.001*proficiency:.15,.92);
    const blast=clamp(r.blast-fire*.036-(mix?.bonus??0)*.5,.06,.50);
    const odds=gradeOdds((mix?.bonus??0)/2+Math.max(0,(mix?.quality??0)-1)*.012+fire*.005);
    const catalysts=r.ingredient?Math.floor(LinhDuoc.countIngredients(s,r.ingredient)/r.ingredient.n):Infinity;
    let reason='';
    if(!known(s,id))reason='Chưa biết đan phương. Khám phá qua cơ duyên hoặc đạt '+r.study+' kinh nghiệm.';
    else if(s.realm<(r.realm??0))reason='Yêu cầu cảnh giới '+REALMS[r.realm]+'.';
    else if(xp<(r.xp??0))reason='Yêu cầu '+r.xp+' kinh nghiệm luyện đan.';
    else if(!catalysts)reason='Thiếu dược liệu đạt yêu cầu: '+requirementText(r)+'.';
    else if(s.herb<r.cost)reason='Thiếu '+(r.cost-s.herb)+' linh thảo.';
    else if(!mix)reason='Nguồn linh thảo đã chọn không đủ hoặc lô cần dùng đang khóa.';
    return {r,mix,months,success,blast,odds,reason,max:reason?0:Math.min(catalysts,Math.floor(s.herb/r.cost))};
  }
  function rollGrade(draw,odds){
    if(draw<odds[3])return 3;
    if(draw<odds[3]+odds[2])return 2;
    if(draw<1-odds[0])return 1;
    return 0;
  }

  // Mỗi tháng chỉ được tính một lần, kể cả khi một cơ duyên cộng tuổi trực tiếp.
  const recovery={
    normal:{toxicity:.2,resistance:.35},
    cultivation:{toxicity:.35,resistance:.5},
    meditate:{toxicity:.6,resistance:.75},
    quan:{toxicity:.05,resistance:.1}
  };
  function read(s,activity){
    const old=s.danDao,baseRate=recovery[activity]||recovery.normal;
    const rate=ProgressiveCultivation.purification(s)?baseRate:{...baseRate,toxicity:0};
    const month=Number.isFinite(old?.month)?clamp(old.month,0,s.m):s.m,elapsed=s.m-month;
    return {
      v:1,month:s.m,toxicity:ProgressiveCultivation.toxicity(s)?
        Math.max(0,bounded(old?.toxicity,100)-elapsed*rate.toxicity):0,
      resistance:Object.fromEntries(families.map(id=>[id,Math.max(0,bounded(old?.resistance?.[id],80)-elapsed*rate.resistance)])),
      discovered:Object.fromEntries(advanced.filter(id=>old?.discovered?.[id]===true).map(id=>[id,true])),
      stock:Object.fromEntries(advanced.filter(id=>count(old?.stock?.[id])).map(id=>[id,old.stock[id]])),
      detoxReadyAt:Number.isFinite(old?.detoxReadyAt)?clamp(old.detoxReadyAt,0,s.m+6):0
    };
  }
  function settle(s,activity){return s.danDao=read(s,activity)}
  function restore(s){
    if(s.danDao?.v!==undefined&&s.danDao.v!==1)throw Error('Phiên bản Đan Đạo chưa được hỗ trợ');
    return settle(s);
  }
  function penalty(toxicity){return toxicity>=75?.25:toxicity>=50?.16:toxicity>=20?.08:0}
  function cultivationMonths(s,months,activity){
    const toxicity=read(s).toxicity,rate=ProgressiveCultivation.purification(s)?
      (recovery[activity]||recovery.normal).toxicity:0;
    if(!toxicity||!rate)return months*(1-penalty(toxicity));
    const timeAbove=threshold=>clamp((toxicity-threshold)/rate,0,months);
    return months-(.08*timeAbove(20)+.08*timeAbove(50)+.09*timeAbove(75));
  }
  function stock(s,id){
    if(advanced.includes(id))return count(s.danDao?.stock?.[id]);
    return id.startsWith('bdp:')?count(s.bdp?.[id.slice(4)]):count(s[id]);
  }
  function setStock(s,id,n){
    if(advanced.includes(id)){
      const data=settle(s);
      if(n)data.stock[id]=n;else delete data.stock[id];
    }else if(id.startsWith('bdp:'))(s.bdp??={})[id.slice(4)]=n;
    else s[id]=n;
  }
  function nextGrade(s,id){
    const n=stock(s,id),recorded=pillGradesFor(s,id,n);
    return Object.values(recorded).reduce((sum,qty)=>sum+qty,0)<n?'ungraded':grades.find(key=>recorded[key])||'ungraded';
  }
  function gradeEffect(r,tier){
    return {boost:[1,1.10,1.20,1.35][tier],toxin:r.toxin?Math.max(0,r.toxin-2*tier):0,
      detox:r.detox?r.detox+5*tier:0};
  }
  function dose(s,id){
    const r=recipe(s,id);
    if(!r)return null;
    const available=pillGradesFor(s,r.stock,stock(s,r.stock));
    const preferred=id==='bd'&&s.breakthroughGrade;
    const d=read(s),grade=preferred&&available[preferred]?preferred:nextGrade(s,r.stock),tier=Math.max(0,grades.indexOf(grade));
    const resistance=d.resistance[r.family]||0;
    const factor=clamp((1-resistance*.006)*(1-penalty(d.toxicity)/2),.45,1);
    const detoxWait=Math.max(0,d.detoxReadyAt-s.m);
    return {r,grade,tier,factor,resistance,realm:s.realm,...gradeEffect(r,tier),
      toxin:ProgressiveCultivation.toxicity(s)?gradeEffect(r,tier).toxin:0,
      useful:r.detox?d.toxicity>0&&detoxWait===0:r.family==='qi'?d.toxicity<90:true,
      detoxWait,toxicity:d.toxicity};
  }
  function takeDose(s,id){
    const effect=dose(s,id);
    if(!effect?.useful||!stock(s,effect.r.stock))return null;
    const recorded=s.pillGrades?.[effect.r.stock];
    if(recorded?.[effect.grade]>0)recorded[effect.grade]--;
    setStock(s,effect.r.stock,stock(s,effect.r.stock)-1);
    normalizePillGrades(s);
    const d=settle(s);
    d.toxicity=clamp(d.toxicity+effect.toxin-effect.detox,0,100);
    if(effect.r.detox)d.detoxReadyAt=s.m+6;
    if(effect.r.family)d.resistance[effect.r.family]=Math.min(80,effect.resistance+effect.r.tolerance);
    return effect;
  }
  const doseGain=(effect,max,qi)=>{
    const realm=Math.max(0,effect.realm||0);
    const scale=realm<=1?1+.25*realm:1.25+1.75*(realm-1);
    return Math.max(0,Math.min(max-qi,Math.floor(max*effect.r.qi*effect.boost*effect.factor/scale)));
  };
  const woundRelief=effect=>effect.factor*effect.boost>=.72?2:1;
  function breakthroughChance(s,boost=s.boost||0){
    if(s.realm>=TOP)return 0;
    if(s.tl&&s.realm===1)return 1;
    const effect=dose(s,'bd');
    const base=CHANCE[s.realm]+.1*boost+Math.min(.01*(s.legacy||0),.3)-.15*(s.hurt||0);
    return clamp(base+effect.tier*.025-(1-effect.factor)*.22,.05,.95);
  }
  return {advanced,recipe,progression,requirementText,known,discover,quote,rollGrade,read,settle,restore,penalty,
    cultivationMonths,stock,setStock,gradeEffect,dose,takeDose,doseGain,woundRelief,breakthroughChance};
})();
