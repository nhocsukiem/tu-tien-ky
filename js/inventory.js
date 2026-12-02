function inventoryRows(){
  const full=S.realm>=TOP||S.qi>=need();
  const gain15=S.realm>=TOP?0:Math.min(Math.floor(need()*0.15),Math.max(0,need()-S.qi));
  const heal=S.hurt?'Đang bị thương: chữa khỏi hẳn.':(S.demon>0?'Xua tan một tầng tâm ma. Thất bại đột phá vẫn được ghi nhận.':'Chưa cần dùng (không bị thương, không có tâm ma).');
  const rows=[
    {...EventEngine.itemDefinition('stone'),c:S.stone,d:'Bày pháp trận ('+ptCost()+' mỗi tầng), chữa thương hoặc trao đổi.'},
    {...EventEngine.itemDefinition('herb'),c:S.herb,d:S.herb?'Nguyên liệu luyện đan · Phẩm trung bình: '+QN[Math.round(avgQ())]+'.':'Nguyên liệu luyện đan. Có thể thu nhanh ở ven núi hoặc trồng trong Linh Điền.'},
    {...EventEngine.itemDefinition('pill'),c:S.pill,d:full?'Tu vi đã đầy.':'Tăng đến 15% thanh tu vi'+(gain15?' ('+fmtQiAmount(gain15)+' tu vi).':'.'),use:{ok:S.pill>0&&!full,f:eatPill}},
    {...EventEngine.itemDefinition('heal'),c:S.heal,d:heal,use:{ok:S.heal>0&&(S.hurt||S.demon>0),f:healPill}},
  ];
  BDAN.forEach((name,realm)=>{
    const count=S.bdp?.[realm]||0;
    if(count||realm===S.realm)rows.push({...EventEngine.itemDefinition('bdp'),id:'bdp:'+realm,n:name,c:count,obsoleteRealm:realm<S.realm?realm:null,
      d:realm===S.realm?'Tự dùng khi đột phá lên '+REALMS[realm+1]+'.':realm<S.realm?'Đã qua cảnh giới sử dụng. Có thể bỏ đan này trong Túi trữ vật.':'Dùng để đột phá lên '+REALMS[realm+1]+'.'});
  });
  return rows.concat(EventEngine.itemRows(S)).filter(row=>row.c>0).map(row=>row.qualityModel==='pill-stock'
    ?{...row,quality:pillQualityRows(S,row.id)}:row);
}

const inventoryCategories={resource:'Tài nguyên',herb:'Linh thảo',pill:'Đan dược',seed:'Hạt giống',manual:'Công pháp',treasure:'Linh bảo',artifact:'Pháp khí',event:'Vật phẩm cơ duyên'};

function itemCard(row){
  const grades=row.quality||[];
  const quality=row.id==='herb'?QN[Math.round(avgQ())]:grades.length===1?grades[0].name:grades.length>1?grades.length+' phẩm chất':'';
  const grade=QUALITY_IDS[QN.indexOf(quality)]||'';
  return '<span class="stock-card" data-grade="'+grade+'"><img alt="" src="'+IMG[row.art]+'"><span><strong>'+row.n+'</strong>'+
    (quality?'<small>'+(row.id==='herb'?'Phẩm TB: ':'')+quality+'</small>':'')+'</span><b>×'+fmtNum(row.c)+'</b></span>';
}

function discardObsoletePills(realm,count){
  if(S.dead||!Number.isInteger(realm)||realm<0||realm>=S.realm||!Number.isSafeInteger(count)||count<1||S.bdp[realm]!==count)return false;
  delete S.bdp[realm];normalizePillGrades(S);
  say('Đã bỏ '+fmtNum(count)+' '+BDAN[realm]+' hết công dụng.','', 'ordinary');
  return true;
}
