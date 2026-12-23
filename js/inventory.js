function advancedPillUse(id){
  const effect=DanDao.dose(S,id),{r,toxicity,resistance}=effect,count=DanDao.stock(S,id);
  const full=S.realm>=TOP||S.qi>=ProgressiveCultivation.target(S);
  let reason=S.dead?'Kiếp tu hành đã kết thúc.':!count?'Chưa có đan dược trong túi.':'';
  if(!reason&&!effect.useful&&!r.detox)reason='Đan độc đã quá cao. Hãy nghỉ ngơi hoặc giải độc trước khi dùng tiếp.';
  const grade=ITEM_QUALITY[effect.grade]||'Chưa phân phẩm';
  let preview;
  if(r.detox){
    if(!reason)reason=toxicity<=0?'Đan độc hiện tại bằng 0.':effect.detoxWait?
      'Chưa hết thời gian hồi sử dụng. Có thể dùng sau '+fmtT(effect.detoxWait)+'.':'';
    preview='Đan độc '+fmtDecimal(toxicity)+'/100. Liều kế tiếp ('+grade+') giảm '+
      fmtDecimal(Math.min(toxicity,effect.detox))+' đan độc. Cách mỗi liều ít nhất 6 tháng.';
  }else{
    if(!reason&&full)reason='Tu vi đã đầy.';
    preview='Liều kế tiếp ('+grade+') tăng '+fmtQiAmount(full?0:DanDao.doseGain(effect,ProgressiveCultivation.target(S),S.qi))+
      ' tu vi · Đan độc '+fmtDecimal(toxicity)+'/100 → '+fmtDecimal(Math.min(100,toxicity+effect.toxin))+
      '/100 · Kháng tăng tu vi '+fmtDecimal(resistance)+'/80 → '+fmtDecimal(Math.min(80,resistance+r.tolerance))+'/80.';
  }
  return {reason,preview,count,name:r.name};
}
function inventoryRows(){
  const full=S.realm>=TOP||S.qi>=ProgressiveCultivation.target(S);
  const doseText=effect=>'Dùng '+(ITEM_QUALITY[effect.grade]||'đan chưa phân phẩm')+' trước. '+
    (ProgressiveCultivation.toxicity(S)?'Đan độc +'+effect.toxin+' · ':'')+
    'Kháng tính '+fmtDecimal(effect.resistance)+'/80.';
  const qiInfo=id=>{
    const dose=DanDao.dose(S,id);
    return full?'Đã tới bình cảnh.':'Tăng '+fmtQiAmount(DanDao.doseGain(dose,ProgressiveCultivation.target(S),S.qi))+' tu vi. '+doseText(dose);
  };
  const healing=DanDao.dose(S,'heal');
  const heal=S.hurt?(S.hurt>DanDao.woundRelief(healing)?'Giảm thương thế một bậc.':'Chữa khỏi thương thế.')+' '+doseText(healing)
    :S.demon>0?'Xua tan một tầng tâm ma. '+doseText(healing):'Chưa cần dùng (không bị thương, không có tâm ma).';
  const rows=[
    {...EventEngine.itemDefinition('stone'),c:S.stone,d:'Bày pháp trận ('+ptCost()+' mỗi tầng), chữa thương hoặc trao đổi.'},
    {...EventEngine.itemDefinition('herb'),c:S.herb,quality:LinhDuoc.herbQualityRows(S),d:'Nguyên liệu luyện đan. Có thể thu nhanh ở ven núi hoặc trồng trong Linh Điền.'},
    {...EventEngine.itemDefinition('pill'),c:S.pill,d:qiInfo('qi')+(DanDao.dose(S,'qi').useful?'':' Đan độc quá cao; cần nghỉ ngơi hoặc giải độc.'),use:{ok:S.pill>0&&!full&&DanDao.dose(S,'qi').useful,f:eatPill}},
    {...EventEngine.itemDefinition('heal'),c:S.heal,d:heal,use:{ok:S.heal>0&&(S.hurt||S.demon>0),f:healPill}},
    ...DanDao.advanced.map(id=>{
      const info=advancedPillUse(id);
      return {...EventEngine.itemDefinition(id==='detox'?'heal':'pill'),id,
        art:id==='detox'?'itemDetox':'itemEssence',n:info.name,c:info.count,
        d:[info.preview,info.reason].filter(Boolean).join(' '),
        use:{ok:!info.reason,f:id==='detox'?takeDetox:()=>eatPill(id)}};
    }),
  ];
  BDAN.forEach((name,realm)=>{
    const count=S.bdp?.[realm]||0;
    if(count||realm===S.realm)rows.push({...EventEngine.itemDefinition('bdp'),id:'bdp:'+realm,n:name,c:count,obsoleteRealm:realm<S.realm?realm:null,
      d:realm===S.realm?'Tự dùng khi đột phá lên '+REALMS[realm+1]+'. '+doseText(DanDao.dose(S,'bd')):realm<S.realm?'Đã qua cảnh giới sử dụng. Có thể bỏ đan này trong Túi trữ vật.':'Dùng để đột phá lên '+REALMS[realm+1]+'.'});
  });
  return rows.concat(EventEngine.itemRows(S),DaoNghiep.inventoryRows(S)).filter(row=>row.c>0).map(row=>row.qualityModel==='pill-stock'
    ?{...row,quality:pillQualityRows(S,row.id)}:row);
}

const inventoryCategories={resource:'Tài nguyên',herb:'Linh thảo',pill:'Đan dược',seed:'Hạt giống',manual:'Công pháp',treasure:'Linh bảo',artifact:'Pháp khí',event:'Vật phẩm cơ duyên'};

function herbQualityLabel(rows){
  const known=rows.filter(g=>g.id!=='unknown');
  return known.length===1?known[0].name+(rows.some(g=>g.id==='unknown')?' + chưa phân phẩm':''):
    known.length?known.length+' loại phẩm chất':rows.length?'Chưa phân phẩm':'';
}
function itemCard(row,interactive=false){
  const grades=row.quality||[];
  const herb=row.id==='herb',quality=herb?herbQualityLabel(grades):grades.length===1?grades[0].name:grades.length>1?grades.length+' phẩm chất':'';
  const grade=herb?(grades.length===1?grades[0].id:''):QUALITY_IDS[QN.indexOf(quality)]||'';
  const breakdown=herb&&interactive?'<span class="herb-quality-popover" role="tooltip"><strong>Phân bố phẩm chất</strong>'+
    grades.map(g=>'<span data-herb-grade="'+g.id+'"><span>'+g.name+'</span><b>×'+fmtNum(g.quantity)+'</b></span>').join('')+'</span>':'';
  const label=quality?(herb&&interactive?'<button type="button" class="herb-quality-toggle" aria-expanded="false" aria-label="Xem phân bố phẩm chất linh thảo">'+quality+'</button>':'<small>'+quality+'</small>'):'';
  return '<span class="stock-card" data-grade="'+grade+'"'+(herb?' data-herb-stock=""':'')+'><img alt="" src="'+IMG[row.art]+'"><span><strong>'+row.n+'</strong>'+label+'</span><b>×'+fmtNum(row.c)+'</b>'+breakdown+'</span>';
}
document.getElementById('inv').addEventListener('click',event=>{
  const button=event.target.closest('.herb-quality-toggle');if(!button)return;
  const card=button.closest('.stock-card'),open=card.dataset.open==='true';
  card.dataset.open=String(!open);button.setAttribute('aria-expanded',String(!open));
});
document.addEventListener('click',event=>{
  if(event.target.closest('.herb-quality-toggle'))return;
  const card=document.querySelector('#inv .stock-card[data-open="true"]');
  if(card){card.dataset.open='false';card.querySelector('.herb-quality-toggle')?.setAttribute('aria-expanded','false')}
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape')return;
  const card=document.querySelector('#inv .stock-card[data-open="true"]');
  if(card){card.dataset.open='false';card.querySelector('.herb-quality-toggle')?.setAttribute('aria-expanded','false')}
});

function discardObsoletePills(realm,count){
  if(S.dead||!Number.isInteger(realm)||realm<0||realm>=S.realm||!Number.isSafeInteger(count)||count<1||S.bdp[realm]!==count)return false;
  delete S.bdp[realm];normalizePillGrades(S);
  say('Đã bỏ '+fmtNum(count)+' '+BDAN[realm]+' hết công dụng.','', 'ordinary');
  return true;
}
