// ===== THÚC LINH THẢO & LUYỆN ĐAN: hiệu ứng, màn hình kết quả, tỉ lệ thành công =====
const ITEM_QUALITY=Object.freeze({low:'Hạ phẩm',medium:'Trung phẩm',high:'Thượng phẩm',supreme:'Cực phẩm'});
const QUALITY_IDS=Object.keys(ITEM_QUALITY);
const QN=[...Object.values(ITEM_QUALITY),'Biến dị'];
const QC=['154,170,160','90,200,140','90,170,255','255,200,70','230,90,255'];
// A common reagent, collected independently of the planted plots.
const plantT=()=>Math.max(1,Math.pow(2,S.realm)/8);
const PLANT_YIELD=1;
const EXTRA_HERB_REALM=6,EXTRA_HERB_CHANCE=.25;
function fmtT(m){
  if(m<=0)return '0 tháng';
  if(m<1)return fmtNum(Math.max(1,Math.round(m*4)))+' tuần';
  if(m<12)return fmtDecimal(m)+' tháng';
  return fmtDecimal(m/12)+' năm';
}
// Kho linh thảo: S.herb là số lượng, S.hqs là tổng điểm phẩm chất (0 Hạ ... 4 Biến dị) để tính phẩm chất trung bình.
function addHerb(n,q){LinhDuoc.addGeneric(S,n,q)}
function avgQ(){return S.herb>0?Math.max(0,Math.min(4,(S.hqs||0)/S.herb)):1}
const PILL_STOCK_IDS=['pill','heal',...BDAN.map((_,realm)=>'bdp:'+realm),...DanDao.advanced];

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
    const count=DanDao.stock(s,id);
    const grades=pillGradesFor(s,id,count||0);
    if(Object.keys(grades).length)kept[id]=grades;
  }
  if(Object.keys(kept).length)s.pillGrades=kept;
  else delete s.pillGrades;
}
function pillQualityRows(s,id){
  const quantity=DanDao.stock(s,id);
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
// ---------- thu hái nguyên liệu chung ven núi ----------
function plantOnce(){
  const t=plantT();
  const yieldCount=PLANT_YIELD+(S.realm>=EXTRA_HERB_REALM&&Math.random()<EXTRA_HERB_CHANCE?1:0);
  addHerb(yieldCount,0);
  say('Thu nhanh '+yieldCount+' gốc linh thảo chung · Hạ phẩm · '+fmtT(t)+'.','g','herb');
  advance(t);
  finishActivity('plant');
  return yieldCount;
}
function plant(count=1){
  if(count<1||S.dead||S.rolling||fxBusy||activeBatch||pendingEncounter())return;
  const m0=S.m;
  let done=0,harvested=0;
  while(done<count&&!S.dead&&!pendingEncounter()){
    harvested+=plantOnce();
    done++;
  }
  const summary='Thu '+fmtNum(harvested)+' gốc linh thảo chung · Hạ phẩm · '+fmtT(S.m-m0)+'.';
  if(S.dead)return;
  if(gardenOpen){
    const feedback=document.getElementById('quickHarvestStatus');
    if(feedback)feedback.textContent=summary;
  }
  if(reducedEffects()){announceActivity(summary);return}
  fxShow('forage',['Tìm linh thảo ven núi…','Phát hiện linh thảo bên sườn đá…','Thu gom dược liệu.'],
    {img:'itemHerb',glow:QC[0],title:'Thu gom dược liệu',lines:[summary,'Nguyên liệu chung dùng cho các công thức luyện đan.']});
}

// ---------- luyện đan ----------
function alchemyOnce(kind,quote=DanDao.quote(S,kind)){
  const {r,mix,months,success,blast,odds}=quote;
  if(!quote.max||!LinhDuoc.consumePlan(S,mix))return null;
  const H=r.cost,ok=Math.random()<success;
  const use='Tiêu hao: '+H+' linh thảo (phẩm chất trung bình: '+QN[Math.min(4,Math.round(mix.quality))]+')';
  const rate='Tỉ lệ thành công: '+Math.round(success*100)+'%';
  let res,produced=0,grade=null;
  const priorRank=DanDao.progression(S).rank.name;
  S.alch=(S.alch||0)+1;
  const newRank=DanDao.progression(S).rank.name;
  if(newRank!==priorRank)announceActivity('Thăng cấp '+newRank+' · đan phương và hỏa hầu đã cập nhật.');
  if(ok){
    const tier=DanDao.rollGrade(Math.random(),odds),n=1+[0,0,1,2][tier];
    produced=n;
    grade=QUALITY_IDS[tier];
    DanDao.setStock(S,r.stock,DanDao.stock(S,r.stock)+n);
    recordPillGrade(S,r.stock,grade,n);
    say('Luyện thành công '+n+' viên '+r.name+' ('+ITEM_QUALITY[grade]+').',tier>=2?'y':'g','alchemy');
    res={img:tier>=2?'ok':'ldOk',card:tier<2,glow:QC[tier+1],filter:'',title:tier===3?'Dị tượng xuất hiện!':tier===2?'Đan thành thượng phẩm!':'Luyện đan thành công!',
      lines:['Đan dược: '+r.name,'Phẩm chất: '+ITEM_QUALITY[grade],'Số lượng: +'+n+' viên',use,rate,'Kinh nghiệm luyện đan: +1']};
  }else{
    const boom=Math.random()<blast;
    if(boom)hurtUp(1);
    say(boom?'Lò đan nổ tung, mất '+H+' linh thảo và bị thương nhẹ.':'Lửa tắt, đan không thành, mất '+H+' linh thảo.','b',boom?'injury':'alchemy');
    res={img:boom?'ldFail':'fail',card:boom,glow:boom?'255,70,60':'150,110,200',filter:boom?'saturate(1.4) hue-rotate(-15deg)':'',bad:true,boom,title:boom?'Luyện đan thất bại · Lò đan nổ':'Luyện đan thất bại',
      lines:['Đan dược: '+r.name,'Kinh nghiệm luyện đan: +1',use+' (mất trắng)',rate].concat(boom?['Hậu quả: bị thương nhẹ.']:['Linh thảo đã bị cháy hỏng.'])};
  }
  advance(months);
  finishActivity('alchemy');
  return {res,produced,grade,cost:H,months};
}
function alchemy(kind='qi',count=1,batch=count>1){
  if(activeBatch||!Number.isInteger(count)||count<1||count>10||S.dead||S.rolling||fxBusy||pendingEncounter())return;
  const quote=DanDao.quote(S,kind);
  if(!quote.max||S.m+quote.months>=S.life*12)return;
  if(batch){beginBatch(kind,Math.min(count,quote.max));return}
  const {res,produced,grade}=alchemyOnce(kind,quote);
  if(S.dead)return;
  if(reducedEffects()){
    const name=quote.r.name;
    announceActivity(name+' · '+(produced?1:0)+'/1 lần thành công · '+produced+' viên · Tốn '+fmtNum(quote.r.cost)+' linh thảo'+(res.boom?' · Lò nổ, bị thương nhẹ.':'.'));
    const feedback=document.getElementById('quickAlchemyStatus');
    if(feedback)feedback.textContent=res.title+' · '+res.lines.join(' · ');
    return;
  }
  const ending=res.boom?'burst':produced?'pill':'ash';
  const captions={burst:'Hỏa hầu mất khống chế, lò đan nứt vỡ!',ash:'Lửa tắt, dược liệu hóa tro.',pill:'Đan hương tỏa ra, linh đan xuất lò!'};
  const pillArt=recipeVisuals[kind].art;
  if(produced)res.itemArt=pillArt;
  if(res.boom)res.art='img/cinema/jade-cauldron-explosion.gif';
  fxShow(ending,['Đưa linh thảo vào lò…','Đậy nắp, dẫn linh hỏa…','Dược lực ngưng tụ…',captions[ending]],res,{pillArt:produced?pillArt:null,grade});
}
