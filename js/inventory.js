function inventoryRows(){
  const full=S.realm>=TOP||S.qi>=need();
  const doseText=effect=>'Dùng '+(ITEM_QUALITY[effect.grade]||'đan chưa phân phẩm')+' trước. Đan độc +'+effect.toxin+' · Kháng tính '+fmtDecimal(effect.resistance)+'/80.';
  const qiInfo=id=>{
    const dose=DanDao.dose(S,id);
    return full?'Tu vi đã đầy.':'Tăng '+fmtQiAmount(DanDao.doseGain(dose,need(),S.qi))+' tu vi. '+doseText(dose);
  };
  const healing=DanDao.dose(S,'heal'),detox=DanDao.dose(S,'detox');
  const heal=S.hurt?(S.hurt>DanDao.woundRelief(healing)?'Giảm thương thế một bậc.':'Chữa khỏi thương thế.')+' '+doseText(healing)
    :S.demon>0?'Xua tan một tầng tâm ma. '+doseText(healing):'Chưa cần dùng (không bị thương, không có tâm ma).';
  const rows=[
    {...EventEngine.itemDefinition('stone'),c:S.stone,d:'Bày pháp trận ('+ptCost()+' mỗi tầng), chữa thương hoặc trao đổi.'},
    {...EventEngine.itemDefinition('herb'),c:S.herb,d:S.herb?'Nguyên liệu luyện đan · Phẩm trung bình: '+QN[Math.round(avgQ())]+'.':'Nguyên liệu luyện đan. Có thể thu nhanh ở ven núi hoặc trồng trong Linh Điền.'},
    {...EventEngine.itemDefinition('pill'),c:S.pill,d:qiInfo('qi'),use:{ok:S.pill>0&&!full,f:eatPill}},
    {...EventEngine.itemDefinition('heal'),c:S.heal,d:heal,use:{ok:S.heal>0&&(S.hurt||S.demon>0),f:healPill}},
    {...EventEngine.itemDefinition('pill'),id:'essence',art:'itemEssence',n:DanDao.recipe(S,'essence').name,c:DanDao.stock(S,'essence'),
      d:qiInfo('essence'),use:{ok:DanDao.stock(S,'essence')>0&&!full,f:()=>eatPill('essence')}},
    {...EventEngine.itemDefinition('heal'),id:'detox',art:'itemDetox',n:detox.r.name,c:DanDao.stock(S,'detox'),
      d:detox.toxicity<=0?'Chưa có đan độc.':detox.detoxWait?'Có thể dùng sau '+fmtT(detox.detoxWait)+'.'
        :'Giảm '+fmtDecimal(Math.min(detox.detox,detox.toxicity))+' đan độc. Cách mỗi liều ít nhất 6 tháng.',
      use:{ok:DanDao.stock(S,'detox')>0&&detox.useful,f:takeDetox}},
  ];
  BDAN.forEach((name,realm)=>{
    const count=S.bdp?.[realm]||0;
    if(count||realm===S.realm)rows.push({...EventEngine.itemDefinition('bdp'),id:'bdp:'+realm,n:name,c:count,obsoleteRealm:realm<S.realm?realm:null,
      d:realm===S.realm?'Tự dùng khi đột phá lên '+REALMS[realm+1]+'. '+doseText(DanDao.dose(S,'bd')):realm<S.realm?'Đã qua cảnh giới sử dụng. Có thể bỏ đan này trong Túi trữ vật.':'Dùng để đột phá lên '+REALMS[realm+1]+'.'});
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
