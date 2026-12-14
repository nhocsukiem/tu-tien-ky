// Nine progress bands within the existing Trúc Cơ realm; no new realm or save slot.
const ProgressiveCultivation=(()=>{
  const stage=s=>s.realm===1?Math.min(9,(s.seclusion?.stageCleared??Math.floor(Math.max(0,s.qi)/need(s)*9))+1):null;
  const minorTarget=s=>s.realm===1&&(s.seclusion?.stageCleared??0)<8?
    need(s)*((s.seclusion?.stageCleared??0)+1)/9:null;
  const target=s=>minorTarget(s)??need(s);
  const cap=s=>{if(s.realm===1)s.qi=Math.min(s.qi,target(s));return s.qi};
  const minorBottleneck=s=>minorTarget(s)!==null&&s.qi>=minorTarget(s);
  const realmBottleneck=s=>s.qi>=need(s);
  const bottleneck=s=>minorBottleneck(s)||realmBottleneck(s);
  const progress=s=>{
    const previous=s.realm===1?need(s)*(s.seclusion?.stageCleared??0)/9:0;
    return Math.max(0,Math.min(100,(s.qi-previous)/(target(s)-previous)*100));
  };
  const toxicity=s=>s.realm>1||s.realm===1&&stage(s)>=1;
  const purification=s=>s.realm>1||s.realm===1&&stage(s)>=4;
  const daoHeart=s=>s.realm>1||s.realm===1&&stage(s)>=7;
  const innerDemon=s=>s.realm>1||s.realm===1&&stage(s)>=8;
  const guidance=s=>s.realm>1||s.realm===1&&stage(s)>=9;
  const heartText=s=>{
    const instability=s.seclusion?.instability||0;
    return instability>=70?'Đạo tâm dao động mạnh':instability>=40?'Đạo tâm chưa ổn định':'Đạo tâm ổn định';
  };
  const toxicityText=s=>{
    const value=DanDao.read(s).toxicity;
    return value>=75?'Đan độc rất nặng':value>=50?'Đan độc nặng':value>=20?'Đan độc tích tụ':value>0?'Đan độc nhẹ':
      purification(s)?'Đan độc đã thanh lọc':'Chưa tích đan độc';
  };
  const breakthroughText=s=>{
    if(!guidance(s)||s.realm!==1)return '';
    const prep=DaoCo.predict(s);
    const concerns=[];
    if(DanDao.read(s).toxicity>=20)concerns.push('đan độc làm giảm hiệu quả tu luyện và đan dược');
    if((s.seclusion?.instability||0)>=40)concerns.push('đạo tâm dao động; tu luyện tự nhiên hoặc xuất quan để ổn định');
    if(s.daoCo?.preparation?.instability>=40)concerns.push('Đạo Cơ bất ổn giới hạn phẩm Kim Đan');
    return 'Chuẩn bị kết đan: '+(prep?.name||'xem phẩm Đạo Cơ dự kiến')+'. '+
      (concerns.length?'Lưu ý '+concerns.join('; ')+'.':'Không có cảnh báo đan độc, đạo tâm hoặc bất ổn Đạo Cơ.')+
      ' Tỉ lệ thành công và phẩm nếu thành công là hai kết quả riêng.';
  };
  return {stage,target,cap,minorBottleneck,realmBottleneck,bottleneck,progress,
    toxicity,purification,daoHeart,innerDemon,guidance,heartText,toxicityText,breakthroughText};
})();
