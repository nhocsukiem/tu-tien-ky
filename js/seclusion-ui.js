// Presentation only: uses the existing seclusion state, clock, events and save.
const SeclusionUI=(()=>{
  if(typeof HTMLElement==='undefined')return {open(){},close(){},render(){},isOpen:()=>false,shouldPause:()=>false,speed:()=>1};
  const byId=id=>document.getElementById(id);
  const panel=byId('seclusionDialog');
  byId('scAdvanced').append(panel.querySelector('.sc-mode-list'),panel.querySelector('.sc-stop-list'));
  let rate=1,paused=false,awaitContinue=false,outcome='',finished=false,preparing=false,selectedMode='normal',lastEventKey='';
  const isOpen=()=>!panel.hidden;
  const speed=()=>isOpen()?rate:1;
  const yearsMonths=months=>fmtT(Math.max(0,Math.floor(months)));
  const ageText=months=>fmtNum(Math.floor(months/12))+' tuổi, tháng '+(Math.floor(months)%12+1);
  const summaryDelta=value=>{const rounded=Math.round((value||0)*100)/100;return (rounded>0?'+':'')+fmtDecimal(rounded||0)};
  const shouldPause=()=>isOpen()&&(preparing||paused||S.seclusion?.paused||awaitContinue);
  function renderGrades(selectId){
    const select=byId(selectId),rows=pillQualityRows(S,'bdp:'+S.realm);
    select.replaceChildren(...rows.map(row=>{
      const option=document.createElement('option');option.value=row.id;
      option.textContent=row.name+' · '+row.quantity+' viên';return option;
    }));
    const chosen=DanDao.dose(S,'bd')?.grade;
    select.value=rows.some(row=>row.id===chosen)?chosen:rows[0]?.id||'';
    return rows.length>0;
  }
  const breakthroughDetails=bonus=>{
    const dose=DanDao.dose(S,'bd');
    const stock=bdHave();
    const pill=BDAN[S.realm]+' — có '+stock+', cần 1; dùng '+(ITEM_QUALITY[dose?.grade]||'chưa phân phẩm')+'.';
    const eligible=canBreak();
    const chance=Math.round(effectiveBreakthroughChance(bonus)*100);
    const lost=5+S.realm*5;
    const failures=S.fails||0;
    const fatal=failures>=2?' Đã thất bại '+failures+'/3. Thất bại lần này sẽ tọa hóa.':
      ' Đã thất bại '+failures+'/3. Thất bại lần thứ ba cùng cảnh giới sẽ tọa hóa.';
    return 'Tu vi '+fmtCompact(Math.floor(S.qi))+' / '+fmtCompact(ProgressiveCultivation.target(S))+
      '. '+pill+' '+(eligible?'Xác suất '+chance+'%'+(bonus?' (gồm +'+fmtDecimal(bonus*100)+' điểm % hỗ trợ từ Bế Quan)':' trước khi nhận hỗ trợ Bế Quan')+'. ':'Chưa thể thử đột phá. ')+
      'Thất bại: mất 1 viên đan, '+lost+
      ' năm thọ nguyên, '+Math.round((1-Math.min(.7,.7-.03*S.realm))*100)+
      '% tu vi và chịu thương.'+fatal+
      (S.realm>=4?' Cảnh giới này còn có nguy cơ tâm ma.':'');
  };
  function pending(){return S.ev!=null||EventEngine.isEnabled()&&EventEngine.hasPending(S)}
  function close(force=false){
    if(!isOpen()||S.seclusion?.active&&!force)return;
    panel.hidden=true;rate=S.seclusion?.speed||1;paused=false;awaitContinue=false;outcome='';finished=false;preparing=false;
    byId('ev').hidden=!pending();
    stopAuto();startAuto();
  }
  function open(){
    if(!S.seclusion?.active)return;
    finished=false;preparing=false;rate=S.seclusion.speed||1;paused=!!S.seclusion.paused;
    panel.hidden=false;
    byId('scPrepare').hidden=true;
    panel.querySelector('.sc-scene').hidden=false;
    panel.querySelector('.sc-main-body').hidden=false;
    setJournalExpanded(!matchMedia('(max-width:700px)').matches);
    render();
    byId('ev').hidden=true;
  }
  function prepare(){
    if(S.seclusion?.active||S.dead||S.rolling)return;
    stopAuto();preparing=true;finished=false;selectedMode='normal';
    for(const [id,key] of [['scStopFull','full'],['scStopLife','lowLife'],['scStopPills','pillOut'],
      ['scStopToxicity','toxicity'],['scStopInjury','injury']])
      byId(id).checked=S.seclusion?.stop?.[key]??Seclusion.fresh().stop[key];
    byId('scAdvanced').open=!matchMedia('(max-width:700px)').matches&&!ProgressiveCultivation.bottleneck(S);
    if(!ProgressiveCultivation.bottleneck(S)){
      try{
        const last=localStorage.getItem('tham-uyen-seclusion-duration');
        if([...byId('scDuration').options].some(option=>option.value===last))byId('scDuration').value=last;
        const custom=Number(localStorage.getItem('tham-uyen-seclusion-custom-months'));
        if(Number.isInteger(custom)&&custom>=1&&custom<=6000)byId('scCustomMonths').value=String(custom);
      }catch{}
    }
    if(ProgressiveCultivation.bottleneck(S))byId('scDuration').value=ProgressiveCultivation.minorBottleneck(S)?'1':
      S.realm===0?'3':S.realm===1?'12':'custom';
    if(ProgressiveCultivation.realmBottleneck(S)&&S.realm>=2)byId('scCustomMonths').value='24';
    panel.hidden=false;
    setJournalExpanded(!matchMedia('(max-width:700px)').matches);
    render();
  }
  function setJournalExpanded(expanded){
    byId('scJournal').hidden=!expanded;
    byId('scJournalToggle').setAttribute('aria-expanded',String(expanded));
  }
  const narrowJournal=matchMedia('(max-width:700px)');
  narrowJournal.addEventListener('change',event=>{
    if(isOpen())setJournalExpanded(!event.matches);
  });
  function configuration(){
    if(Seclusion.insightRetreat(S))return {mode:'normal',limitMonths:Seclusion.rules.insightMonths,
      durationKind:'fixed',stop:{full:false,lowLife:true},speed:S.seclusion?.speed||1,_confirmed:true};
    const duration=byId('scDuration').value;
    const custom=Number(byId('scCustomMonths').value);
    const limitMonths=duration==='custom'?custom:duration==='full'||duration==='condition'?null:Number(duration);
    return {mode:selectedMode,limitMonths,durationKind:duration==='full'?'full':duration==='condition'?'condition':'fixed',pillId:byId('scPill').value,pillInterval:Seclusion.rules.pillInterval,
      refineTarget:byId('scRefine').value,stop:{full:duration==='full'||byId('scStopFull').checked,
        lowLife:byId('scStopLife').checked,pillOut:byId('scStopPills').checked,
        toxicity:byId('scStopToxicity').checked,injury:byId('scStopInjury').checked,breakthrough:true},
      speed:S.seclusion?.speed||1,_confirmed:true};
  }
  function renderPrepare(){
    byId('scPrepare').hidden=false;
    panel.querySelector('.sc-scene').hidden=true;
    panel.querySelector('.sc-main-body').hidden=true;
    byId('scClose').hidden=false;
    byId('scClose').textContent='Hủy';
    const insight=Seclusion.insightRetreat(S);
    byId('scAdvanced').hidden=insight;
    byId('scDurationWrap').hidden=insight;
    byId('scCustomWrap').hidden=insight||byId('scDuration').value!=='custom';
    byId('scPillWrap').hidden=selectedMode!=='pill';
    byId('scRefineWrap').hidden=selectedMode!=='refine';
    byId('scDeathConfirm').hidden=selectedMode!=='death';
    for(const button of panel.querySelectorAll('[data-sc-mode]'))
      button.setAttribute('aria-pressed',String(button.dataset.scMode===selectedMode));
    const config=configuration();
    const preparesBreakthrough=selectedMode==='normal'||selectedMode==='death';
    const realmBreak=preparesBreakthrough&&ProgressiveCultivation.realmBottleneck(S)&&!insight;
    const minorBreak=preparesBreakthrough&&ProgressiveCultivation.minorBottleneck(S);
    byId('scPrepareTitle').textContent=insight?'Bế quan ngộ đạo':realmBreak?'Chuẩn bị đột phá '+REALMS[S.realm+1]:
      minorBreak?'Chuẩn bị vượt bình cảnh':'Thiết lập bế quan';
    byId('scBreakthroughPlan').hidden=!realmBreak&&!minorBreak&&!insight;
    if(insight)byId('scBreakthroughPlan').textContent='Tự ngộ đạo trong tối đa '+fmtT(Seclusion.rules.insightMonths)+
      ' bế quan khi tu vi vẫn viên mãn. Có thể xuất quan nếu cần chữa thương hoặc dưỡng sức.';
    byId('scGradeWrap').hidden=!realmBreak||!renderGrades('scGrade');
    if(realmBreak)byId('scBreakthroughPlan').textContent='Từ '+REALMS[S.realm]+' đến '+REALMS[S.realm+1]+
      '. Cần chuẩn bị '+yearsMonths((S.realm===0?3:S.realm===1?12:24)*
      (selectedMode==='death'?Seclusion.rules.deathPrepFactor:1))+' trong bế quan. '+
      breakthroughDetails(0)+(canBreak()?' Đã đủ điều kiện.':' Chưa đủ điều kiện; hãy kiểm tra bảng Đột phá.');
    else if(minorBreak)byId('scBreakthroughPlan').textContent='Vượt bình cảnh tiểu cảnh giới sau 1 tháng chuẩn bị; không dùng đan đột phá.';
    const validDuration=config.limitMonths===null||Number.isSafeInteger(config.limitMonths)&&config.limitMonths>=1&&config.limitMonths<=6000;
    const customInvalid=byId('scDuration').value==='custom'&&!validDuration;
    byId('scCustomMonths').setAttribute('aria-invalid',String(customInvalid));
    byId('scCustomError').hidden=!customInvalid;
    byId('scCustomError').textContent=customInvalid?'Nhập số nguyên từ 1 đến 6.000 tháng.':'';
    const selectedDose=DanDao.dose(S,config.pillId);
    const pillAvailable=selectedMode!=='pill'||DanDao.stock(S,selectedDose?.r.stock)>0&&!!selectedDose?.useful;
    const lifeAvailable=selectedMode!=='death'||Seclusion.remainingLifeMonths(S)>=12;
    const refineReason=selectedMode==='refine'?(config.refineTarget==='detox'?
      (!ProgressiveCultivation.purification(S)?'Cảnh giới này chưa cần thanh lọc đan độc.':
        DanDao.read(S).toxicity<=0?'Đan độc đã thanh tịnh.':''):
      DaoCo.quote(S,config.refineTarget).reason):'';
    const blockReason=!validDuration?'Nhập thời hạn hợp lệ từ 1 đến 6.000 tháng.':
      !pillAvailable?'Thiếu đan phù hợp hoặc chưa thể dùng an toàn.':
      !lifeAvailable?'Thọ nguyên còn lại chưa đủ cho Bế tử quan.':
      refineReason||
      (realmBreak&&!canBreak()?
        (bdHave()<1?'Thiếu '+BDAN[S.realm]+' ('+bdHave()+'/1).':'Chưa đủ điều kiện đột phá; xem bảng Đột phá.'):null)||
      (selectedMode==='death'&&!byId('scDeathAgree').checked?'Xác nhận rủi ro Bế tử quan trước khi bắt đầu.':'');
    byId('scStart').disabled=!!blockReason;
    byId('scStart').setAttribute('aria-describedby',blockReason?'scBlockReason':'scEstimate');
    byId('scBlockReason').textContent=blockReason;
    byId('scBlockReason').hidden=!blockReason;
    const durationText=config.limitMonths===null?byId('scDuration').selectedOptions[0].textContent:
      validDuration?yearsMonths(config.limitMonths):'chưa hợp lệ';
    byId('scStart').textContent='Bắt đầu bế quan · '+durationText;
    const pillStock=selectedMode==='pill'?DanDao.stock(S,selectedDose?.r.stock):0;
    const pillText=selectedMode==='pill'?' Đan hiện có: '+pillStock+' viên.'+
      (config.limitMonths===null?' Tự dùng mỗi '+yearsMonths(Seclusion.rules.pillInterval)+'.':
        ' Dự kiến dùng tối đa '+Math.min(pillStock,Math.ceil(config.limitMonths/Seclusion.rules.pillInterval))+' viên.'):
      '';
    const deathText=selectedMode==='death'?' Mỗi tháng hao thêm '+Seclusion.rules.deathVitalityCost+' tháng sinh cơ.':'';
    const goalLabels={normal:'Tu luyện',insight:'Lĩnh ngộ',nurture:'Ôn dưỡng',prepare:'Chuẩn bị Kết Đan'};
    const remainingQi=Math.max(0,ProgressiveCultivation.target(S)-S.qi);
    const monthlyGain=cultivationGain(1,'quan');
    const estimatedMonths=DaoNghiep.data(S).goal==='normal'&&remainingQi>0&&monthlyGain>0?Math.ceil(remainingQi/monthlyGain):null;
    const goalEstimate=!insight&&estimatedMonths?
      ' Ước tính '+yearsMonths(estimatedMonths)+' để đủ tu vi nếu không gặp biến cố.':'';
    const expectedMonths=config.limitMonths??estimatedMonths;
    const expectedLifeCost=expectedMonths*(selectedMode==='death'?1+Seclusion.rules.deathVitalityCost:1);
    byId('scEstimate').textContent=(validDuration?'Dự kiến: '+durationText+' (tuổi tăng tương ứng).':'Nhập số nguyên từ 1 đến 6.000 tháng.')+
      ' Mục tiêu: '+(insight?'Ngộ đạo':goalLabels[DaoNghiep.data(S).goal]||goalLabels.normal)+'.'+goalEstimate+
      (validDuration&&expectedMonths!==null&&expectedLifeCost>=Seclusion.remainingLifeMonths(S)?' Cảnh báo: thời hạn có thể vượt quá thọ nguyên còn lại.':'')+pillText+deathText+
      (!pillAvailable?' Chưa có đan phù hợp hoặc chưa thể dùng an toàn.':'')+
      (refineReason?' '+refineReason:'')+
      (realmBreak&&!canBreak()?(bdHave()<1?' Thiếu '+BDAN[S.realm]+' ('+bdHave()+'/1).':' Chưa đủ điều kiện đột phá; xem bảng Đột phá.'):'');
  }
  function finish(){
    stopAuto();panel.hidden=false;finished=true;paused=true;awaitContinue=false;rate=S.seclusion?.speed||1;
    outcome='';
    render();
  }
  function renderSummary(){
    const summary=S.seclusion.lastSummary;
    const rows=byId('scSummaryRows');rows.replaceChildren();
    if(!summary)return;
    renderMilestoneArt('scSummaryArt',summary.realmFrom,summary.realmTo,summary.breakthroughOutcome?.success);
    const entries=[
      ['Thời gian bế quan',yearsMonths(summary.months)],
      ...(summary.breakthroughOutcome?[['Kết quả đột phá',summary.breakthroughOutcome.success?'Thành công':'Thất bại'],
        ['Hậu quả',summary.breakthroughOutcome.success?'Không có':
          'Mất '+fmtNum(summary.breakthroughOutcome.qiLost)+' tu vi · '+summary.breakthroughOutcome.yearsLost+
          ' năm thọ nguyên · thương '+['không','nhẹ','nặng'][summary.breakthroughOutcome.hurt]+
          ' · thất bại '+summary.breakthroughOutcome.fails+'/3']]:[]),
      ['Tuổi',ageText(summary.startAge)+' → '+ageText(summary.endAge)],
      ['Cảnh giới',REALMS[summary.realmFrom??S.realm]+' → '+REALMS[summary.realmTo??S.realm]],
      ['Phẩm mới',summary.quality||'Không có'],
      ['Tu vi do tu luyện (không gồm cơ duyên)','+'+fmtDecimal(summary.qiGain)],
      ['Thọ nguyên còn',yearsMonths(Seclusion.remainingLifeMonths(S))],
      ['Sinh cơ hao thêm',yearsMonths(summary.lifeDamage)],
      ['Đan đã dùng',Math.max(summary.pillsUsed,-(summary.resourceChange?.breakthroughPills||0))+' viên'+
        (summary.pillLabel?' ('+summary.pillLabel+')':'')],
      ['Đan độc',summaryDelta(summary.toxicityChange)],
      ['Tinh thuần',summaryDelta(summary.purityChange)],
      ['Kinh mạch',summaryDelta(summary.foundationChange?.meridians)],
      ['Mức nén tu vi',summaryDelta(summary.foundationChange?.compression)],
      ['Sự kiện đã gặp',summary.events+' lần'],
      ['Biến động thế giới',(summary.world||[]).length+' tin'],
      ['Bình cảnh',summary.breakthroughReady?'Có thể chuẩn bị đột phá':'Chưa tới']
    ];
    for(const [key,label] of Object.entries({stone:'Linh thạch',herb:'Linh thảo',pill:'Tụ Linh Đan',
      heal:'Đan chữa thương',breakthroughPills:'Đan đột phá'})){
      const change=summary.resourceChange?.[key]||0;
      entries.push([label,(change>0?'+':'')+change]);
    }
    for(const [label,value] of entries){
      const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=label;dd.textContent=value;row.append(dt,dd);rows.append(row);
    }
    for(const news of summary.world||[]){
      const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent='Thế sự · '+yearsMonths(news.month);dd.textContent=news.text;
      row.append(dt,dd);rows.append(row);
    }
    for(const event of summary.eventHistory||[]){
      const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent='Cơ duyên · '+ageText(event.month);
      dd.textContent=event.title+' · '+event.choice+' · '+event.outcome;
      row.append(dt,dd);rows.append(row);
    }
    byId('scBreakthrough').disabled=!ProgressiveCultivation.bottleneck(S);
    byId('scFoundation').disabled=!S.daoCo?.preparation;
  }
  function eventChoices(){
    const host=byId('scEventChoices');
    host.replaceChildren();
    for(const original of byId('evO').querySelectorAll('button')){
      const button=original.cloneNode(true);
      const label=[...original.childNodes].filter(node=>node.nodeType===3).map(node=>node.textContent).join('').trim();
      const title=document.createElement('strong');
      title.className='sc-choice-label';
      title.textContent=label;
      button.replaceChildren(title,...[...original.querySelectorAll('.event-choice-detail')].map(detail=>detail.cloneNode(true)));
      button.addEventListener('click',()=>{
        if(button.disabled)return;
        const prior=S.log[0];
        const eventTitle=byId('evT').textContent;
        const wasPaused=paused||!!S.seclusion?.paused;
        awaitContinue=true;
        if(S.seclusion?.active)S.seclusion.paused=true;
        original.click();
        if(!pending()){
          outcome=S.log[0]!==prior?S.log[0]?.t:'Lựa chọn đã được ghi nhận.';
          const historyOwner=S.seclusion?.active?S.seclusion.session:S.seclusion?.lastSummary;
          if(historyOwner){
            const history=historyOwner.eventHistory||=[];
            history.push({title:eventTitle.slice(0,100),choice:label.slice(0,100),outcome:outcome.slice(0,200),month:S.m});
            if(history.length>20)history.shift();
          }
          if(S.seclusion?.active){
            const blocked=wasPaused||S.dead||!!S.seclusion.stopReason||!!S.seclusion.breakthrough?.resolved;
            S.seclusion.paused=blocked;paused=blocked;awaitContinue=blocked;
            save();
          }
          else if(S.seclusion?.lastSummary){finish();byId('scClose').focus();return}
          render();
          if(S.seclusion?.active&&!awaitContinue)startAuto();
          else byId('scContinue').focus();
        }else if(S.log[0]===prior)awaitContinue=false;
      });
      host.append(button);
    }
  }
  function renderMilestoneArt(id,from,to,success){
    const art=byId(id);
    const source=from===0?byId('scPortrait').getAttribute('src'):IMG[['daoTruc','daoKim','daoAnh'][from]];
    art.hidden=!source||!success;
    if(!art.hidden){
      if(art.getAttribute('src')!==source)art.src=source;
      art.alt='Minh họa mốc '+REALMS[to];
    }
  }
  function renderRoomJournal(){
    const journal=byId('scJournal');journal.replaceChildren();
    for(const entry of S.log.slice(0,30)){
      const li=document.createElement('li'),time=document.createElement('small');
      li.dataset.kind=entry.kind||'ordinary';
      time.textContent=Number.isFinite(entry.m)?ageText(entry.m):'Không rõ thời điểm';
      li.append(time,document.createTextNode(entry.t));journal.append(li);
    }
    if(!S.log.length){const li=document.createElement('li');li.textContent='Chưa có ghi chép.';journal.append(li)}
  }
  function render(){
    if(!isOpen())return;
    if(!preparing&&((!S.seclusion?.active&&!finished)||S.dead)){close(true);return}
    const cave=Seclusion.caveFor(S),b=S.seclusion.breakthrough;
    const progress=ProgressiveCultivation.progress(S);
    byId('scCaveRank').textContent='Động phủ hạng '+cave.rank;
    const portrait=S.gender==='female'?'img/nu-dao-si.jpg':S.gender==='male'?'img/dao-si.jpg':'img/mountain-retreat-profile.webp';
    if(byId('scPortrait').getAttribute('src')!==portrait)byId('scPortrait').src=portrait;
    byId('scName').textContent=S.name;
    const rank=byId('stage').textContent;
    const step=S.realm===1?' · bước '+ProgressiveCultivation.stage(S)+'/9':'';
    byId('scRealm').textContent=REALMS[S.realm]+(rank?' · '+rank:'')+step;
    byId('scAge').textContent=ageText(S.m);
    byId('scLife').textContent=fmtNum(S.life)+' năm';
    byId('scLifeMobile').textContent=fmtNum(S.life)+' năm';
    const lifeUsed=Math.min(100,Math.round((S.m+(S.seclusion.lifeDamage||0))/(S.life*12)*100));
    byId('scLifeProgress').value=lifeUsed;
    byId('scLifeProgress').setAttribute('aria-valuetext','Đã dùng '+lifeUsed+'% thọ nguyên');
    byId('scRemaining').textContent=yearsMonths(Seclusion.remainingLifeMonths(S));
    byId('scVitalityDamage').textContent=yearsMonths(S.seclusion.lifeDamage||0);
    byId('scVitalityMobile').textContent=yearsMonths(S.seclusion.lifeDamage||0);
    byId('scCaveName').textContent=cave.name;
    byId('scCaveDetail').textContent=cave.detail;
    byId('scCaveDetailMobile').textContent=cave.detail;
    byId('scCaveBonus').textContent='Hạng '+cave.rank+' · '+(cave.rank==='Phàm'?'điều kiện sơ sài':cave.rank==='Thiên'?'linh mạch thượng hạng':'linh khí ổn định');
    byId('scCaveSummary').textContent='Động phủ · hạng '+cave.rank;
    const toxicity=DanDao.read(S).toxicity;
    byId('scPurity').textContent=fmtDecimal(S.daoCo?.preparation?.purity||0)+'/100';
    byId('scToxicity').textContent=fmtDecimal(toxicity)+'/100 · '+(toxicity>=90?'Bộc phát':toxicity>=75?'Công tâm':toxicity>=50?'Tắc nghẽn':toxicity>=20?'Tích tụ':'Thanh tịnh');
    byId('scFoundationState').textContent=(DaoCo.history(S).at(-1)||'Chưa có phẩm Đạo Cơ')+
      ' · Dự kiến '+(DaoCo.predict(S)?.name||'đang bồi dưỡng');
    const art=byId('scScene');if(art.getAttribute('src')!==cave.art)art.src=cave.art;
    byId('scSceneCaption').textContent=cave.name+' · '+cave.detail;
    renderRoomJournal();
    if(preparing){renderPrepare();return}
    const hasEvent=pending();
    panel.dataset.hasEvent=String(hasEvent);
    const wasFinished=panel.dataset.finished==='true';
    panel.dataset.finished=String(finished);
    const wasReady=panel.dataset.ready==='true';
    panel.dataset.ready=String(!finished&&!hasEvent&&!!b?.resolved&&!b.attempted);
    if(!wasReady&&panel.dataset.ready==='true'&&matchMedia('(max-width:700px)').matches)
      requestAnimationFrame(()=>panel.querySelector('.sc-progress-section').scrollIntoView({block:'start',behavior:'smooth'}));
    const eventKey=hasEvent?(S.ee?.pending||S.ev||byId('evT').textContent):'';
    if(hasEvent&&eventKey!==lastEventKey&&matchMedia('(max-width:700px)').matches)
      requestAnimationFrame(()=>byId('scEvent').scrollIntoView({block:'center',behavior:'smooth'}));
    lastEventKey=eventKey;
    byId('scState').textContent=finished?'Đã xuất quan':hasEvent?'Cơ duyên cần lựa chọn':b?.resolved&&!b.attempted?(b.kind==='realm'&&!canBreak()?'Chưa đủ điều kiện đột phá':'Đã sẵn sàng đột phá'):b?.resolved?'Lượt đột phá đã kết thúc':S.seclusion.stopReason||
      (awaitContinue?'Đã xử lý cơ duyên':paused||S.seclusion.paused?'Đã tạm dừng':'Đang bế quan tu luyện…');
    byId('scModeStatus').textContent=({normal:'Bế quan thường',pill:'Bế quan phục đan',refine:'Bế quan luyện hóa',death:'Bế tử quan'})[S.seclusion.mode]+
      (S.seclusion.mode==='pill'?' · Đã dùng '+(S.seclusion.session?.pillsUsed||0)+' viên đan':'')+
      (S.seclusion.limitMonths===null?(S.seclusion.durationKind==='full'?' · Đến khi đầy tu vi':' · Đến khi gặp điều kiện dừng'):' · Thời hạn '+yearsMonths(S.seclusion.limitMonths));
    const previousQi=S.realm===1?need(S)*(S.seclusion.stageCleared??0)/9:0;
    byId('scProgressText').textContent=fmtDecimal(Math.max(0,S.qi-previousQi))+' / '+
      fmtCompact(Math.floor(ProgressiveCultivation.target(S)-previousQi));
    byId('scProgress').setAttribute('aria-label',S.realm===1?'Tiến độ tu vi bước '+ProgressiveCultivation.stage(S)+'/9':'Tiến độ tu vi cảnh giới');
    byId('scProgressPercent').textContent=fmtDecimal(progress)+'%';
    byId('scProgress').value=progress;
    byId('scPreparation').hidden=!b||finished;
    if(b&&!finished){
      const preparation=Math.min(100,b.months/b.required*100);
      byId('scPrepText').textContent=fmtT(b.months)+' / '+fmtT(b.required);
      byId('scPrepPercent').textContent=b.resolved?'Hoàn tất':fmtDecimal(preparation)+'%';
      byId('scPrepProgress').value=preparation;
    }
    byId('scPrepBonus').hidden=!b||finished||S.seclusion.mode!=='death'||b.kind!=='realm'||b.attempted;
    if(!byId('scPrepBonus').hidden)byId('scPrepBonus').textContent=b.resolved?
      'Đột phá ngay: xác suất tăng tối đa '+Math.round(Seclusion.rules.deathBreakthroughBonus*100)+' điểm %.':
      'Hoàn tất tử quan sẽ tăng tối đa '+Math.round(Seclusion.rules.deathBreakthroughBonus*100)+' điểm % xác suất đột phá nếu thử ngay.';
    byId('scCurrent').textContent=REALMS[S.realm];
    byId('scTarget').textContent='→ '+(b?.kind==='minor'?'Trúc Cơ · bước '+Math.min(9,ProgressiveCultivation.stage(S)+1):REALMS[Math.min(TOP,S.realm+1)]);
    byId('scElapsed').textContent='Đã bế quan: '+yearsMonths(S.seclusion.months);
    byId('scGain').textContent=finished?'Buổi bế quan đã kết thúc':'Hiệu suất bế quan: +'+Math.round(Seclusion.bonus(S)*100)+'%';
    byId('scInstability').textContent=ProgressiveCultivation.daoHeart(S)?'Tâm cảnh bất ổn: '+fmtDecimal(S.seclusion.instability)+'/100':'';
    byId('scEvent').hidden=!hasEvent;byId('scQuiet').hidden=hasEvent||!!outcome||finished;
    if(b?.resolved&&!b.attempted){
      byId('scQuiet').querySelector('h3').textContent='Đã sẵn sàng đột phá';
      byId('scQuiet').querySelectorAll('p')[0].textContent='Ngươi có thể thử đột phá ngay hoặc xuất quan để chuẩn bị thêm.';
      byId('scQuiet').querySelectorAll('p')[1].textContent='Không còn tháng bế quan nào trôi trước khi ngươi lựa chọn.';
    }else{
      byId('scQuiet').querySelector('h3').textContent='Diễn biến bế quan';
      byId('scQuiet').querySelectorAll('p')[0].textContent=S.seclusion.stopReason?'Phiên bế quan đã dừng: '+S.seclusion.stopReason:
        paused||S.seclusion.paused?'Bế quan đang tạm dừng; thời gian không tiếp tục trôi.':'Linh khí đang vận chuyển ổn định...';
      const history=S.seclusion.session?.eventHistory||[];
      byId('scEventPlaceholder').hidden=!!history.length;
      const list=byId('scEventHistory');list.replaceChildren();
      for(const event of history){const item=document.createElement('li');item.textContent=ageText(event.month)+' · '+event.title+' · '+event.choice+' · '+event.outcome;list.append(item)}
    }
    byId('scAttempt').hidden=finished||hasEvent||!b?.resolved||b.attempted;
    byId('scAttempt').disabled=b?.kind==='realm'&&!canBreak();
    byId('scAttemptDetails').hidden=byId('scAttempt').hidden||b?.kind==='minor';
    byId('scReadyGradeWrap').hidden=byId('scAttemptDetails').hidden||!renderGrades('scReadyGrade');
    if(!byId('scAttemptDetails').hidden)byId('scAttemptDetails').textContent=breakthroughDetails(Seclusion.breakthroughBonus(S));
    byId('scAttempt').textContent=b?.kind==='minor'?'Vượt bình cảnh':!canBreak()?
      'Chưa thể đột phá · '+(bdHave()<1?'thiếu '+BDAN[S.realm]:'thiếu điều kiện'):
      'Thử đột phá · '+Math.round(effectiveBreakthroughChance(Seclusion.breakthroughBonus(S))*100)+'%';
    byId('scSummary').hidden=!finished;
    if(finished)renderSummary();
    if(finished&&!wasFinished&&matchMedia('(max-width:700px)').matches)
      requestAnimationFrame(()=>byId('scSummary').scrollIntoView({block:'start',behavior:'smooth'}));
    byId('scOutcome').hidden=!outcome;byId('scOutcome').textContent=outcome;
    const session=S.seclusion.session;
    renderMilestoneArt('scOutcomeArt',session?.startRealm,S.realm,!finished&&session?.breakthroughOutcome?.success);
    if(hasEvent){
      byId('scEventHeading').textContent=byId('evHeading').textContent;
      byId('scEventTitle').textContent=byId('evT').textContent;
      byId('scEventDescription').textContent=byId('evDesc').textContent;
      byId('scEventArt').src=byId('evim').src||'img/dao-co/cave.webp';
      eventChoices();
    }
    for(const button of panel.querySelectorAll('[data-sc-speed]'))button.setAttribute('aria-pressed',String(Number(button.dataset.scSpeed)===rate));
    const resume=byId('scContinue');
    resume.disabled=finished||hasEvent||!!b?.resolved||!!S.seclusion.stopReason;
    resume.textContent=finished?'Đã xuất quan':hasEvent?'Chọn cách xử trí':b?.resolved?(b.attempted?'Đã kết thúc':'Chờ đột phá'):awaitContinue||paused||S.seclusion.paused?'Tiếp tục bế quan':'Tạm dừng bế quan';
    byId('scExit').disabled=!finished&&hasEvent;
    byId('scExit').textContent=finished?'Về Tu hành':'Xuất quan';
    byId('scClose').hidden=!finished;
    if(finished)byId('scClose').textContent='Về Tu hành';
    const fraction=Seclusion.remainingLifeMonths(S)/(S.life*12);
    const timePaused=finished||hasEvent||!!b?.resolved||!!S.seclusion.stopReason||awaitContinue||paused||S.seclusion.paused;
    byId('scRisk').textContent=finished?'Phiên bế quan đã kết thúc; thời gian không tiếp tục trôi.':fraction<=.05?'Cảnh báo khẩn: thọ nguyên sắp cạn.':fraction<=.10?'Thọ nguyên chỉ còn dưới 10%.':
      fraction<=.25?'Thọ nguyên còn dưới 25%.':ProgressiveCultivation.daoHeart(S)?
        S.seclusion.instability>=70?'Tâm cảnh dao động mạnh. Cân nhắc xuất quan để tránh tẩu hỏa nhập ma.':
          'Tâm cảnh có thể bất ổn khi bế quan kéo dài.':timePaused?'Thọ nguyên tạm ngừng trôi.':'Thọ nguyên vẫn trôi trong lúc bế quan.';
    if(!finished&&!b&&ProgressiveCultivation.minorBottleneck(S))byId('scRisk').textContent='Đã tới bình cảnh tiểu cảnh giới. Xuất quan, rồi chọn Bế quan đột phá để vượt qua.';
    else if(!finished&&!b&&ProgressiveCultivation.realmBottleneck(S))byId('scRisk').textContent=timePaused?'Tu vi đã viên mãn. Thọ nguyên đang tạm ngừng trôi.':needsInsight(S)?'Tu vi đã viên mãn. Đang tham ngộ; thọ nguyên vẫn trôi.':'Tu vi đã viên mãn. Có thể xuất quan để chuẩn bị đột phá.';
    else if(!finished&&!b&&S.qi>=ProgressiveCultivation.target(S))byId('scRisk').textContent='Tu vi đã viên mãn. Cần chuẩn bị đột phá để tiến xa hơn.';
    byId('scRisk').dataset.warning=fraction<=.10||S.seclusion.instability>=70?'high':'normal';
  }
  byId('scClose').onclick=()=>close();
  byId('scJournalToggle').onclick=()=>setJournalExpanded(byId('scJournal').hidden);
  byId('scReenter').onclick=()=>{close(true);prepare()};
  byId('scFoundation').onclick=()=>{close(true);byId('daoCoPanel').scrollIntoView({block:'start'});byId('daoCoPanel').focus()};
  byId('scBreakthrough').onclick=()=>{
    close(true);
    if(ProgressiveCultivation.minorBottleneck(S)){prepare();return}
    byId('trialPanel').scrollIntoView({block:'start'});byId('trialPanel').focus();
  };
  byId('scStart').onclick=()=>{
    if(byId('scStart').disabled)return;
    const options=configuration();
    if(!ProgressiveCultivation.bottleneck(S)&&byId('scDuration').value==='custom'){
      try{localStorage.setItem('tham-uyen-seclusion-custom-months',String(options.limitMonths))}catch{}
    }
    preparing=false;
    toggleSeclusion(options);
    if(!S.seclusion?.active){preparing=true;render()}
  };
  for(const id of ['scGrade','scReadyGrade'])byId(id).onchange=()=>{
    S.breakthroughGrade=byId(id).value;globalThis.render();save();
  };
  for(const button of panel.querySelectorAll('[data-sc-mode]'))button.onclick=()=>{selectedMode=button.dataset.scMode;render()};
  for(const id of ['scDuration','scCustomMonths','scPill','scRefine','scDeathAgree','scStopFull','scStopLife','scStopPills','scStopToxicity','scStopInjury'])
    byId(id).addEventListener('input',render);
  byId('scDuration').addEventListener('change',()=>{
    if(!ProgressiveCultivation.bottleneck(S)){
      try{localStorage.setItem('tham-uyen-seclusion-duration',byId('scDuration').value)}catch{}
    }
    byId('scStopFull').checked=['full','condition'].includes(byId('scDuration').value);render();
  });
  byId('scOpen').onclick=open;
  byId('scExit').onclick=()=>{if(finished)close(true);else if(!pending())toggleSeclusion()};
  function completeAttempt(){
    if(!S.seclusion?.breakthrough?.resolved||pending())return;
    const previousRealm=S.realm;
    if(resolveSeclusionBreakthrough()){
      outcome=S.realm>previousRealm?'Đột phá thành công! Cảnh giới mới: '+REALMS[S.realm]+'. Thọ nguyên tối đa: '+fmtNum(S.life)+' năm. Phẩm Đạo Cơ: '+((S.milestones||[]).at(-1)?.quality||'Không đổi')+'.':
        S.dead?'Đột phá thất bại. Kiếp tu hành đã kết thúc.':S.seclusion?.breakthrough?.kind==='minor'?S.log[0]?.t||'Đã vượt bình cảnh.':
          S.seclusion?.session?.breakthroughOutcome&&!S.seclusion.session.breakthroughOutcome.success?
          'Đột phá thất bại: mất '+fmtNum(S.seclusion.session.breakthroughOutcome.qiLost)+' tu vi, '+
          S.seclusion.session.breakthroughOutcome.yearsLost+' năm thọ nguyên; thương '+
          ['không','nhẹ','nặng'][S.hurt||0]+'; thất bại '+S.fails+'/3.':S.log[0]?.t||'Đột phá thất bại.';
      render();globalThis.render();save();
      if(S.dead)setTimeout(()=>deathCard(),0);
    }
  }
  byId('scAttempt').onclick=()=>{
    if(S.realm===1&&S.seclusion?.breakthrough?.kind==='realm'){
      DaoNghiepUI.beginTribulation();return;
    }
    completeAttempt();
  };
  byId('scContinue').onclick=()=>{
    if(pending()||S.seclusion?.breakthrough?.resolved||S.seclusion?.stopReason)return;
    if(awaitContinue){awaitContinue=false;outcome='';paused=false;S.seclusion.paused=false}
    else{paused=!(paused||S.seclusion.paused);S.seclusion.paused=paused}
    S.seclusion.stopReason=null;
    stopAuto();render();save();startAuto();
  };
  for(const button of panel.querySelectorAll('[data-sc-speed]'))button.onclick=()=>{
    rate=Number(button.dataset.scSpeed);
    S.seclusion.speed=rate;
    stopAuto();render();save();startAuto();
  };
  return {open,prepare,close,finish,render,isOpen,shouldPause,speed,completeAttempt};
})();
