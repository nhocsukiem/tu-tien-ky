/* Botanical lots are a breakdown of the existing stock, never a second wallet.
   The unclassified remainder retains the quantity and quality sum of old saves. */
const LinhDuoc=(()=>{
  const species=[
    ['thanh-nguyen','Thanh Nguyên Thảo','Mộc','Phổ thông',0,6,'Lá non thanh mát, dược tính ôn hòa.'],
    ['hoa-linh-chi','Hỏa Linh Chi','Hỏa','Hiếm',1,12,'Tai nấm màu chu sa tích nhiệt dưới tán rừng.'],
    ['bang-tam','Băng Tâm Thảo','Thủy','Hiếm',2,18,'Cánh hoa kết sương giữ hàn khí nơi suối sâu.'],
    ['tu-linh','Tử Linh Hoa','Âm','Hiếm',2,24,'Sen tím nở về đêm, nhị hoa đọng ánh bạc.'],
    ['ngoc-sam','Ngọc Linh Sâm','Thổ','Quý hiếm',3,36,'Rễ sâm ánh ngọc, càng lâu năm càng đậm dược lực.'],
    ['kim-quang','Kim Quang Thảo','Kim','Quý hiếm',4,48,'Lan vàng hút linh khí từ những vỉa quặng cổ.'],
    ['huyen-tam','Huyền Tâm Liên','Mộc','Quý hiếm',5,60,'Chuông hoa xanh biếc rung khẽ khi gặp linh dịch.'],
    ['thien-huong','Thiên Hương Thảo','Hỗn','Truyền thuyết',7,84,'Chùm hoa phấn hồng lưu hương qua nhiều mùa linh khí.']
  ].map(([id,name,element,rarity,realm,months,description])=>({id,name,element,rarity,realm,months,description,seedId:id,art:'img/linh-duoc/'+id+'.webp',recipes:['qi','heal','bd']}));
  const byId=new Map(species.map(x=>[x.id,x]));
  const seedSpecies=key=>byId.get(typeof key==='string'?key.replace(/^ancient:/,''):'');
  const nat=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const gradeNames=['Hạ phẩm','Trung phẩm','Thượng phẩm','Cực phẩm'];
  const gradeIds=['low','medium','high','supreme'];
  const growthRate=1.25;
  function addGeneric(s,n,q){
    if(!nat(n)||!n||!Number.isFinite(q))return;
    s.herb=(s.herb||0)+n;s.hqs=(s.hqs||0)+n*q;
    if(!Number.isInteger(q)||q<0||q>3)return;
    const grades=s.herbGrades&&typeof s.herbGrades==='object'&&!Array.isArray(s.herbGrades)?s.herbGrades:{};
    grades[gradeIds[q]]=nat(grades[gradeIds[q]])+n;
    s.herbGrades=grades;
  }
  function herbQualityRows(s){
    const lots=s.garden?.lots||[],counts=[0,0,0,0];
    let lotCount=0,lotPoints=0;
    for(const lot of lots)if(Number.isInteger(lot.q)&&lot.q>=0&&lot.q<4&&nat(lot.n)){
      counts[lot.q]+=lot.n;lotCount+=lot.n;lotPoints+=lot.n*lot.q;
    }
    const generic=Math.max(0,nat(s.herb)-lotCount),genericPoints=Math.max(0,(s.hqs||0)-lotPoints);
    const recorded=gradeIds.map(id=>nat(s.herbGrades?.[id]));
    const known=recorded.reduce((a,b)=>a+b,0),knownPoints=recorded.reduce((a,n,q)=>a+n*q,0);
    if(known<=generic&&knownPoints<=genericPoints){for(let q=0;q<4;q++)counts[q]+=recorded[q]}
    const remainder=generic-(known<=generic&&knownPoints<=genericPoints?known:0);
    const remainingPoints=genericPoints-(known<=generic&&knownPoints<=genericPoints?knownPoints:0);
    let unknown=0;
    if(remainder&&(remainder===1||remainingPoints===0||remainingPoints===3*remainder)&&Number.isInteger(remainingPoints/remainder)&&remainingPoints/remainder>=0&&remainingPoints/remainder<4)
      counts[remainingPoints/remainder]+=remainder;
    else unknown=remainder;
    return [...counts.map((quantity,q)=>({id:gradeIds[q],name:gradeNames[q],quantity})).filter(row=>row.quantity),
      ...(unknown?[{id:'unknown',name:'Chưa phân phẩm',quantity:unknown}]:[])];
  }
  const slots=s=>Math.min(6,2+Math.floor(s.realm/2));
  const capacity=s=>24+12*s.realm;
  function fresh(s){return {v:1,month:s.m,liquid:6,seeds:{'thanh-nguyen':2},plots:Array(6).fill(null),lots:[]}}
  function restore(s){
    if(!s.herbGrades||typeof s.herbGrades!=='object'||Array.isArray(s.herbGrades))delete s.herbGrades;
    else s.herbGrades=Object.fromEntries(gradeIds.map(id=>[id,nat(s.herbGrades[id])]).filter(([,n])=>n));
    const d=s.garden;
    if(!d||typeof d!=='object'||d.v===undefined){s.garden=fresh(s);return}
    if(d.v!==1)throw Error('Phiên bản Linh Điền chưa được hỗ trợ');
    d.month=Number.isFinite(d.month)?Math.min(s.m,Math.max(0,d.month)):s.m;
    d.liquid=Number.isFinite(d.liquid)?Math.min(capacity(s),Math.max(0,d.liquid)):0;
    d.seeds=Object.fromEntries(Object.entries(d.seeds||{}).filter(([id,n])=>seedSpecies(id)&&nat(n)>0));
    d.plots=Array.from({length:6},(_,i)=>{
      const p=d.plots?.[i],sp=byId.get(p?.id);
      return i<slots(s)&&sp&&sp.realm<=s.realm&&Number.isFinite(p.g)&&p.g>=0?{id:p.id,g:Math.min(p.g,sp.months*3),care:Math.min(3,nat(p.care))}:null;
    });
    let remaining=nat(s.herb),points=Number.isFinite(s.hqs)?Math.max(0,s.hqs):0;
    const lots=Array.isArray(d.lots)?d.lots:[];d.lots=[];
    for(const b of lots){
      if(!byId.has(b?.id)||!Number.isSafeInteger(b.age)||b.age<1||!Number.isInteger(b.q)||b.q<0||b.q>3||typeof b.mut!=='boolean')continue;
      const n=Math.min(remaining,nat(b.n),b.q?Math.floor(points/b.q):remaining);
      if(n){merge(d,{id:b.id,age:b.age,q:b.q,mut:b.mut,n,locked:b.locked===true});remaining-=n;points-=n*b.q}
    }
    const recorded=gradeIds.map(id=>nat(s.herbGrades?.[id]));
    if(recorded.reduce((a,b)=>a+b,0)>remaining||recorded.reduce((a,n,q)=>a+n*q,0)>points)delete s.herbGrades;
  }
  function sync(s){
    const d=s.garden||(s.garden=fresh(s)),elapsed=Math.max(0,s.m-d.month);
    if(elapsed){
      d.liquid=Math.min(capacity(s),d.liquid+elapsed*.5);
      for(const p of d.plots)if(p)p.g=Math.min(byId.get(p.id).months*3,Math.round((p.g+elapsed*growthRate)*1e9)/1e9);
      d.month=s.m;
    }
    return d;
  }
  function merge(d,b){
    const old=d.lots.find(l=>l.id===b.id&&l.q===b.q&&l.age===b.age&&l.mut===b.mut&&l.locked===b.locked);
    if(old)old.n+=b.n;else d.lots.push(b);
  }
  function stock(s,id,age,q,mut=false,n=1){
    if(!byId.has(id)||!nat(n)||!nat(age)||!Number.isInteger(q)||q<0||q>3||typeof mut!=='boolean')return;
    merge(sync(s),{id,age,q,mut,n,locked:false});s.herb+=n;s.hqs=(s.hqs||0)+n*q;
  }
  function consume(s,n){
    return n===0||consumePlan(s,planIngredients(s,n));
  }
  function matches(b,rule){
    return b.id===rule.id&&b.age>=rule.age&&potency(b)>=rule.potency;
  }
  function countIngredients(s,rule){
    return (s.garden?.lots||[]).reduce((sum,b)=>sum+(!b.locked&&matches(b,rule)?b.n:0),0);
  }
  function planIngredients(s,n,rule){
    if(!nat(n)||!n||n>s.herb)return null;
    const lots=s.garden?.lots||[],picks=new Map();
    let left=n,points=0,bonus=0,power=0,due=rule?.n||0;
    function take(b,limit){
      const previous=picks.get(b)||0,k=Math.min(b.n-previous,left,limit);
      if(!k)return 0;
      picks.set(b,previous+k);
      left-=k;points+=k*b.q;bonus+=k*lotBonus(b);power+=k*potency(b);
      return k;
    }
    const eligible=rule?lots.filter(b=>!b.locked&&matches(b,rule)).sort((a,b)=>potency(a)-potency(b)):[];
    for(const b of eligible){if(!due)break;due-=take(b,due)}
    if(due)return null;
    const generic=Math.max(0,s.herb-lots.reduce((sum,b)=>sum+b.n,0));
    const preference=s.ingredientPreference||'auto';
    const available=lots.filter(b=>!b.locked&&(!rule||!matches(b,rule)));
    if(preference.startsWith('lot:')){
      const selected=lots.find(b=>!b.locked&&lotKey(b)===preference.slice(4));
      if(selected)take(selected,left);
    }
    const genericUsed=Math.min(generic,left);
    const genericPoints=genericUsed?Math.max(0,(s.hqs||0)-lots.reduce((sum,b)=>sum+b.q*b.n,0))*genericUsed/generic:0;
    left-=genericUsed;
    if(preference!=='generic'){
      for(const b of available)take(b,left);
      for(const b of eligible)take(b,left);
    }
    return left?null:{count:n,picks,genericUsed,points:points+Math.round(genericPoints),quality:(points+genericPoints)/n,bonus:bonus/n,potency:power/n};
  }
  function lotKey(b){return [b.id,b.age,b.q,Number(b.mut)].join(':')}
  function consumePlan(s,mix){
    if(!mix||s.herb<mix.count)return false;
    const d=sync(s);
    const genericBefore=s.herb-d.lots.reduce((sum,b)=>sum+b.n,0);
    if(genericBefore<mix.genericUsed)return false;
    for(const [b,n] of mix.picks)if(!d.lots.includes(b)||b.locked||b.n<n)return false;
    if(mix.genericUsed){
      const grades=gradeIds.filter(id=>nat(s.herbGrades?.[id]));
      const only=grades.length===1?grades[0]:null;
      if(only&&s.herbGrades[only]===genericBefore)
        s.herbGrades[only]-=mix.genericUsed;
      else delete s.herbGrades; // Mixed generic ingredients are consumed by average quality, not by tier.
    }
    for(const [b,n] of mix.picks)b.n-=n;
    d.lots=d.lots.filter(b=>b.n);s.herb-=mix.count;s.hqs=Math.max(0,(s.hqs||0)-mix.points);
    return true;
  }
  function stage(s,i){
    const p=sync(s).plots[i];if(!p)return null;
    const sp=byId.get(p.id),ratio=p.g/sp.months,level=ratio>=3?3:ratio>=2?2:ratio>=1?1:0;
    const age=[1,100,500,1000][level]*(sp.realm+1);
    return {sp,ratio,ready:level>0,age,level,label:ratio<.25?'Hạt giống':ratio<.55?'Nảy mầm':ratio<1?'Sinh trưởng':level===1?'Trưởng thành':'Lâu năm',cost:4+sp.realm,boost:Math.min(3*sp.months-p.g,Math.ceil(sp.months/3))};
  }
  const playable=s=>!s.dead&&!s.rolling;
  function sow(s,i,id){
    const d=sync(s),sp=seedSpecies(id);
    if(!playable(s)||!Number.isInteger(i)||i<0||i>=slots(s)||d.plots[i]||!sp||sp.realm>s.realm||!d.seeds[id])return false;
    if(!--d.seeds[id])delete d.seeds[id];d.plots[i]={id:sp.id,g:id.startsWith('ancient:')?sp.months*.25:0,care:0};return true;
  }
  function nurture(s,i){
    const a=stage(s,i),d=sync(s);if(!playable(s)||!a||a.ratio>=3||d.liquid<a.cost)return false;
    d.liquid-=a.cost;const p=d.plots[i];p.g=Math.min(3*a.sp.months,p.g+a.boost);p.care=Math.min(3,p.care+1);return true;
  }
  function harvest(s,i){
    const a=stage(s,i);if(!playable(s)||!a?.ready)return null;
    const d=sync(s),p=d.plots[i],roll=Math.random()+.07*p.care+.06*(a.level-1);
    const q=roll>1.02?3:roll>.78?2:roll>.43?1:0,mut=Math.random()<.015+.015*p.care+.01*(a.level-1);
    d.plots[i]=null;stock(s,p.id,a.age,q,mut);
    if(a.level>=2)d.seeds[p.id]=(d.seeds[p.id]||0)+1;
    return {id:p.id,age:a.age,q,mut,n:1,seed:a.level>=2?1:0};
  }
  function potency(b){return Math.round(Math.sqrt(b.age)*(1+.35*b.q)*(b.mut?1.6:1)*10)}
  function lotBonus(b){return Math.min(.08,potency(b)/8000)}
  function reward(s,type){
    const d=sync(s),pool=species.filter(sp=>sp.realm<=s.realm);
    if(type==='spring'){const before=d.liquid;d.liquid=Math.min(capacity(s),before+12);return d.liquid>before?'Thu '+fmtDecimal(d.liquid-before)+' linh dịch.':'Bình linh dịch đã đầy.'}
    const highestRealm=pool[pool.length-1].realm;
    const eligible=type==='ancient'?pool.filter(sp=>sp.realm===highestRealm):pool;
    const sp=type==='ancient'&&eligible.length===1?eligible[0]:eligible[Math.floor(Math.random()*eligible.length)];
    if(type==='wild'){const mut=Math.random()<.04;stock(s,sp.id,100*(1+sp.realm),Math.floor(Math.random()*3),mut);return 'Hái được '+sp.name+(mut?' biến dị':'')+'.'}
    const key=type==='ancient'?'ancient:'+sp.id:sp.id;
    d.seeds[key]=(d.seeds[key]||0)+1;return (type==='ancient'?'Nhận hạt cổ ':'Nhận hạt ')+sp.name+'.';
  }
  function springRoom(s){
    const liquid=s.garden?s.garden.liquid+Math.max(0,s.m-s.garden.month)*.5:6;
    return Math.max(0,capacity(s)-liquid);
  }
  return {growthRate,lotBonus,lotKey,springRoom,species,byId,seedSpecies,restore,sync,slots,capacity,stage,sow,nurture,harvest,stock,consume,planIngredients,countIngredients,consumePlan,potency,reward,addGeneric,herbQualityRows};
})();
