// Dữ liệu, chuẩn bị và phân phẩm Đạo Cơ.
const DaoCo=(()=>{
  const defaults=realm=>realm<3?{realm,purity:40,compression:0,meridians:35,instability:0}:null;
  const grades={
    trucCo:['pham','dia','thien'],
    kimDan:[1,2,3,4,5,6,7,8,9],
    nguyenAnh:['nguy','chan','tuPhu']
  };
  const milestones={trucCo:1,kimDan:2,nguyenAnh:3};
  const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  const point=(value,fallback)=>Number.isFinite(value)?Math.min(100,Math.max(0,Math.floor(value))):fallback;
  const actions={
    purity:{name:'Tinh luyện linh lực',months:3,field:'purity',gain:15},
    compression:{name:'Nén tu vi',months:2,field:'compression',gain:20},
    meridians:{name:'Cường hóa kinh mạch',months:3,field:'meridians',gain:15,relief:12},
    stability:{name:'Ổn định Đạo Cơ',months:2,field:'instability',gain:-24}
  };
  function quote(state,id){
    const action=actions[id];
    if(!action)return {reason:'Thao tác Đạo Cơ không hợp lệ.'};
    const prep=state.daoCo?.preparation;
    let reason='';
    if(state.dead||state.rolling||state.realm>2||!prep||prep.realm!==state.realm)reason='Không thể chuẩn bị Đạo Cơ ở trạng thái này.';
    else if(state.qi<need(state)*.75)reason='Cần 75% tổng tu vi cảnh giới (hiện '+Math.floor(state.qi/need(state)*100)+'%).';
    else if(state.m+action.months>=state.life*12)reason='Không đủ thọ nguyên.';
    else if(id==='compression'&&prep.purity<55)reason='Cần Tinh thuần từ 55/100.';
    else if(id==='stability'&&prep.instability===0)reason='Bất ổn bằng 0.';
    else if(id!=='stability'&&prep[action.field]===100)reason='Chỉ số đã đạt 100/100.';
    return {action,reason};
  }
  function preview(prep,id){
    const {field,gain,relief}=actions[id];
    const after={[field]:point(prep[field]+gain,0)};
    if(id==='compression')after.instability=point(prep.instability+12,0);
    if(relief)after.instability=point(prep.instability-relief,0);
    return after;
  }
  function apply(state,id){
    const {reason}=quote(state,id);
    if(reason)return null;
    const prep=state.daoCo.preparation,before={...prep};
    Object.assign(prep,preview(prep,id));
    return {before,after:{...prep}};
  }
  const clamp=value=>Math.min(100,Math.max(0,value));
  const names={
    trucCo:{pham:'Phàm Đạo Trúc Cơ',dia:'Địa Đạo Trúc Cơ',thien:'Thiên Đạo Trúc Cơ'},
    nguyenAnh:{nguy:'Ngụy Anh',chan:'Chân Anh',tuPhu:'Tử Phủ Thần Anh'}
  };
  function score(prep){
    return clamp(Math.floor((40*prep.purity+30*prep.compression+30*prep.meridians)/100)
      -Math.floor(prep.instability/2));
  }
  function predict(state){
    const prep=state.daoCo?.preparation,realm=state.realm;
    if(realm>2||!prep||prep.realm!==realm)return null;
    const unstable=prep.instability>=40,q=score(prep);
    if(realm===0){
      const grade=!unstable&&q>=85&&prep.purity>=85&&prep.compression>=80&&
        prep.meridians>=80&&prep.instability<=12?'thien'
        :!unstable&&q>=60&&prep.meridians>=50?'dia':'pham';
      return {key:'trucCo',grade,name:names.trucCo[grade],score:q};
    }
    if(realm===1){
      const extra=state.daoCo.quality.trucCo==='thien'?4:state.daoCo.quality.trucCo==='dia'?2:0;
      const value=clamp(q+extra);
      const grade=unstable?1:1+[45,52,59,66,73,80,87,94].filter(limit=>value>=limit).length;
      return {key:'kimDan',grade,name:'Kim Đan '+['','I','II','III','IV','V','VI','VII','VIII','IX'][grade]+' Phẩm',score:value};
    }
    const previous=state.daoCo.quality.kimDan;
    const extra=previous>=7?4:previous>=4?2:0,value=clamp(q+extra);
    const grade=!unstable&&value>=90&&prep.purity>=85&&prep.compression>=80&&
      prep.meridians>=80&&prep.instability<=12?'tuPhu'
      :!unstable&&value>=65&&prep.meridians>=50?'chan':'nguy';
    return {key:'nguyenAnh',grade,name:names.nguyenAnh[grade],score:value};
  }
  function commit(state,prediction){
    if(!prediction||state.realm!==milestones[prediction.key]||state.daoCo.quality[prediction.key]!==undefined)return false;
    state.daoCo.quality[prediction.key]=prediction.grade;
    state.daoCo.preparation=defaults(state.realm);
    state.daoCo.spent=0;
    return true;
  }
  function bonusParts(state){
    const quality=state.daoCo?.quality||{};
    return [
      quality.trucCo===undefined?null:{key:'trucCo',name:'Trúc Cơ',rate:quality.trucCo==='thien'?.04:quality.trucCo==='dia'?.02:0},
      quality.kimDan===undefined?null:{key:'kimDan',name:'Kim Đan',rate:Number.isInteger(quality.kimDan)?Math.max(0,Math.min(6,quality.kimDan-1))*.0075:0},
      quality.nguyenAnh===undefined?null:{key:'nguyenAnh',name:'Nguyên Anh',rate:quality.nguyenAnh==='tuPhu'?.08:quality.nguyenAnh==='chan'?.04:0}
    ].filter(Boolean);
  }
  function bonus(state){
    const rates=bonusParts(state).map(part=>part.rate).sort((a,b)=>b-a);
    return Math.min(.10,(rates[0]||0)+.5*(rates[1]||0)+.25*(rates[2]||0));
  }
  function history(state){
    const quality=state.daoCo?.quality||{};
    return Object.entries(milestones).filter(([,realm])=>state.realm>=realm)
      .map(([key])=>quality[key]===undefined?'Chưa phân phẩm':
        key==='kimDan'?'Kim Đan '+['','I','II','III','IV','V','VI','VII','VIII','IX'][quality[key]]+' Phẩm':names[key][quality[key]]);
  }
  function canOpportunity(state,kind){
    const prep=state.daoCo?.preparation;
    if(state.dead||state.realm>2||!prep||prep.realm!==state.realm||
      state.qi<need(state)*.75)return false;
    if(kind==='spring')return prep.purity<100;
    if(kind==='cave')return prep.meridians<100||prep.instability>0;
    return false;
  }
  function reward(state,kind){
    if(!canOpportunity(state,kind))return '';
    const prep=state.daoCo.preparation,before={...prep};
    if(kind==='spring')prep.purity=point(prep.purity+15,0);
    else{
      prep.meridians=point(prep.meridians+15,0);
      prep.instability=point(prep.instability-12,0);
    }
    return Object.keys(before).filter(key=>key!=='realm'&&prep[key]!==before[key])
      .map(key=>key+' '+before[key]+' → '+prep[key]).join(' · ');
  }

  function restore(state){
    const old=state.daoCo;
    if(object(old)&&old.v!==undefined&&old.v!==1)throw Error('Phiên bản Đạo Cơ chưa được hỗ trợ');
    const base=defaults(state.realm);
    const preparation=object(old?.preparation)&&old.preparation.realm===state.realm&&base
      ?Object.fromEntries(Object.entries(base).map(([key,value])=>[
        key,key==='realm'?value:point(old.preparation[key],value)
      ]))
      :base;
    const quality={};
    for(const [key,realm] of Object.entries(milestones)){
      const value=old?.quality?.[key];
      if(state.realm>=realm&&grades[key].includes(value))quality[key]=value;
    }
    state.daoCo={v:1,preparation,quality,spent:Number.isFinite(old?.spent)&&old.spent>=0?old.spent:0};
    return state.daoCo;
  }
  return {defaults,restore,actions,quote,preview,apply,score,predict,commit,bonus,bonusParts,history,canOpportunity,reward};
})();
