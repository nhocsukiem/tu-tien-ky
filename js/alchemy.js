// ===== THÚC LINH THẢO & LUYỆN ĐAN: hiệu ứng, màn hình kết quả, tỉ lệ thành công =====
const ITEM_QUALITY=Object.freeze({low:'Hạ phẩm',medium:'Trung phẩm',high:'Thượng phẩm',supreme:'Cực phẩm'});
const QUALITY_IDS=Object.keys(ITEM_QUALITY);
const QN=[...Object.values(ITEM_QUALITY),'Biến dị'];
const QC=['154,170,160','90,200,140','90,170,255','255,200,70','230,90,255'];
// A common reagent, collected independently of the planted plots.
const plantT=()=>Math.max(1,Math.pow(2,S.realm)/8);
const PLANT_YIELD=1;
function fmtT(m){
  if(m<=0)return '0 tháng';
  if(m<1)return fmtNum(Math.max(1,Math.round(m*4)))+' tuần';
  if(m<12)return fmtDecimal(m)+' tháng';
  return fmtDecimal(m/12)+' năm';
}
// Kho linh thảo: S.herb là số lượng, S.hqs là tổng điểm phẩm chất (0 Hạ ... 4 Biến dị) để tính phẩm chất trung bình.
function addHerb(n,q){S.herb+=n;S.hqs=(S.hqs||0)+n*q}
function avgQ(){return S.herb>0?Math.max(0,Math.min(4,(S.hqs||0)/S.herb)):1}
// Đan dược: g là độ khó (phẩm cấp càng cao càng khó luyện). Công dụng đan không đổi.
const DAN={qi:{n:'Tụ Linh Đan',g:1,rank:'Nhất phẩm'},heal:{n:'Hồi Thương Đan',g:2,rank:'Nhị phẩm'}};
const alchCost=kind=>kind==='bd'?bdHerbs():3;
const PILL_STOCK_IDS=['pill','heal',...BDAN.map((_,realm)=>'bdp:'+realm)];

// The original counters remain authoritative. Only known pill grades are stored.
function pillGradesFor(s,id,quantity){
  let remaining=Math.max(0,Math.floor(quantity));
  const recorded=s.pillGrades?.[id];
  const kept={};
  // When stock shrinks, ungraded pills are used first, then lower grades.
  for(let i=QUALITY_IDS.length-1;i>=0;i--){
    const grade=QUALITY_IDS[i],count=recorded?.[grade];
    if(!Number.isSafeInteger(count)||count<=0||!remaining)continue;
    kept[grade]=Math.min(count,remaining);
    remaining-=kept[grade];
  }
  return kept;
}
function normalizePillGrades(s){
  if(!Object.hasOwn(s,'pillGrades'))return;
  const kept={};
  for(const id of PILL_STOCK_IDS){
    if(!s.pillGrades||!Object.hasOwn(s.pillGrades,id))continue;
    const count=id.startsWith('bdp:')?s.bdp?.[id.slice(4)]:s[id];
    const grades=pillGradesFor(s,id,count||0);
    if(Object.keys(grades).length)kept[id]=grades;
  }
  if(Object.keys(kept).length)s.pillGrades=kept;
  else delete s.pillGrades;
}
function pillQualityRows(s,id){
  const quantity=(id.startsWith('bdp:')?s.bdp?.[id.slice(4)]:s[id])||0;
  const grades=pillGradesFor(s,id,quantity);
  const rows=QUALITY_IDS.filter(grade=>grades[grade])
    .map(grade=>({id:grade,name:ITEM_QUALITY[grade],quantity:grades[grade]}));
  const unknown=quantity-rows.reduce((sum,row)=>sum+row.quantity,0);
  if(unknown>0)rows.push({id:'ungraded',name:'Chưa phân phẩm',quantity:unknown});
  return rows;
}
function recordPillGrade(s,id,grade,count){
  const grades=(s.pillGrades??={})[id]??={};
  grades[grade]=(grades[grade]||0)+count;
}
// Đan đột phá (k='bd') là đan cấp cao nhất của cảnh giới nên khó nhất: độ khó tăng gấp đôi theo cảnh giới.
function ingredientGrade(k){return LinhDuoc.ingredientQuality(S,alchCost(k))??avgQ()}
function alchP(k,grade=ingredientGrade(k)){const G=k==='bd'?2+2*S.realm:DAN[k].g;return Math.max(.15,Math.min(.92,.45+.05*S.alch+.06*(grade-1)+LinhDuoc.ingredientBonus(S,alchCost(k))-.04*(G-1)-.02*S.realm))}

// ---------- hình vẽ từng giai đoạn ----------



// ---------- thu hái nguyên liệu chung ven núi ----------
function plantOnce(){
  const t=plantT();
  addHerb(PLANT_YIELD,0);
  say('Thu nhanh '+PLANT_YIELD+' gốc linh thảo chung · Hạ phẩm · '+fmtT(t)+'.','g','herb');
  advance(t);
  finishActivity('plant');
  return PLANT_YIELD;
}
function plant(count=1){
  if(count<1||S.dead||S.rolling||fxBusy||pendingEncounter())return;
  const m0=S.m;
  let done=0;
  while(done<count&&!S.dead&&!pendingEncounter()){
    plantOnce();
    done++;
  }
  const summary='Thu '+fmtNum(done*PLANT_YIELD)+' gốc linh thảo chung · Hạ phẩm · '+fmtT(S.m-m0)+'.';
  if(S.dead)return;
  if(reducedEffects()){announceActivity(summary);return}
  fxCard({img:'itemHerb',glow:QC[0],title:'Thu gom dược liệu',lines:[summary,'Nguyên liệu chung dùng cho các công thức luyện đan.']});
}

// ---------- luyện đan ----------
function alchemyOnce(kind){
  const H=alchCost(kind);
  const D=kind==='bd'?{n:BDAN[S.realm],g:2+2*S.realm,rank:'Đan đột phá'}:DAN[kind],aq=ingredientGrade(kind),p=alchP(kind,aq);
  const gradeShift=LinhDuoc.ingredientBonus(S,H)/2;
  if(!LinhDuoc.consume(S,H))throw Error("Thiếu linh thảo");
  const ok=Math.random()<p,use='Tiêu hao: '+H+' linh thảo (phẩm chất trung bình: '+QN[Math.round(aq)]+')',rate='Tỉ lệ thành công: '+Math.round(p*100)+'%';
  let res,produced=0;
  if(ok){
    const x=Math.random()-gradeShift,tier=x<.02?3:x<.08?2:x<.30?1:0,n=1+[0,0,1,2][tier];
    produced=n;
    const grade=QUALITY_IDS[tier],stockId=kind==='bd'?'bdp:'+S.realm:kind==='heal'?'heal':'pill';
    if(kind==='heal')S.heal+=n;else if(kind==='bd'){S.bdp=S.bdp||{};S.bdp[S.realm]=(S.bdp[S.realm]||0)+n}else S.pill+=n;S.alch++;
    recordPillGrade(S,stockId,grade,n);
    say('Luyện thành công '+n+' viên '+D.n+' ('+ITEM_QUALITY[grade]+').',tier>=2?'y':'g','alchemy');
    res={img:tier>=2?'ok':'ldOk',card:tier<2,glow:QC[tier+1],filter:'',title:tier===3?'Dị tượng xuất hiện!':tier===2?'Đan thành thượng phẩm!':'Luyện đan thành công!',
      lines:['Đan dược: '+D.n,'Bậc công thức: '+D.rank,'Phẩm chất: '+ITEM_QUALITY[grade],'Số lượng: +'+n+' viên',use,rate,'Kinh nghiệm luyện đan: +1']};
  }else{
    const boom=Math.random()<.25;
    if(boom)hurtUp(1);
    S.alch+=1;
    say(boom?'Lò đan nổ tung, mất '+H+' linh thảo và bị thương nhẹ.':'Lửa tắt, đan không thành, mất '+H+' linh thảo.','b',boom?'injury':'alchemy');
    res={img:boom?'ldFail':'fail',card:boom,glow:boom?'255,70,60':'150,110,200',filter:boom?'saturate(1.4) hue-rotate(-15deg)':'',bad:true,boom:boom,title:boom?'Luyện đan thất bại · Lò đan nổ':'Luyện đan thất bại',
      lines:['Đan dược: '+D.n,'Bậc công thức: '+D.rank,'Kinh nghiệm luyện đan: +1',use+' (mất trắng)',rate].concat(boom?['Hậu quả: bị thương nhẹ.']:['Linh thảo đã bị cháy hỏng.'])};
  }
  advance(2);
  finishActivity('alchemy');
  return {res,produced};
}
function alchemy(kind='qi',count=1){
  const H=alchCost(kind);
  if(count<1||S.dead||S.rolling||fxBusy||pendingEncounter()||S.herb<H||(kind==='bd'&&S.realm>=TOP))return;
  if(activeBatch)return;
  if(count===5||count===10){beginBatch(kind,count);return}
  let result,done=0,success=0,produced=0,explosions=0;
  while(done<count&&!S.dead&&!pendingEncounter()&&S.herb>=H){
    result=alchemyOnce(kind);
    done++;
    if(result.produced)success++;
    produced+=result.produced;
    if(result.res.boom){explosions++;break}
  }
  if(S.dead)return;
  const name=kind==='bd'?BDAN[S.realm]:DAN[kind].n;
  const summary=name+' · '+success+'/'+done+' mẻ thành công · '+produced+' viên · Tốn '+fmtNum(done*H)+' linh thảo'+
    (explosions?' · Lò nổ, bị thương nhẹ.':done<count&&pendingEncounter()?' · Đã dừng vì có cơ duyên.':'.');
  if(reducedEffects()){
    announceActivity(summary);
    return;
  }
  const ending=explosions?'burst':!success?'ash':success<done?'mixed':'pill';
  const captions={burst:'Hỏa hầu mất khống chế, lò đan nứt vỡ!',ash:'Linh hỏa lụi tàn, dược liệu hóa tro.',
    mixed:'Giữa lớp tro tàn vẫn còn đan thành.',pill:'Đan hương tỏa ra, linh đan xuất lò!'};

  const card=count>1?{...result.res,title:'Kết quả khai lò · '+name,lines:[summary]}:result.res;
  const pillArt=kind==='bd'?IMG.itemBreak:kind==='heal'?IMG.itemHeal:IMG.itemPill;
  fxShow(ending,['Đưa linh thảo vào lò…','Đậy nắp, dẫn linh hỏa…','Dược lực ngưng tụ…',captions[ending]],card,
    ending==='pill'||ending==='mixed'?pillArt:null);
}
