// Secondary management window for the existing game; all mutations go through the shared state and save path.
const DaoNghiepUI=(()=>{
  const dialog=$('daoNghiepDialog'),body=$('daoNghiepBody'),tabs=$('daoNghiepTabs');
  const trial=$('daoTribulation'),trialChoices=$('daoTribulationChoices');
  const art=id=>IMG['dn-'+id]||'img/v280/'+id+'.jpg';
  const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  let tab='paths';
  function open(name=tab){
    if(!S||S.dead||S.rolling||S.seclusion?.active||pendingEncounter()||fxBusy||activeBatch||!freshSession())return false;
    tab=['techniques','paths','artifacts','core'].includes(name)?name:tab;
    feedback('');dialog.hidden=false;render();return true;
  }
  function close(){dialog.hidden=true;startAuto()}
  function img(id,label,item=false){
    if(id.startsWith('path-'))return `<div class="dn-path-art" role="img" aria-label="${esc(label)}"><img src="${art(id)}" alt="" width="600" height="400" loading="eager" decoding="async"><span class="dn-path-status" aria-hidden="true">Đang tải ảnh ${esc(label)}…</span></div>`;
    return `<img ${item?'class="dn-item-art"':''} src="${art(id)}" alt="${esc(label)}" width="320" height="220" loading="lazy">`;
  }
  function pathImageState(event,loaded){
    const image=event.target;
    if(!image.matches?.('.dn-path-art img'))return;
    const frame=image.parentElement,status=frame.querySelector('.dn-path-status');
    frame.dataset.state=loaded?'ready':'error';
    image.hidden=!loaded;status.hidden=loaded;
    if(!loaded)status.textContent='Ảnh '+frame.getAttribute('aria-label')+' chưa tải được';
  }
  body.addEventListener('load',event=>pathImageState(event,true),true);
  body.addEventListener('error',event=>pathImageState(event,false),true);
  function pathsPage(){
    const d=DaoNghiep.data(S);
    const reason=d.path&&S.stone<3?' Thiếu 3 linh thạch để đổi đạo.':'';
    const lifeReason=d.path&&Seclusion.remainingLifeMonths(S)<=12?' Thọ nguyên còn không đủ một năm để đổi đạo.':'';
    return `<h3>Đạo Đồ</h3><p class="dn-muted">${S.realm<1?'Cần đạt Trúc Cơ để chọn đạo đồ. ':''}Chọn lần đầu miễn phí; đổi đạo tốn 3 linh thạch và một năm.${reason}${lifeReason}</p><div class="dn-grid">${Object.entries(DaoNghiep.paths).map(([id,p])=>`<article class="dn-card" aria-selected="${d.path===id}">${img(p.art,p.name)}<h4>${p.name}</h4><p>${p.text}</p><small>Hợp ${DaoNghiep.techniques[p.technique].name} · ${DaoNghiep.recipes[p.artifact].name}</small><button type="button" data-dn-action="path" data-id="${id}" ${d.path===id||S.realm<1||d.path&&(S.stone<3||Seclusion.remainingLifeMonths(S)<=12)?'disabled':''}>${d.path===id?'✓ Đạo đang tu':d.path?'Đổi đạo · 3 linh thạch':'Chọn đạo đồ'}</button></article>`).join('')}</div>`;
  }
  function techniquesPage(){const d=DaoNghiep.data(S);return `<h3>Công Pháp</h3><p class="dn-muted">Truyền thừa tìm được khi ngoại du. Chỉ công pháp chủ tu đang trang bị phát huy hiệu lực.</p><div class="dn-grid">${Object.entries(DaoNghiep.techniques).map(([id,t])=>{const found=d.discovered.includes(id),learned=d.learned.includes(id),mastery=Math.floor(d.mastery[id]||0),compat=Math.round(DaoNghiep.compatibility(S,id)*100);return `<article class="dn-card" aria-selected="${d.active===id}">${img(t.art,t.name,true)}<h4>${t.name}</h4><small>${['','Sơ','Huyền','Địa'][t.grade]} phẩm · ${DaoNghiep.paths[t.path].name} · Linh căn ${t.root}</small><p>${t.text}</p><p>Khế hợp ${compat}% · Lĩnh ngộ ${mastery}%</p><progress class="dn-progress" max="100" value="${mastery}" aria-label="Lĩnh ngộ ${esc(t.name)}"></progress><div>${!found?'<span class="dn-muted">Chưa tìm được truyền thừa</span>':!learned?`<button type="button" data-dn-action="learn" data-id="${id}" ${S.stone<2?'disabled':''}>Học · 2 linh thạch</button>${S.stone<2?'<small class="dn-muted">Thiếu 2 linh thạch để học.</small>':''}`:`<button type="button" data-dn-action="equip" data-id="${id}" ${d.active===id?'disabled':''}>${d.active===id?'Đang trang bị':'Trang bị'}</button>`}</div></article>`}).join('')}</div>`}
  function artifactsPage(){const d=DaoNghiep.data(S);return `<h3>Pháp Bảo Bản Mệnh</h3><p>Luyện khí dùng linh thạch và linh thảo trong túi hiện có. Nhận chủ sau khi đạt Kết Đan.</p><p class="dn-muted">Linh thạch ${fmtNum(S.stone)} · Linh thảo ${fmtNum(S.herb)} · Pháp bảo đã luyện ${d.artifacts.length}</p><div class="dn-grid">${Object.entries(DaoNghiep.recipes).map(([id,r])=>{const c=DaoNghiep.cost(S,id);return `<article class="dn-card">${img(r.art,r.name,true)}<h4>${r.name}</h4><small>Hợp ${DaoNghiep.paths[r.path].name}</small><p>Cần ${c.stone} linh thạch · ${c.herb} linh thảo · 3 tháng · thành công ${Math.round(DaoNghiep.refineChance(S,id)*100)}%</p><button type="button" data-dn-action="refine" data-id="${id}" ${S.realm<1||S.stone<c.stone||S.herb<c.herb||d.artifacts.length>=32?'disabled':''}>Luyện khí</button><small class="dn-muted">${S.realm<1?'Cần đạt Trúc Cơ để luyện khí.':S.stone<c.stone||S.herb<c.herb?'Thiếu linh thạch hoặc linh thảo.':d.artifacts.length>=32?'Đã đạt giới hạn pháp bảo.':''}</small></article>`}).join('')}</div><h3>Pháp bảo sở hữu</h3>${d.artifacts.length?`<div class="dn-grid">${d.artifacts.map(a=>{const r=DaoNghiep.recipes[a.recipe],variant=a.integrity<50?'-damaged':a.stage>1?'-evolved':'';return `<article class="dn-card" aria-selected="${d.bound===a.id}">${img(r.art+variant,r.name,true)}<h4>${r.name}</h4><small>${['','Hạ','Trung','Thượng'][a.quality]} phẩm · Bậc ${a.stage} · Toàn vẹn ${a.integrity}%</small><p>Ôn dưỡng ${Math.floor(a.growth)}% · ${d.path===r.path?'Hợp đạo':'Lệch đạo'}</p><progress class="dn-progress" max="100" value="${a.growth}" aria-label="Ôn dưỡng ${esc(r.name)}"></progress><div>${d.bound===a.id?'<small>Pháp bảo bản mệnh đang dùng</small>':`<button type="button" data-dn-action="bind" data-id="${esc(a.id)}" ${d.bound||S.realm<2||S.stone<2?'disabled':''}>Nhận chủ · 2 linh thạch</button>`}${a.integrity<100?`<button type="button" data-dn-action="repair" data-id="${esc(a.id)}" ${S.stone<1?'disabled':''}>Tu phục · 1 linh thạch</button>`:''}</div></article>`}).join('')}</div>`:'<p class="dn-muted">Chưa có pháp bảo.</p>'}<p class="dn-status">Pháp bảo bản mệnh hiện tại tăng hiệu lực theo phẩm, bậc, độ toàn vẹn và độ hợp đạo. Hiệu lực: ${Math.round(DaoNghiep.power(S)*100)}%.</p>`}
  function corePage(){const pred=DaoCo.predict(S),prep=S.daoCo?.preparation,grade=S.daoCo?.quality?.kimDan;const gradeName=grade?'Kim Đan '+['','I','II','III','IV','V','VI','VII','VIII','IX'][grade]+' Phẩm':'Chưa có';return `<h3>Kết Đan & Đan Kiếp</h3><div class="dn-card">${img('core-preparation','Chuẩn bị Kết Đan',true)}<p>Đạo Cơ: Tinh thuần ${Math.floor(prep?.purity||0)} · Mức nén ${Math.floor(prep?.compression||0)} · Kinh mạch ${Math.floor(prep?.meridians||0)} · Bất ổn ${Math.floor(prep?.instability||0)}</p><p>${S.realm>=2?'Kim Đan đã hình thành: <strong>'+gradeName+'</strong>.':S.realm===1?'Phẩm Kim Đan dự kiến nếu thành công: <strong>'+esc(pred?.name||'Chưa thể dự đoán')+'</strong>. Phẩm I–IX khác với tầng cảnh giới.':'Cần đạt Trúc Cơ để chuẩn bị Kết Đan.'}</p><p>${S.realm>=2?'Đan Kiếp đã hoàn thành.':S.realm===1?'Ba pha Đan Kiếp xuất hiện khi chuẩn bị đột phá xong.':'Tiếp tục tu luyện và đột phá để mở Đan Kiếp.'}</p></div>`}
  function goalBar(){const d=DaoNghiep.data(S),options=[['normal','Tu luyện'],['insight','Lĩnh ngộ'],['nurture','Ôn dưỡng'],['prepare','Chuẩn bị Kết Đan']];return `<div class="dn-status"><strong>Mục tiêu Bế Quan:</strong><div class="dn-goals">${options.map(([id,label])=>`<button type="button" data-dn-action="goal" data-id="${id}" aria-pressed="${d.goal===id}" ${!DaoNghiep.goalAllowed(S,id)?'disabled':''}>${label}</button>`).join('')}</div><p class="dn-muted">${!DaoNghiep.goalAllowed(S,'insight')?'Lĩnh ngộ: cần học một công pháp chủ tu. ':''}${!DaoNghiep.goalAllowed(S,'nurture')?'Ôn dưỡng: cần nhận chủ pháp bảo. ':''}${!DaoNghiep.goalAllowed(S,'prepare')?(S.realm<1?'Chuẩn bị Kết Đan: cần đạt Trúc Cơ. ':S.realm>=2?'Đã hoàn thành Kết Đan. ':''):''}Mục tiêu hợp lệ được giữ giữa các phiên Bế Quan và thực hiện theo từng tháng.</p><button type="button" data-dn-action="seclude">Vào Bế Quan</button></div>`}
  let message='';
  function feedback(text){message=text;const node=$('daoNghiepMessage');node.textContent=text;node.hidden=!text}
  function render(){if(dialog.hidden||!S)return;const previousScroll=body.scrollTop;for(const button of tabs.querySelectorAll('[data-dn-tab]'))button.setAttribute('aria-current',button.dataset.dnTab===tab?'page':'false');
    body.innerHTML=({paths:pathsPage,techniques:techniquesPage,artifacts:artifactsPage,core:corePage}[tab])()+goalBar();
    feedback(message);
    body.scrollTop=Math.min(previousScroll,Math.max(0,body.scrollHeight-body.clientHeight));
  }
  function changed(text){if(text){say(text,'g','cultivation');feedback(text)}globalThis.render();save();render()}
  tabs.onclick=e=>{const b=e.target.closest('[data-dn-tab]');if(!b)return;tab=b.dataset.dnTab;feedback('');render();body.scrollTop=0;b.scrollIntoView({block:'nearest',inline:'nearest'})};
  body.onclick=e=>{const b=e.target.closest('[data-dn-action]');if(!b||b.disabled||!freshSession())return;const action=b.dataset.dnAction,id=b.dataset.id;
    if(action==='seclude'){close();SeclusionUI.prepare();return}
    if(DaoNghiep.blocked(S)){feedback('Hãy giải quyết trạng thái đang chờ trước khi thao tác.');return}
    if(action==='path'){
      const current=DaoNghiep.data(S).path;
      const execute=()=>{if(DaoNghiep.choosePath(S,id))changed('Đã chọn '+DaoNghiep.paths[id].name+'.');else feedback('Không đủ linh thạch hoặc thọ nguyên để đổi đạo.')};
      if(current)askConfirm('Đổi sang '+DaoNghiep.paths[id].name+' tốn 3 linh thạch và 1 năm thọ nguyên. Tiếp tục?',execute,'Đổi đạo','Hủy');
      else execute();
    }
    else if(action==='learn'&&DaoNghiep.learn(S,id))changed('Đã học '+DaoNghiep.techniques[id].name+'.');
    else if(action==='equip'&&DaoNghiep.equip(S,id))changed('Đã trang bị '+DaoNghiep.techniques[id].name+'.');
    else if(action==='goal'&&DaoNghiep.setGoal(S,id))changed('Mục tiêu Bế Quan: '+b.textContent+'.');
    else if(action==='refine'){
      const cost=DaoNghiep.cost(S,id),chance=Math.round(DaoNghiep.refineChance(S,id)*100);
      askConfirm('Luyện '+DaoNghiep.recipes[id].name+' tốn '+cost.stone+' linh thạch, '+cost.herb+' linh thảo và 3 tháng. Xác suất thành công '+chance+'%. Thất bại vẫn tiêu hao nguyên liệu và thời gian.',()=>{
        const result=DaoNghiep.refine(S,id);
        if(!result){feedback('Không đủ điều kiện hoặc tài nguyên để luyện khí.');return}
        advance(3,true,'alchemy');changed(result.success?'Đã luyện thành '+DaoNghiep.recipes[id].name+' sau ba tháng.':'Luyện khí thất bại sau ba tháng; nguyên liệu đã tiêu hao.');
      },'Luyện khí','Hủy');
    }
    else if(action==='bind'&&DaoNghiep.bind(S,id))changed('Đã nhận chủ '+DaoNghiep.recipes[DaoNghiep.artifact(S).recipe].name+'.');
    else if(action==='repair'&&DaoNghiep.repair(S,id))changed('Pháp bảo đã được tu phục.');
  };
  const phases=[
    {title:'Ngưng tụ Kim Đan',art:'core-condensation',text:'Linh lực hội tụ vào Đan Điền. Giữ căn cơ hay dùng tài nguyên để ổn định?'},
    {title:'Tâm ma thử đạo',art:'core-inner-demon',text:'Tâm niệm dao động. Chọn cách giữ đạo tâm trước khi lôi kiếp tới.'},
    {title:'Lôi kiếp',art:'core-lightning',text:'Thiên lôi giáng xuống. Dùng sở trường hoặc vật tư còn lại để ứng kiếp.'}
  ];
  const choices=DaoNghiep.tribulationChoices;
  function renderTrial(){const t=DaoNghiep.data(S).tribulation;if(!t)return;const phase=phases[t.phase];if(!phase)return;
    $('daoTribulationTitle').textContent=phase.title;
    const chance=Math.round(effectiveBreakthroughChance(t.bonus+Seclusion.breakthroughBonus(S))*100);
    $('daoTribulationText').textContent=phase.text+' Xác suất đột phá hiện tại: '+chance+'%.';
    $('daoTribulationArt').src=art(phase.art);trialChoices.replaceChildren();
    for(const choice of choices[t.phase]){const button=document.createElement('button');button.type='button';
      const label=document.createElement('strong');label.textContent=choice.label;button.append(label);
      const missing=[];
      if(choice.requires&&!choice.requires(S))missing.push('Cần chọn Kiếm Tu');
      for(const [key,amount] of Object.entries(choice.cost||{}))if(S[key]<amount)
        missing.push('Thiếu '+(key==='stone'?'linh thạch':key==='herb'?'linh thảo':key==='heal'?'Hồi Thương Đan':key));
      button.disabled=missing.length>0;
      if(missing.length){const reason=document.createElement('small');reason.textContent=missing.join(' · ');button.append(reason)}
      const detail=document.createElement('small');detail.className='dn-choice-effect';
      detail.textContent='Hỗ trợ đột phá +'+fmtDecimal(choice.bonus(S)*100)+' điểm %'+(choice.effect?' · Bất ổn Đạo Cơ +8':'');
      button.append(detail);
      button.onclick=()=>choose(choice.id);trialChoices.append(button)}
  }
  function beginTribulation(){if(!freshSession()||S.realm!==1||!S.seclusion?.active||!S.seclusion.breakthrough?.resolved||S.seclusion.breakthrough.attempted||pendingEncounter()||!canBreak())return false;
    const d=DaoNghiep.data(S);if(!d.tribulation)d.tribulation={phase:0,bonus:0,choices:[]};
    dialog.hidden=true;trial.hidden=false;renderTrial();save();return true;
  }
  function choose(id){if(!freshSession())return;const t=DaoNghiep.data(S).tribulation;if(!t||t.phase>2)return;const choice=choices[t.phase].find(x=>x.id===id);if(!choice||choice.requires&&!choice.requires(S)||Object.entries(choice.cost||{}).some(([key,amount])=>S[key]<amount))return;
    if(choice.cost?.herb){const plan=LinhDuoc.planIngredients(S,choice.cost.herb);if(!plan||!LinhDuoc.consumePlan(S,plan))return}
    for(const [key,amount] of Object.entries(choice.cost||{}))if(key==='heal')DanDao.takeDose(S,'heal');else if(key!=='herb')S[key]-=amount;
    choice.effect?.(S);t.bonus=Math.min(.12,t.bonus+choice.bonus(S));t.choices.push(id);t.phase++;
    say('Đan Kiếp · '+phases[t.phase-1].title+': '+choice.label+'.','y','tribulation');
    if(t.phase<3){globalThis.render();save();renderTrial();return}
    trial.hidden=true;save();const before=S.realm;SeclusionUI.completeAttempt();
    const success=S.realm>before;
    $('daoTribulationArt').src=art(success?'core-success':'core-failure');
    $('daoTribulationTitle').textContent=success?'Kết Đan thành công':'Đan Kiếp chưa thành';
    const consequence=S.seclusion?.session?.breakthroughOutcome;
    $('daoTribulationText').textContent=success?'Kim Đan đã ngưng tụ: '+(S.daoCo?.quality?.kimDan?'Kim Đan '+['','I','II','III','IV','V','VI','VII','VIII','IX'][S.daoCo.quality.kimDan]+' Phẩm.':'Phẩm chất được ghi vào Đạo Cơ và nhật ký.'):
      'Đột phá thất bại: mất '+(consequence?.yearsLost||0)+' năm thọ nguyên, '+fmtNum(Math.round(consequence?.qiLost||0))+' tu vi và 1 đan đột phá. Căn cơ bị tổn hại; hãy hồi phục, luyện đan và chuẩn bị trước khi thử lại.';
    trialChoices.replaceChildren();const done=document.createElement('button');done.type='button';done.textContent='Tiếp tục tu hành';done.onclick=()=>{trial.hidden=true;SeclusionUI.render();globalThis.render();save()};
    trialChoices.append(done);trial.hidden=false;
  }
  function resume(){if(S?.daoNghiep?.tribulation&&S.seclusion?.active){
    if(S.daoNghiep.tribulation.phase===3){SeclusionUI.completeAttempt();return}
    trial.hidden=false;renderTrial()}}
  $('shortcutDaoNghiep').onclick=()=>open();$('closeDaoNghiep').onclick=close;
  return {open,close,render,beginTribulation,resume,clearFeedback:()=>feedback('')};
})();
