// ===== VÒNG LẶP GAME: tu luyện, đột phá, luyện đan, lưu, hiển thị, nút bấm =====
const KEY=SaveManager.key;
const APP_VERSION="v2.8.0";
let S,auto=null;
const $=id=>document.getElementById(id);
const rnd=n=>Math.floor(Math.random()*n);
// Nạp tiến trình đã lưu: kiểm tra dữ liệu hợp lệ rồi trộn vào nhân vật mới để thiếu trường nào cũng tự có giá trị mặc định.
function sane(o){
  if(!o||typeof o.root!=='string'||!Number.isFinite(o.m)||o.m<0||
    !Number.isFinite(o.qi)||o.qi<0||!Number.isFinite(o.life)||o.life<=0||
    !Number.isInteger(o.realm)||o.realm<0||o.realm>TOP||!Array.isArray(o.log))return false;
  if(!o.log.every(entry=>entry&&typeof entry.t==='string'&&
    (entry.c==null||typeof entry.c==='string')))return false;
  const numbers=['stone','herb','pill','heal','alch','boost','legacy','gen','mult','hurt','hqs','demon','explorationYears','fails','hm','restM','rolls','ascensions','totalFailures','previousMonths'];
  if(!numbers.every(k=>!(k in o)||(Number.isFinite(o[k])&&o[k]>=0)))return false;
  if(o.hurt!=null&&(!Number.isInteger(o.hurt)||o.hurt>2))return false;
  if(o.bdp!=null&&(typeof o.bdp!=='object'||Array.isArray(o.bdp)||
    !Object.values(o.bdp).every(n=>Number.isInteger(n)&&n>=0)))return false;
  if(o.saveSchemaVersion!==undefined&&![1,2].includes(o.saveSchemaVersion))return false;
  if(o.name!==undefined&&(typeof o.name!=='string'||o.name.length>20||/[\u0000-\u001f\u007f]/.test(o.name)))return false;
  return ['name','tname','dmsg'].every(k=>!(k in o)||typeof o[k]==='string')&&
    ['rolling','rolled','paused','dead','tl'].every(k=>!(k in o)||typeof o[k]==='boolean');
}
function importable(o){
  if(!sane(o)||typeof o.name!=='string'||!o.name.trim())return false;
  const state={...newLife(o.legacy||0,o.gen||1),...structuredClone(o)};
  if(!Object.hasOwn(o,'daoNghiep'))delete state.daoNghiep;
  LinhDuoc.restore(state);
  DanDao.restore(state);
  DaoCo.restore(state);
  Seclusion.restore(state);
  DaoNghiep.restore(state,{strict:true});
  if(typeof EventEngine!=='undefined')EventEngine.restoreState(state);
  SaveManager.restoreWorld(state);
  return true;
}
let unreadableSlot=false;
function load(){
  unreadableSlot=false;
  try{
    const o=SaveManager.read(sane);if(!o)return null;
    const s={...newLife(o.legacy||0,o.gen||1),...o};
    if(!Object.hasOwn(o,'daoNghiep'))delete s.daoNghiep;
    if(Object.hasOwn(o,'passiveCooldowns')){
      s.passiveCooldowns=o.passiveCooldowns&&typeof o.passiveCooldowns==='object'&&!Array.isArray(o.passiveCooldowns)
        ?Object.fromEntries(Object.entries(o.passiveCooldowns).filter(([id,month])=>
          /^[0-6]$/.test(id)&&Number.isFinite(month)&&month>=0&&month<=s.m))
        :{};
    }
    if(s.gender!=="male"&&s.gender!=="female")s.gender=null;
    const oldIntro=s.name+" là thiếu niên 16 tuổi, sinh ra với ";
    s.log=s.log.map(entry=>entry.t.startsWith(oldIntro)
      ?{...entry,t:"Năm 16 tuổi, "+s.name+" đã mang "+entry.t.slice(oldIntro.length)}
      :entry);
    const introPrefix="Năm 16 tuổi, "+s.name+" ";
    let introSeen=false;
    s.log=s.log.filter(entry=>{
      entry.kind=journalKind(entry.kind,entry.c,entry.t);
      if(!entry.t.startsWith(introPrefix))return true;
      if(introSeen)return false;
      introSeen=true;
      return true;
    });
    // A journal date later than the character's current age cannot belong to this life.
    // Keep these entries in the save for investigation rather than showing them as current-life events.
    const archived=Array.isArray(o.historicalLog)?o.historicalLog.filter(entry=>
      entry&&typeof entry.t==='string'&&Number.isFinite(entry.m)&&entry.m>=0):[];
    s.historicalLog=[...archived,...s.log.filter(entry=>Number.isFinite(entry.m)&&entry.m>s.m)];
    s.log=s.log.filter(entry=>!Number.isFinite(entry.m)||entry.m<=s.m);
    // Lưu game cũ có thể không có trường rolling (newLife mặc định true) -> coi là đã qua màn hình roll.
    if(!('rolling'in o))s.rolling=false;
    if(!s.bdp||typeof s.bdp!=='object')s.bdp={};
    const batch=s.batchPending;
    if(!batch||!['explore','qi','heal','bd'].includes(batch.kind)||!Number.isInteger(batch.total)||
      !Number.isInteger(batch.done)||batch.total<1||batch.total>10||batch.done<0||batch.done>=batch.total)delete s.batchPending;
    s.completedLives=Array.isArray(s.completedLives)?s.completedLives.filter(life=>
      life&&Number.isInteger(life.gen)&&life.gen>0&&life.gen<s.gen&&Number.isInteger(life.realm)&&
      life.realm>=0&&life.realm<=TOP&&Number.isFinite(life.age)&&life.age>=0&&typeof life.ending==='string').slice(-30):[];
    // Old saves have no reliable history beyond the bounded journal. Leave it empty.
    s.milestones=Array.isArray(o.milestones)?o.milestones.filter(item=>
      item&&item.gen===s.gen&&Number.isInteger(item.realm)&&item.realm>0&&item.realm<=TOP&&
      Number.isFinite(item.age)&&item.age>=16&&typeof item.name==='string'&&
      (item.quality==null||typeof item.quality==='string')):[];
    s.ascensionReviewed=s.realm===TOP&&s.ascensionReviewed===true;
    s.fails=Math.min(3,Math.floor(s.fails||0));
    s.demon=Math.min(s.fails,Math.floor(s.demon??s.fails));
    s.restM=s.demon?Math.min(119.99,s.restM||0):0;
    s.explorationYears=Math.min(15,Math.floor(s.explorationYears||0));
    LinhDuoc.restore(s);
    DanDao.restore(s);
    DaoCo.restore(s);
    normalizePillGrades(s);
    if(s.realm<TOP)s.qi=Math.min(s.qi,24*Math.pow(3,s.realm)*NEEDT[s.realm]);
    if(s.ev!=null&&!(Number.isInteger(s.ev)&&s.ev>=0&&s.ev<EV.length))s.ev=null;
    if(typeof EventEngine!=='undefined')EventEngine.restoreState(s);
    Seclusion.restore(s);
    DaoNghiep.restore(s);
    SaveManager.restoreWorld(s);
    return s;
  }catch(e){unreadableSlot=true;return null}
}
// While previewing a new character, the existing journey owns the save slot.
let previewingNewLife=false;
// A new character's portrait is a draft while an existing journey owns the save slot.
const GENDER_DRAFT_KEY=KEY+'_gender_draft_v1';
function genderDraftBase(){
  const raw=localStorage.getItem(KEY);
  if(raw===null)return 'empty';
  let hash=2166136261;
  for(let i=0;i<raw.length;i++)hash=Math.imul(hash^raw.charCodeAt(i),16777619);
  return raw.length.toString(36)+':'+(hash>>>0).toString(36);
}
function readGenderDraft(){
  try{
    const draft=JSON.parse(localStorage.getItem(GENDER_DRAFT_KEY));
    return draft?.base===genderDraftBase()&&['male','female'].includes(draft.gender)?draft.gender:null;
  }catch(e){return null}
}
function rememberGenderDraft(gender){
  try{localStorage.setItem(GENDER_DRAFT_KEY,JSON.stringify({base:genderDraftBase(),gender}))}
  catch(e){}
}
function clearGenderDraft(){try{localStorage.removeItem(GENDER_DRAFT_KEY)}catch(e){}}
let saveConflict=false;
let conflictReason='stale';
let replacingUnreadableRaw=null;
const writerChannel=typeof BroadcastChannel==='function'?new BroadcastChannel(KEY+'-writer'):null;
function blockStaleSession(reason='stale'){
  if(!SaveManager.supportsWriterLock())reason='unsupported';
  conflictReason=reason;
  if(saveConflict)return;
  saveConflict=true;
  stopAuto();
  if(typeof activeBatch!=='undefined'&&activeBatch)closeBatch(activeBatch);
  const panel=$("saveConflict");
  $("saveConflictText").textContent=reason==='stale'
    ?'Một tab khác đã lưu tiến trình mới hơn. Tab này đã dừng để tránh ghi đè dữ liệu.'
    :reason==='unsupported'?'Trình duyệt này không hỗ trợ khóa phiên lưu an toàn. Hãy mở game bằng trình duyệt có Web Locks để bảo vệ tiến trình.'
    :'Một tab khác đang giữ quyền lưu. Tab này đã dừng để bảo vệ tiến trình.';
  $("reloadLatestSave").textContent=SaveManager.supportsWriterLock()?'Yêu cầu chuyển quyền':'Không thể lưu an toàn';
  $("reloadLatestSave").disabled=!SaveManager.supportsWriterLock();
  panel.hidden=false;
  document.querySelector("main").inert=true;
  if($( "reloadLatestSave").disabled){panel.tabIndex=-1;panel.focus()}
  else $("reloadLatestSave").focus();
  if(reason==='stale')SaveManager.relinquishWriter();
}
function clearSaveConflict(){
  saveConflict=false;
  $("saveConflict").hidden=true;
  if(typeof syncDialogs==='function')syncDialogs();
  else document.querySelector('main').inert=false;
}
function freshSession(){
  if(saveConflict)return false;
  if(!SaveManager.hasWriter()){
    blockStaleSession(SaveManager.supportsWriterLock()?'occupied':'unsupported');return false;
  }
  if(S&&!S.rolling&&!previewingNewLife&&!SaveManager.isCurrent()){
    blockStaleSession();return false;
  }
  return true;
}
$("reloadLatestSave").onclick=async()=>{
  if(!SaveManager.supportsWriterLock())return;
  $("saveConflictText").textContent='Đang chờ tab đang chơi nhường quyền lưu. Nếu tab đó đã đóng, quyền sẽ tự chuyển.';
  $("reloadLatestSave").disabled=true;
  writerChannel?.postMessage({type:'request-writer'});
  const acquired=await SaveManager.claimWriter(true);
  if(!acquired){$("reloadLatestSave").disabled=false;return}
  clearSaveConflict();
  showMenu();
  if(isResumableSave(load())){
    $("continueGame").click();
    try{if(sessionStorage.getItem('tutien_last_screen')==='world')WorldUI.open()}catch(e){}
  }
};
if(writerChannel)writerChannel.onmessage=event=>{
  if(event.data?.type!=='request-writer'||!SaveManager.hasWriter()||saveConflict)return;
  if(S&&!S.rolling&&!previewingNewLife&&!save())return;
  blockStaleSession('transferred');
  SaveManager.relinquishWriter();
};
addEventListener('storage',event=>{
  if(event.key===KEY&&S&&!S.rolling&&!previewingNewLife&&!SaveManager.isCurrent())blockStaleSession();
});
addEventListener('click',event=>{
  if(event.target===$("reloadLatestSave")||$("reloadLatestSave").contains(event.target))return;
  if(!freshSession()){
    event.preventDefault();event.stopImmediatePropagation();
  }
},true);
addEventListener('keydown',event=>{
  if(!saveConflict)return;
  if(event.key==='Tab'||event.key==='Enter'||event.key===' '||event.key==='Escape'){
    if(event.key==='Tab'||event.key==='Escape'||event.target!==$("reloadLatestSave"))event.preventDefault();
    event.stopImmediatePropagation();
    $("reloadLatestSave").focus();
  }
},true);
function save(){
  if(previewingNewLife||unreadableSlot)return false;
  if(S?.rolling&&!S.rolled&&S.gen===1&&!S.completedLives?.length)return true;
  if(replacingUnreadableRaw!==null){
    if(!SaveManager.hasWriter()){blockStaleSession('occupied');return false}
    try{
      const result=SaveManager.replaceUnreadable(S,()=>DanDao.settle(S),replacingUnreadableRaw);
      replacingUnreadableRaw=null;
      return result;
    }catch(e){if(e.code==='SAVE_CONFLICT')blockStaleSession();return false}
  }
  if(!freshSession())return false;
  try{return SaveManager.write(S,()=>DanDao.settle(S))}
  catch(e){if(e.code==='SAVE_CONFLICT')blockStaleSession();if(e.code==='SAVE_LOCKED')blockStaleSession('occupied');return false}
}
function say(t,c,source){
  if(source==='encounter'&&t==='Nghe tin một tông môn nhỏ bị diệt môn, ngươi càng thêm cẩn trọng.'){
    const reports=[t,'Các đạo hữu truyền tai nhau rằng Sơn Môn vừa đóng cửa kiểm tra trận pháp.',
      'Một đoàn tán tu vừa đưa tin về những con đường an toàn qua dãy Thanh Sơn.'];
    const previous=S.log.find(entry=>reports.includes(entry.t))?.t;
    t=reports[(reports.indexOf(previous)+1)%reports.length];
  }
  t=t.replace(/\bmeridians\b/g,'Kinh mạch');
  S.log.unshift({t:t,c:c||"",kind:journalKind(source,c,t),m:S.m});
  S.log=S.log.slice(0,120);
  $("journalAnnouncement").textContent=t;
}
function journalSince(previous){
  const index=S.log.indexOf(previous);
  return S.log.slice(0,index<0?S.log.length:index).reverse();
}
function advance(months, idle=false, activity){
  ProgressiveCultivation.cap(S);
  LinhDuoc.sync(S);
  const gardenLevels=(S.garden?.plots||[]).map((plot,i)=>plot?LinhDuoc.stage(S,i)?.level||0:0);
  if(activity)DanDao.settle(S);
  S.m+=months;
  if(activity==='quan'&&S.seclusion?.active)WorldEngine.advanceSeclusion(S,S.m-months);
  LinhDuoc.sync(S);
  for(let i=0;i<gardenLevels.length;i++){
    const stage=S.garden.plots[i]&&LinhDuoc.stage(S,i);
    if(stage&&stage.level>gardenLevels[i])
      say('Linh Điền: ô '+(i+1)+' đã đạt '+stage.label+' · '+fmtNum(stage.age)+' năm dược tính.','g','herb');
  }
  DanDao.settle(S,activity==='quan'&&S.seclusion?.active&&S.seclusion.mode==='refine'?'meditate':activity);
  if(typeof EventEngine!=='undefined')EventEngine.pruneStatuses(S);
  recoverWounds(months);
  S.evT=(S.evT===undefined?nextEv():S.evT)-months;
  if(!idle){
    S.pT=(S.pT===undefined?nextP():S.pT)-months;
    if(S.pT<=0&&Seclusion.remainingLifeMonths(S)>0&&activity!=='quan'){S.pT=nextP();passive()}
  }
  if(Seclusion.remainingLifeMonths(S)<=0)die();
}
function finishActivity(activity, exploreOpportunity=false){
  if(S.dead||S.ev!=null)return;
  const enabled=typeof EventEngine!=='undefined'&&EventEngine.isEnabled();
  if(enabled&&EventEngine.hasPending(S))return;
  if(!exploreOpportunity&&S.evT>0)return;
  if(!enabled){if(activity!=='quan')raiseEvent();return}
  const timed=S.evT<=0;
  if(timed&&!exploreOpportunity)S.evT=nextEv();
  const event=EventEngine.trigger(S,activity);
  if(event&&activity==='quan'&&S.seclusion?.session)S.seclusion.session.events++;
  // A successful exploration leaves an overdue timer for the next action, as before.
  if(timed&&exploreOpportunity&&!event)S.evT=nextEv();
}
function die(msg){if(S.dead)return;S.ev=null;
  closeSecondaryForDecision();
  for(const id of ['cf','eventResult','daoTribulation'])$(id).hidden=true;
  clearTransientCharacterUI();
  if(S.seclusion)S.seclusion.active=false;
  stopAuto();
  S.dead=true;
  const pts=S.realm*3+1;
  S.pts=pts;S.dmsg=msg||('Thọ nguyên cạn kiệt, ngươi tọa hóa.');
  say(S.dmsg+' Cảnh giới: '+REALMS[S.realm]+'. Nhận '+pts+' đạo duyên.','b','adverse');
  S.legacy+=pts;
  setTimeout(()=>deathCard(),0);
}
function reborn(){
  closeSecondaryForDecision();
  clearTransientCharacterUI();
  const L=S.legacy,G=S.gen+1;
  const previous=S;
  S=newLife(L,G);S.name=previous.name;S.gender=previous.gender;
  DaoNghiep.onRebirth(previous,S);
  Seclusion.restore(S);
  S.historicalLog=previous.historicalLog||[];
  SaveManager.restoreWorld(S);
  $("nameIn").value=S.name;
  S.previousMonths=(previous.previousMonths||0)+previous.m-192;
  S.totalFailures=previous.totalFailures||0;
  S.ascensions=previous.ascensions||0;
  S.completedLives=[...(previous.completedLives||[]),journeyEntry(previous)].slice(-30);
  say("Chuyển thế luân hồi, kiếp thứ "+G+".","y",'fortune');
  render();save();
}
function journeyEntry(state){
  return {gen:state.gen,realm:state.realm,age:Math.floor(state.m/12),ending:state.dmsg||"Kiếp tu hành đã khép lại."};
}
function renderJourney(){
  const lives=[...(S.completedLives||[]),journeyEntry(S)];
  $("journeyTotals").textContent="Tu hành "+fmtT((S.previousMonths||0)+S.m-192)+
    " · "+fmtNum(S.totalFailures||0)+" lần đột phá thất bại · "+fmtNum(S.ascensions||1)+" lần phi thăng · "+fmtNum(S.legacy)+" đạo duyên";
  $("journeyCoverage").hidden=lives.length>=S.gen;
  $("journeyCoverage").textContent="Bảng chỉ liệt kê các kiếp có bản ghi còn lưu. Tổng thời gian dùng các số liệu đã tích lũy.";
  $("journeyLives").replaceChildren(...lives.map(life=>{
    const row=document.createElement("li");
    row.textContent="Kiếp "+fmtNum(life.gen)+" · "+REALMS[life.realm]+" · "+fmtNum(life.age)+" tuổi. "+life.ending;
    return row;
  }));
  const milestones=S.milestones||[];
  $("journeyMilestoneTitle").hidden=$("journeyMilestones").hidden=!milestones.length;
  $("journeyMilestones").replaceChildren(...milestones.map(entry=>{
    const row=document.createElement("li");
    row.textContent=entry.name+' · '+fmtNum(entry.age)+' tuổi'+(entry.quality?' · '+entry.quality:'');
    return row;
  }));
}
function cultivationGain(months,activity){
  const adjusted=duration=>DanDao.cultivationMonths(S,duration,activity);
  return gain()*(typeof EventEngine==='undefined'?adjusted(months):EventEngine.effectiveMonths(S,activity,months,adjusted))*
    (1+DaoCo.bonus(S)+DaoNghiep.cultivationBonus(S))*(activity==='quan'?1+Seclusion.bonus(S):1);
}
function cult(months,activity='cultivation',deferEvent=false){
  if(S.dead)return;
  const max=ProgressiveCultivation.target(S);
  if(S.realm>=TOP)return;
  if(S.qi>=max){if(!S.seclusion?.active)stopAuto();return}
  S.qi=Math.min(max,S.qi+cultivationGain(months,activity));
  advance(months,false,activity);
  if(!S.dead&&S.qi>=max){
    if(!S.seclusion?.active)stopAuto();
    say(ProgressiveCultivation.minorBottleneck(S)?'Đã tới bình cảnh tiểu cảnh giới. Bế quan ngắn để vượt qua.':
      'Tu vi viên mãn, đã tới bình cảnh '+REALMS[S.realm]+'. Có thể chuẩn bị rồi bế quan đột phá.',"g",'cultivation');
  }
  if(activity==='quan'&&!S.dead)restTrack(months);
  if(activity==='cultivation')Seclusion.recover(S,months);
  if(!deferEvent)finishActivity(activity);
}
function explore(){
  if(S.dead||S.seclusion?.active)return;
  const prior=S.log[0];
  const noEv=S.ev==null&&!(typeof EventEngine!=='undefined'&&EventEngine.hasPending(S));
  const opportunity=noEv&&Math.random()<.5;
  if(opportunity){
    if(typeof EventEngine==='undefined'||!EventEngine.isEnabled())raiseEvent();
  }else{const s0=S.stone;EVENTS[rnd(EVENTS.length)]();stoneBonus(s0)}
  const outcomes=journalSince(prior);
  advance(3);
  if(ProgressiveCultivation.daoHeart(S))Seclusion.recover(S,3);
  finishActivity('explore',opportunity);
  const manual=DaoNghiep.onExplore(S);
  if(manual)say('Trong chuyến ngoại du, ngươi tìm được truyền thừa '+manual+'.','g','treasure');
  return outcomes;
}
function exploreWorld(actionId){
  if(ScreenManager.current()!=='world'||S.dead||S.rolling||S.seclusion?.active||pendingEncounter()||fxBusy||activeBatch)return false;
  const place=WorldEngine.current(S);
  if(!place||!WorldEngine.canAccess(S,place.id))return false;
  const action=WorldActionRegistry.get(actionId);
  if(!action||action.locationId!==place.id||!WorldActionRegistry.isEligible(S,action))return false;
  const context={locationId:place.id,actionId:action.id};
  stopAuto();
  advance(action.cost.months);
  if(ProgressiveCultivation.daoHeart(S))Seclusion.recover(S,action.cost.months);
  let found=null;
  let reward='';
  let riskText='';
  if(!S.dead){
    const world=SaveManager.restoreWorld(S);
    const visits=Number.isSafeInteger(world.progress.exploreVisits)&&world.progress.exploreVisits>=0?world.progress.exploreVisits:0;
    const counts=world.progress.actionVisits&&typeof world.progress.actionVisits==='object'&&!Array.isArray(world.progress.actionVisits)?world.progress.actionVisits:{};
    const previous=Number.isSafeInteger(counts[action.id])&&counts[action.id]>=0?counts[action.id]:0;
    counts[action.id]=Math.min(1000000,previous+1);
    world.progress.actionVisits=counts;
    world.progress.exploreVisits=Math.min(1000000,visits+1);
    const efficiency=previous<4?1:previous<10?.5:.25;
    const rewards=[];
    const qiRoom=Math.max(0,ProgressiveCultivation.target(S)-S.qi);
    const gained=action.reward.qiRate&&qiRoom?
      Math.min(qiRoom,Math.max(1,Math.floor(stableGain()*action.cost.months*action.reward.qiRate*efficiency))):0;
    if(gained){S.qi+=gained;rewards.push('+'+fmtQiAmount(gained)+' tu vi')}
    const herbs=Math.floor(action.reward.herb*efficiency);
    if(herbs){LinhDuoc.addGeneric(S,herbs,0);rewards.push('+'+herbs+' linh thảo')}
    const stoneRewards=Number.isSafeInteger(world.progress.stoneRewards)&&world.progress.stoneRewards>=0?
      Math.min(8,world.progress.stoneRewards):Math.min(8,Math.floor(visits/4));
    world.progress.stoneRewards=stoneRewards;
    const eligibleVisits=Object.entries(counts).reduce((total,[id,count])=>
      total+(WorldActionRegistry.get(id)&&Number.isSafeInteger(count)&&count>0?Math.min(4,count):0),0);
    if(visits<1000000&&eligibleVisits>=4*(stoneRewards+1)&&stoneRewards<8){
      S.stone++;
      world.progress.stoneRewards++;
      rewards.push('+1 linh thạch');
    }
    reward=rewards.length?rewards.join(' · '):'Chưa tìm được thu hoạch mới.';
    if(previous>=4)reward+=' Thu hoạch giảm vì đã khám phá hướng này nhiều lần trong kiếp.';
    if(action.risk>0&&Math.random()<action.risk){
      hurtUp(Math.min(2,(S.hurt||0)+1));
      riskText=' Gặp nguy hiểm, thương thế tăng.';
    }
    const eligible=EventEngine.isEnabled()&&EventEngine.hasEligibleEvent(S,'explore',context);
    if(eligible&&Math.random()<action.encounterChance)found=EventEngine.trigger(S,'explore',context);
    say('Ngươi '+action.label.toLowerCase()+' tại '+place.name+' trong '+action.cost.months+' tháng; '+reward+(riskText&&!reward.endsWith('.')?'.':'')+riskText,riskText?'b':'g','explore');
    const manual=DaoNghiep.onExplore(S);
    if(manual)say('Ngươi nhặt được truyền thừa '+manual+' khi khám phá '+place.name+'.','g','treasure');
  }
  render();
  WorldUI.render();
  WorldUI.feedback(S.dead?'Kiếp tu hành đã kết thúc sau lượt khám phá.':found?
    'Gặp cơ duyên: '+found.title+'. Hãy chọn cách ứng phó trước khi tiếp tục.':
    'Đã '+action.label.toLowerCase()+' tại '+place.name+' trong '+action.cost.months+' tháng.'+riskText,
    found?'event':riskText?'warning':'quiet',[reward,riskText.trim()].filter(Boolean).join(' '));
  if(found)$("ev").focus();
  save();
  return true;
}
function formationImprovesChance(){
  return needPT()&&!S.boost||effectiveBreakthroughChance(0,(S.boost||0)+1)>effectiveBreakthroughChance();
}
function useStone(){
  const c=ptCost();
  if(S.dead||S.realm>=TOP||S.stone<c||S.boost>=3||!formationImprovesChance())return;
  const before=effectiveBreakthroughChance();
  S.stone-=c;S.boost++;
  const increase=Math.round((effectiveBreakthroughChance()-before)*100);
  say("Bày "+PT[Math.min(S.realm,8)]+" (tầng "+S.boost+"/3), tốn "+c+" linh thạch, "+
    (increase?"xác suất đột phá +"+increase+" điểm %.":"đáp ứng điều kiện pháp trận bắt buộc."),"g",'breakthrough');
}
function fatalRisk(){
  if(S.realm<4)return 0;
  const base=S.realm<=5?.05+S.realm*.025:S.realm===6?.20:.15+S.realm*.025;
  return base+.025*(S.demon||0);
}
function effectiveBreakthroughChance(extraChance=0,boost=S.boost||0){
  const baseChance=DanDao.breakthroughChance(S,boost);
  return baseChance>=1?1:Math.max(.05,Math.min(.95,baseChance+extraChance+DaoNghiep.breakthroughBonus(S)));
}
function breakthrough(extraChance=0){
  if(S.dead||!canBreak())return;
  stopAuto();
  const p=effectiveBreakthroughChance(extraChance);
  const daoQuality=DaoCo.predict(S);
  const breakthroughDose=DanDao.takeDose(S,"bd");
  if(breakthroughDose&&S.seclusion?.active&&S.seclusion.session){
    S.seclusion.session.pillsUsed++;
    S.seclusion.session.pillLabel=BDAN[S.realm]+' '+(ITEM_QUALITY[breakthroughDose.grade]||'chưa phân phẩm');
  }
  S.boost=0;
  if(Math.random()<p){
    S.realm++;S.qi=0;S.fails=0;S.demon=0;S.restM=0;S.explorationYears=0;
    S.breakthroughGrade=null;
    const qualityAwarded=DaoCo.commit(S,daoQuality);
    DaoNghiep.onBreakthrough(S,true);
    S.life=S.life+LIFE[S.realm]-LIFE[S.realm-1];
    (S.milestones??=[]).push({gen:S.gen,realm:S.realm,name:REALMS[S.realm],age:Math.floor(S.m/12),
      quality:qualityAwarded?daoQuality.name:null});
    if(S.realm===TOP){
      S.ascensions=(S.ascensions||0)+1;
      const pts=TOP*3+1+15;S.legacy+=pts;S.pts=pts;S.dmsg='Ngươi vượt qua thiên kiếp cuối cùng và phi thăng tiên giới!'; // = phần thưởng chết ở cảnh giới cao nhất + 15 thưởng phi thăng
      say("Thiên kiếp giáng xuống, ngươi vượt qua tất cả và phi thăng tiên giới! Nhận "+pts+" đạo duyên. Bắt đầu kiếp mới để tiếp tục.","y",'tribulation');
      S.dead=true;stopAuto();
    }else say("Đột phá thành công! Ngươi đã đạt cảnh giới "+REALMS[S.realm]+
      (qualityAwarded?' · '+daoQuality.name+'.':'.')+
      (S.paused?' Tự tu luyện đang tạm dừng. Có thể bật lại trong Cài đặt.':''),"y",'breakthrough');
  }else{
    // Thất bại: cảnh giới càng cao, hậu quả càng nặng.
    // Tổn thọ: 5 + realm*5 năm (Luyện Khí 5, Trúc Cơ 10, Kết Đan 15 ... Độ Kiếp 45).
    // Từ Hóa Thần (realm>=4) có thể sinh tâm ma → chết ngay.
    // Từ Đại Thừa (realm>=7) xác suất tử vong do tâm ma rất cao.
    S.fails=(S.fails||0)+1;
    S.totalFailures=(S.totalFailures||0)+1;
    const lostYears=5+S.realm*5;                       // năm thọ nguyên mất
    const qiLoss=Math.min(.7,.7-.03*S.realm);           // mất 30-57% tu vi
    S.qi=Math.floor(S.qi*qiLoss);
    S.m+=lostYears*12;                                  // cộng thẳng vào tuổi
    hurtUp(S.tname==='Bất Diệt Chi Thể'?1:2);
    DaoNghiep.onBreakthrough(S,false);

    // Tâm ma: cảnh giới càng cao, nguy hiểm càng lớn.
    // realm 0-3: không có tâm ma đột tử, chỉ tích lũy fails.
    // realm 4-5 (Hóa Thần, Luyện Hư): 10-15% tâm ma nhập thể → chết ngay.
    // realm 6 (Hợp Thể): 20% tâm ma.
    // realm 7-8 (Đại Thừa, Độ Kiếp): 25-35% tâm ma → chết ngay.
    const tmChance=fatalRisk();
    S.demon=(S.demon||0)+1;
    const tmDeath=tmChance>0&&Math.random()<tmChance;

    if(tmDeath){
      die('💀 Đột phá thất bại! Lôi kiếp phản phệ, tâm ma nhập thể, thần hồn câu diệt! Ngươi tọa hóa tại cảnh giới '+REALMS[S.realm]+'.');
    }else{
      let msg='💥 Đột phá thất bại! Lôi kiếp phản phệ, kinh mạch trọng thương, tổn hao '+lostYears+' năm thọ nguyên!';
      if(S.realm>=4)msg+=' Tâm ma rung động, đạo tâm bất ổn!';
      msg+=' Mất '+Math.round((1-qiLoss)*100)+'% tu vi và 1 '+BDAN[S.realm]+'. Thương thế: '+['không','nhẹ','nặng'][S.hurt||0]+'. Lần thất bại thứ ba tại cùng cảnh giới sẽ tử vong.';
      msg+=' (Thất bại lần '+S.fails+'/3)';
      say(msg,'b','tribulation');
      if(S.fails>=3)die('Lôi kiếp giáng thế, kinh mạch đan điền vỡ vụn, tâm ma thôn phệ, thân vẫn đạo tiêu!');
      else if(Seclusion.remainingLifeMonths(S)<=0)die();
    }
  }
}
function eatPill(kind='qi'){
  if((kind!=='qi'&&kind!=='essence')||S.dead||S.realm>=TOP||S.qi>=ProgressiveCultivation.target(S))return;
  const effect=DanDao.takeDose(S,kind);
  if(!effect)return;
  const q=DanDao.doseGain(effect,ProgressiveCultivation.target(S),S.qi);
  S.qi+=q;
  if(S.qi>=ProgressiveCultivation.target(S))stopAuto();
  say('Uống '+effect.r.name+', tu vi tăng '+fmtQiAmount(q)+'.'+
    (ProgressiveCultivation.toxicity(S)?' Đan độc +'+effect.toxin+'.':''),'g','cultivation');
}
function takeDetox(){
  if(S.dead)return;
  const effect=DanDao.takeDose(S,'detox');
  if(effect)say('Uống Thanh Độc Đan, đan độc giảm '+fmtDecimal(Math.min(effect.toxicity,effect.detox))+'.','g','healing');
}
const detoxRestMonths=6;
function canDetoxRest(){
  const d=DanDao.read(S);
  return ProgressiveCultivation.purification(S)&&!S.dead&&!S.rolling&&!activeBatch&&!pendingEncounter()&&!fxBusy&&!gardenOpen&&!bagOpen&&!journalOpen&&
    detoxRestMonths<Seclusion.remainingLifeMonths(S)&&(d.toxicity>0||Object.values(d.resistance).some(n=>n>0));
}
function requestDetoxRest(){
  if(!canDetoxRest()||!$("cf").hidden||$("ddPanel").hidden)return;
  askConfirm('Tĩnh tọa '+fmtT(detoxRestMonths)+' để giảm tối đa 3,6 đan độc và 4,5 kháng tính mỗi nhóm.',()=>{
    if(!canDetoxRest())return;
    const before=DanDao.read(S).toxicity;
    const resistanceBefore=Object.values(DanDao.read(S).resistance).reduce((sum,value)=>sum+value,0);
    advance(detoxRestMonths,true,'meditate');
    say('Tĩnh tọa '+fmtT(detoxRestMonths)+' · đan độc giảm '+fmtDecimal(before-DanDao.read(S).toxicity)+
      ' · tổng kháng dược giảm '+fmtDecimal(resistanceBefore-Object.values(DanDao.read(S).resistance).reduce((sum,value)=>sum+value,0))+'.','g','healing');
    finishActivity('cultivation');
    render();save();
  },'Tĩnh tọa','Để sau');
}
let rt=null;
function stopRoll(){if(rt){clearInterval(rt);rt=null}}
function toggleRoll(){
  if(rt){stopRoll();render();return}
  if(S.rolled){
    if(!previewingNewLife||SaveManager.readPendingAwakening())return;
    try{SaveManager.writePendingAwakening(S);render()}
    catch(e){$("rMult").textContent+=' Chưa lưu được linh căn. Hãy thử lại.'}
    return;
  }
  S.rolled=true;
  reroll();
  let pendingSaved=true;
  if(previewingNewLife){
    try{SaveManager.writePendingAwakening(S)}
    catch(e){pendingSaved=false}
  }else save();
  render();
  if(!pendingSaved)$("rMult").textContent+=' Chưa lưu được linh căn. Hãy thử lại.';
}
function startLife(){
  if(!S.rolling||!S.rolled)return;
  const name=$("nameIn").value.trim().slice(0,20);
  if(!name)return;
  S.name=name;stopRoll();S.rolling=false;Seclusion.restore(S);
  ScreenManager.navigate('cultivation',{force:true});setTimeout(startAuto,0);
  say("Năm 16 tuổi, "+S.name+" mang "+S.root+", thể chất "+S.tname+" (hệ số tu luyện ×"+
    fmtDecimal(cultivationAptitude()*Math.min(10,1+.05*S.legacy))+"), bước lên đường tu hành. Trong tay có chiếc bình xanh kỳ lạ, có thể thúc linh thảo mau lớn.","y",'cultivation');
  render();
  const saved=save();
  if(saved)clearGenderDraft();
  if(typeof trackGameplayEntry==='function')trackGameplayEntry();
  return saved;
}
function stopAuto(){if(auto){clearInterval(auto);auto=null}}
function pendingEncounter(){return S.ev!=null||EventEngine.isEnabled()&&EventEngine.hasPending(S)}
function showEventResult(title,summary){
  if(S.seclusion?.active||ScreenManager.current()==='world'||activeBatch)return;
  const scrollY=window.scrollY;
  $("eventResultTitle").textContent=title;
  $("eventResultText").textContent=summary||'Lựa chọn đã được ghi vào nhật ký.';
  $("eventResult").hidden=false;
  requestAnimationFrame(()=>window.scrollTo({top:scrollY,behavior:'instant'}));
}
$("eventResultClose").onclick=event=>{if(event?.detail>1)return;$("eventResult").hidden=true;startAuto()};
function utilityWindowOpen(){
  return ['bag','journalDialog','gardenDialog','ddPanel','statsDialog','exploreDialog','settingsDialog',
    'cf','fx','batchDialog','saveConflict','eventResult','daoNghiepDialog','daoTribulation'].some(id=>!$(id).hidden);
}
function canAuto(){
  return freshSession()&&ScreenManager.current()==='cultivation'&&(typeof activeBatch==="undefined"||!activeBatch)&&(S.seclusion?.active||!S.paused)&&!S.dead&&!S.rolling&&S.realm<TOP&&
    (S.qi<ProgressiveCultivation.target(S)||S.seclusion?.active)&&!S.seclusion?.breakthrough?.resolved&&!pendingEncounter()&&
    !S.seclusion?.paused&&!(typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'&&SeclusionUI.shouldPause())&&
    !utilityWindowOpen()&&!fxBusy&&!tribuOn;
}
function seclusionBottleneckReason(){
  if(S.seclusion?.breakthrough||!['normal','pill'].includes(S.seclusion?.mode))return null;
  if(ProgressiveCultivation.minorBottleneck(S))
    return 'Đã tới bình cảnh tiểu cảnh giới. Xuất quan rồi bế quan đột phá để vượt qua.';
  return null;
}
function seclusionTick(){
  const b=S.seclusion?.breakthrough;
  if(b?.resolved)return;
  const initialBottleneck=seclusionBottleneckReason();
  if(initialBottleneck){
    S.seclusion.paused=true;
    S.seclusion.stopReason=initialBottleneck;
    stopAuto();
    return;
  }
  const beforeQi=S.qi;
  const remaining=Math.ceil(Seclusion.remainingLifeMonths(S));
  if(remaining<=0){die();return}
  const mode=S.seclusion.mode;
  const remainingDuration=S.seclusion.limitMonths===null?remaining:
    Math.max(0,S.seclusion.limitMonths-S.seclusion.months);
  if(remainingDuration<=0){S.seclusion.paused=true;S.seclusion.stopReason='Đã hết thời hạn bế quan.';return}
  if(!Seclusion.beforeTick(S))return;
  const step=Math.min(1,remaining,remainingDuration);
  const duration=b?Math.min(step,b.required-b.months):S.qi>=need()?step:monthsUntilFull(step,'quan');
  const previous=S.m;
  if(mode==='refine'||b||S.qi>=ProgressiveCultivation.target(S)){advance(duration,false,'quan');if(!S.dead)restTrack(duration)}
  else cult(duration,'quan',true);
  if(S.dead)return;
  Seclusion.progress(S,S.m-previous);
  if(S.dead)return;
  if(S.seclusion.session)S.seclusion.session.qiGained+=Math.max(0,S.qi-beforeQi);
  if(S.seclusion.breakthrough?.resolved){
    S.seclusion.paused=true;
    S.seclusion.stopReason='Đã sẵn sàng đột phá.';
    stopAuto();
    say('Thời gian chuẩn bị đã đủ. Ngươi có thể thử đột phá hoặc xuất quan để chuẩn bị thêm.','y','breakthrough');
    return;
  }
  if(!pendingEncounter())finishActivity('quan');
  const reachedBottleneck=seclusionBottleneckReason();
  if(reachedBottleneck){
    S.seclusion.paused=true;
    S.seclusion.stopReason=reachedBottleneck;
    stopAuto();
    return;
  }
  const reason=Seclusion.stopReason(S);
  if(reason){S.seclusion.paused=true;S.seclusion.stopReason=reason;stopAuto()}
}
function resolveSeclusionBreakthrough(){
  const b=S.seclusion?.breakthrough;
  if(!S.seclusion?.active||!b?.resolved||b.attempted||S.dead||pendingEncounter())return false;
  if(b.kind==='realm'&&!canBreak())return false;
  const preparationBonus=Seclusion.breakthroughBonus(S);
  b.attempted=true;
  stopAuto();
  if(b.kind==='minor'){
    S.seclusion.stageCleared=Math.min(8,(S.seclusion.stageCleared||0)+1);
    say('Vượt qua bình cảnh Trúc Cơ, tiến vào bước '+(S.seclusion.stageCleared+1)+'/9. Xuất quan để tiếp tục tu luyện.','g','breakthrough');
  }else if(canBreak()){
    const before={realm:S.realm,qi:S.qi,m:S.m};
    breakthrough(preparationBonus+(S.daoNghiep?.tribulation?.bonus||0));
    if(S.seclusion?.session)S.seclusion.session.breakthroughOutcome={
      success:S.realm>before.realm,qiLost:Math.max(0,before.qi-S.qi),
      yearsLost:Math.max(0,(S.m-before.m)/12),hurt:S.hurt||0,fails:S.fails||0,dead:!!S.dead};
    if(!S.dead)say('Lượt bế quan đột phá đã kết thúc. Xuất quan để tiếp tục hành trình.','y','breakthrough');
  }else say('Bế quan đã đủ thời gian nhưng còn thiếu điều kiện đột phá. Xuất quan, chuẩn bị và thử lại.','b','breakthrough');
  return true;
}
function startAuto(){
  if(auto||!canAuto())return;
  auto=setInterval(()=>{
    if(!canAuto()){stopAuto();render();return}
    const previousSave=JSON.stringify(S);
    if(S.seclusion?.active)seclusionTick();
    else cult(monthsUntilFull(STEP(),'cultivation'));
    if(!canAuto())stopAuto();
    render();if(JSON.stringify(S)!==previousSave)save();
  },Math.max(60,Math.round(AUTOMS()/(S.seclusion?.active&&typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'?SeclusionUI.speed():1))));
  render();
}
function toggleAuto(){
  if(S.seclusion?.active)return;
  S.paused=!S.paused;
  if(S.paused)stopAuto();else startAuto();
  save();
  render();
}
let journalFilter="all",lastJournalFilter;
let lastJournalFirst,lastJournalLength;
const journalHostEntries=new WeakMap();
const JOURNAL_ROUTINE=new Set(['cultivation','herb','alchemy']);
const JOURNAL_IMPORTANT=new Set(['breakthrough','tribulation','fortune','encounter','injury','adverse','treasure']);
function journalEntries(){return journalFilter==="all"?S.log:S.log.filter(entry=>entry.c===journalFilter)}
function journalEscape(value){return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function journalMarkup(entries,compact){
  const rows=[];
  entries.forEach((entry,index)=>{
    const kind=journalKind(entry.kind,entry.c,entry.t);
    const routine=JOURNAL_ROUTINE.has(kind)&&entry.c!=='b'&&!/đột phá|kỳ ngộ|cơ duyên|thất bại|trọng thương/i.test(entry.t);
    const previous=rows.at(-1);
    if(compact&&routine&&previous?.routine&&previous.entry.t===entry.t&&previous.entry.c===entry.c&&previous.kind===kind){
      previous.count++;previous.end=index;return;
    }
    rows.push({entry,kind,routine,count:1,start:index,end:index});
  });
  return rows.map(({entry,kind,count,start,end})=>{
    const color=['g','b','y'].includes(entry.c)?entry.c:'';
    const important=JOURNAL_IMPORTANT.has(kind)||entry.c==='b'||/đột phá|khám phá|thất bại/i.test(entry.t);
    const time=Number.isFinite(entry.m)&&entry.m>=0?'<small class="journal-time">'+Math.floor(entry.m/12)+' tuổi · Tháng '+(Math.floor(entry.m%12)+1)+'</small>':'';
    return '<p class="journal-entry '+color+(important?' journal-important':'')+'" data-start="'+start+'" data-end="'+end+'" data-kind="'+kind+'">'+
      '<img class="journal-icon" alt="" width="24" height="24" src="img/icons/journal/'+kind+'.svg">'+
      '<span class="journal-entry-copy">'+time+'<span class="journal-text">'+journalEscape(daoCoJournalText(entry.t))+'</span>'+
      (count>1?'<small class="journal-repeat">×'+count+' lần</small>':'')+'</span></p>';
  }).join('')||'<p class="journal-empty">'+(journalFilter==="all"?'Chưa có ghi chép.':'Chưa có ghi chép thuộc mục này.')+'</p>';
}
function replaceJournalRows(host,entries,compact,preserve){
  if(typeof getComputedStyle!=='function'){
    host.innerHTML=journalMarkup(entries,compact);
    journalHostEntries.set(host,entries.slice());
    return;
  }
  const oldTop=host.scrollTop,oldHeight=host.scrollHeight,oldEntries=journalHostEntries.get(host)||[];
  let anchor;
  if(preserve&&oldTop>0){
    const top=host.getBoundingClientRect().top;
    const row=[...host.querySelectorAll('.journal-entry')].find(item=>item.getBoundingClientRect().bottom>top);
    if(row)anchor={entry:oldEntries[Number(row.dataset.start)],offset:row.getBoundingClientRect().top-top};
  }
  host.innerHTML=journalMarkup(entries,compact);
  journalHostEntries.set(host,entries.slice());
  if(!preserve||oldTop<=0){host.scrollTop=0;return}
  if(anchor?.entry){
    const index=entries.indexOf(anchor.entry);
    const row=index<0?null:[...host.querySelectorAll('.journal-entry')].find(item=>Number(item.dataset.start)<=index&&Number(item.dataset.end)>=index);
    if(row){host.scrollTop=0;host.scrollTop=row.getBoundingClientRect().top-host.getBoundingClientRect().top-anchor.offset;return}
  }
  host.scrollTop=Math.max(0,oldTop+host.scrollHeight-oldHeight);
}
function renderJournal(){
  const log=$("log");
  if(lastJournalFirst===S.log[0]&&lastJournalLength===S.log.length&&lastJournalFilter===journalFilter)return;
  const preserve=lastJournalFilter===journalFilter;
  lastJournalFirst=S.log[0];lastJournalLength=S.log.length;
  lastJournalFilter=journalFilter;
  replaceJournalRows(log,journalEntries(),true,preserve);
  if(typeof getComputedStyle==='function'&&!$("journalDialog").hidden)syncReader();
}

function showRequirement(id,text,ready){
  const item=$(id);
  item.textContent=text;
  item.dataset.state=ready?"ready":"missing";
}
function render(){
  const garden=LinhDuoc.sync(S);
  const dead=S.dead,max=S.realm<TOP?need():1;
  let eeEv=(typeof EventEngine!=='undefined'&&EventEngine.isEnabled()&&EventEngine.hasPending(S))?EventEngine.get(S.ee.pending):null;
  if(eeEv&&!EventEngine.isEventEligible(eeEv,S,S.ee.pendingActivity||undefined,S.ee.pendingContext)){
    EventEngine.clearPending(S);
    eeEv=null;
  }
  const hasLeg=S.ev!=null&&!S.dead;
  const hasEv=(hasLeg||!!eeEv)&&!S.dead&&!fxBusy;
  if(hasEv&&typeof closeSecondaryForDecision==='function'&&!(typeof SeclusionUI!=='undefined'&&SeclusionUI.isOpen()))closeSecondaryForDecision();
  $("ev").hidden=!hasEv||(typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'&&SeclusionUI.isOpen()&&S.seclusion?.active);
  if(hasEv){
    const im=$("evim"),box=$("evO");
    const visual=encounterPresentation(hasLeg?EV[S.ev]:eeEv);
    $("ev").dataset.tier=visual.tier;
    $("evHeading").textContent={standard:'Cơ duyên ngẫu nhiên',significant:'Kỳ ngộ',major:eeEv?.chain?'Chuỗi cơ duyên · Hồi '+eeEv.chain.step:'Đại cơ duyên'}[visual.tier];
    if(im.dataset.k!==visual.src||im.dataset.symbol!==visual.symbol){
      im.dataset.k=visual.src;
      $("ev").dataset.art=visual.src===visual.symbol?'symbol':'scene';
      im.dataset.symbol=visual.symbol;
      im.hidden=true;
      im.onload=()=>{im.hidden=false;if(im.naturalWidth<300||im.naturalHeight<220)$("ev").dataset.art='symbol'};
      im.onerror=()=>{
        $("ev").dataset.art='symbol';
        im.onerror=()=>{im.hidden=true};
        im.src=visual.symbol;
      };
      im.src=visual.src;
    }
    const description=$("evDesc");
    description.textContent=hasLeg?EV[S.ev].t:eeEv.id==='ee_breakthrough_preparation'?
      eeEv.description.replace('{realm}',REALMS[Math.min(TOP,S.realm+1)]):eeEv.description;
    description.hidden=!description.textContent||description.textContent===eeEv?.title;
    if(hasLeg){
      const index=S.ev,e=EV[index];$("evT").textContent=e.title;
      box.innerHTML='';
      e.o.forEach((o,i)=>{
        const b=document.createElement('button');
        b.className='event-choice';
        b.disabled=!!(o.ok&&!o.ok());
        b.textContent=o.l;
        if(b.disabled){
          const line=document.createElement('span');
          line.className='event-choice-detail choice-locked';
          line.textContent='Đã khóa · '+(o.requirement?'Cần '+o.requirement:'Chưa đủ điều kiện');
          b.prepend(line);
        }
        b.onclick=event=>{if(event?.detail>1)return;if(S.ev===index)pick(i)};
        box.appendChild(b);
      });
    }else{
      $("evT").textContent=eeEv.title;
      box.innerHTML='';
      for(const choice of EventEngine.getChoicesFor(eeEv,S)){
        const button=document.createElement('button');
        button.className='event-choice';
        button.textContent=choice.label;
        button.disabled=!choice.enabled;
        for(const detail of choice.details){
          const line=document.createElement('span');
          line.className='event-choice-detail';
          const lead=detail.match(/^(Thành công \([^)]*\)|Thất bại \([^)]*\)|Thiếu): (.*)$/);
          if(lead){
            const marker=document.createElement('strong');
            marker.textContent=lead[1];
            marker.className=lead[1].startsWith('Thành công')?'choice-benefit':'choice-risk';
            line.append(marker,' '+lead[2]);
          }else line.textContent=detail;
          if(!choice.enabled&&detail===choice.details[0]){
            line.classList.add('choice-locked');
            line.prepend('Đã khóa · ');
            button.prepend(line);
          }else button.appendChild(line);
        }
        button.onclick=event=>{
          if(event?.detail>1)return;
          if(S.ee?.pending!==eeEv.id)return;
          const worldActionId=S.ee?.pendingContext?.actionId;
          const prior=S.log[0];
          const result=EventEngine.choose(S,choice.id);
          if(result.ok)recordBatchEncounter(choice.label,prior);
          if(result.ok&&result.summary&&!S.log[0]?.t?.includes(result.summary))announceActivity(result.summary);
          if(result.ok&&!S.dead&&Seclusion.remainingLifeMonths(S)<=0)die();
          render();
          if(result.ok&&!S.dead)showEventResult(eeEv.title,result.summary||S.log[0]?.t);
          if(ScreenManager.current()==='world'){
            WorldUI.render();
            if(result.ok)WorldUI.feedback('Đã xử lý '+eeEv.title+'. Lựa chọn đã được ghi vào hành trình.',
              'quiet',result.summary||'Lựa chọn không đổi chỉ số.');
            WorldUI.focusAction(worldActionId);
          }
          save();startAuto();
        };
        box.appendChild(button);
      }
    }
  }
  ScreenManager.render(S);
  if(S.rolling){
    $("genderMale").checked=S.gender==="male";
    $("genderFemale").checked=S.gender==="female";
  }
  $("continueGame").hidden=!previewingNewLife;
  $("emptySlot").hidden=previewingNewLife||S.gen>1||!S.rolling;
  $("rCont").hidden=!S.legacy;
  $("rCont").textContent=fmtNum(S.legacy)+" Đạo duyên mang theo · tốc độ ×"+fmtDecimal(Math.min(10,1+.05*S.legacy));
  $("rGen").textContent=S.gen;$("rGenBadge").hidden=previewingNewLife||S.gen===1;$("rN").textContent=S.rolls;
  $("entryHeading").textContent=S.gen>1?"Chuyển sinh":previewingNewLife?"Tạo nhân vật mới":"Nhập đạo";
  const [rootName,elements]=S.root.split(" (");
  $("rRoot").textContent=S.rolled?rootName:"Chưa thức tỉnh linh căn";
  $("talentStats").hidden=!S.rolled;
  $("rElements").textContent=elements?.replace(/\)$/,"")||"—";
  $("rTal").textContent=S.tname;
  const daoFactor=Math.min(10,1+.05*S.legacy);
  const aptitude=cultivationAptitude();
  $("rRate").textContent=S.legacy?"×"+fmtDecimal(aptitude*daoFactor)+" ("+fmtDecimal(aptitude)+" tư chất hiệu lực × "+fmtDecimal(daoFactor)+" đạo duyên)":
    "×"+fmtDecimal(aptitude)+(aptitude!==S.mult?" (tư chất gốc ×"+fmtDecimal(S.mult)+")":"");
  $("rMult").textContent=S.rolled?[NOTE[S.tname],S.tl?"Kết Đan không có bình cảnh.":""].filter(Boolean).join(" "):"Mỗi kiếp chỉ được thức tỉnh linh căn và thể chất một lần.";
  $("rAuto").textContent=S.rolled?"Đã thức tỉnh":"Thức tỉnh linh căn";
  $("rAuto").disabled=S.rolled;
  const roots=["Ngụy","Chân","Biến dị","Thiên"];
  const rarity=roots.findIndex(prefix=>S.root.startsWith(prefix));
  $("rRoot").dataset.rarity=S.rolled?rarity:"";
  $("rChance").textContent=rarity>=0?[60,33,5,2][rarity]+"%":"—";
  if(S.rolled&&S.mult<1)$("rMult").textContent+=" Tư chất thấp được điều hòa khi tu luyện; hệ số hiệu lực thể hiện ở trên.";
  const pendingReady=!previewingNewLife||!S.rolled||!!SaveManager.readPendingAwakening();
  $("rGo").textContent=S.rolled?'Bắt đầu tu tiên':'Thức tỉnh linh căn';
  $("rGo").disabled=S.rolled&&(!$("nameIn").value.trim()||!pendingReady);
  $("nameIn").setAttribute('aria-invalid',String(!!$("nameIn").value&&!$("nameIn").value.trim()));
  $("nameError").textContent=S.rolled&&!$("nameIn").value.trim()?'Nhập danh xưng từ 1 đến 20 ký tự, không chỉ có khoảng trắng.':'';
  if(!pendingReady){$("rAuto").disabled=false;$("rAuto").textContent='Thử lưu linh căn'}
  $("realm").textContent=REALMS[S.realm];
  if($("stage")){
    let stTxt="";
    if(typeof EventEngine!=='undefined'&&EventEngine.getCultivationRank){
      const rk=EventEngine.getCultivationRank(S);
      if(rk.realm===0)stTxt="Tầng "+rk.layer;
      else if(rk.stage===1)stTxt="Sơ kỳ";
      else if(rk.stage===2)stTxt="Trung kỳ";
      else if(rk.stage===3)stTxt="Hậu kỳ";
    }
    $("stage").textContent=stTxt;
    $("stage").hidden=!stTxt;
  }
  $("qi").textContent=S.realm<TOP?"Tu vi "+fmtCompact(S.qi)+" / "+fmtCompact(max):"Đã phi thăng";
  $("qi").title=S.realm<TOP?"Tu vi "+fmtNum(S.qi)+" / "+fmtNum(max):"";
  const progress=S.realm<TOP?Math.min(100,S.qi/max*100):100;
  $("ring").style.setProperty("--p",progress);
  $("qiPercent").textContent=Math.floor(progress)+"%";
  $("pname").textContent=S.name||"";
  if(!S.rolling){
    const portrait=$("profilePortrait");
    const src=S.gender==="female"?"img/nu-dao-si.jpg"
      :S.gender==="male"?"img/dao-si.jpg":"img/mountain-retreat-profile.webp";
    portrait.dataset.portrait=S.gender==="female"||S.gender==="male"?S.gender:"landscape";
    if(portrait.dataset.asset!==src){
      portrait.src=src;
      portrait.dataset.asset=src;
    }
  }
  $("root").textContent=S.root;
  $("physique").textContent="Thể chất: "+S.tname;
  const rate=ProgressiveCultivation.bottleneck(S)?0:cultivationGain(1,'cultivation');
  $("cultRate").textContent="+"+fmtDecimal(rate)+" tu vi/tháng";
  $("cultRate").title="Tốc độ tu luyện hiệu lực: +"+fmtDecimal(rate)+" tu vi/tháng";
  $("cultRate").hidden=$("ring").hidden=$("lifeStat").hidden=S.realm>=TOP;
  $("age").textContent=fmtNum(age())+" / "+(S.life>=99999?"∞":fmtNum(S.life));
  $("stone").textContent=fmtNum(S.stone);
  if(typeof renderEventStatuses==='function')renderEventStatuses();
  $("legacy").textContent=fmtNum(S.legacy);
  $("gen").textContent=S.gen;
  $("lifebar").style.width=(S.life>=99999?100:Math.max(0,100*Seclusion.remainingLifeMonths(S)/(S.life*12)))+"%";
  const remainingLife=Seclusion.remainingLifeMonths(S);
  const lifeDamage=S.seclusion?.lifeDamage||0;
  const warn=!dead&&S.life<99999&&remainingLife<=S.life*12*Seclusion.rules.lifeWarningFraction;
  $("lifeDamage").hidden=!lifeDamage;
  $("lifeDamage").textContent=lifeDamage?'Sinh cơ hao thêm: '+fmtT(lifeDamage):'';
  $("lifeWarning").hidden=!warn;
  $("lifeRemaining").textContent=S.life>=99999?"Vô hạn":"Còn "+fmtT(remainingLife);
  $("lifeRemaining").dataset.warning=warn?"yes":"no";
  $("lifebar").classList.toggle("warn",warn);$("age").classList.toggle("warn",warn);
  const full=S.qi>=max&&S.realm<TOP;
  const secluded=!!S.seclusion?.active;
  for(const id of ['trialPanel','daoCoPanel','explorePanel','nurturePanel','alchemyPanel'])$(id).inert=secluded;
  $("openWorld").disabled=secluded;
  $("bYear").disabled=dead||S.realm>=TOP||pendingEncounter();
  const bottleneck=ProgressiveCultivation.bottleneck(S),breakthroughSession=S.seclusion?.breakthrough;
  $("bAuto").disabled=dead||bottleneck||secluded;
  $("autoLabel").textContent=secluded||dead||full?"Tự tu luyện":S.paused?"Bật tự tu luyện":"Tạm dừng tự tu luyện";
  $("bAuto").dataset.active=!dead&&!full&&!S.paused&&!secluded?"true":"false";
  $("autoDetail").textContent=secluded?"Tạm dừng khi bế quan":dead?"Đã dừng":full?"Chờ đột phá · tuổi đứng yên":S.paused?"Đã tạm dừng · tuổi đứng yên":"Đang bật";
  $("bAuto").setAttribute('aria-pressed',String(!S.paused&&!secluded&&!dead&&!full));
  $("cultivationStatus").textContent=dead?'Đã kết thúc':breakthroughSession?.resolved?'Bế quan đã kết thúc':
    secluded?'Đang bế quan':bottleneck?'Đã tới bình cảnh':S.paused?'Tự tu luyện tạm dừng':'Đang tự tu luyện';
  $("cultivationStatus").dataset.state=secluded?'secluded':dead||S.paused||full?'idle':'active';
  const displayProgress=ProgressiveCultivation.progress(S);
  const previousQi=S.realm===1?need()*(S.seclusion?.stageCleared??0)/9:0;
  $("cultivationMetricLabel").textContent=S.realm===1?'Tu vi bước '+ProgressiveCultivation.stage(S)+'/9':'Tu vi cảnh giới hiện tại';
  const stepDeficit=Math.max(0,previousQi-S.qi);
  $("cultivationAmount").textContent=stepDeficit?
    'Thiếu '+fmtCompact(Math.ceil(stepDeficit))+' tu vi để trở lại mốc bước '+ProgressiveCultivation.stage(S):
    fmtDecimal(Math.max(0,S.qi-previousQi))+' / '+
      fmtCompact(Math.floor(ProgressiveCultivation.target(S)-previousQi));
  $("cultivationPercent").textContent=Math.floor(displayProgress)+'%';
  $("cultivationSpeed").textContent=breakthroughSession?breakthroughSession.resolved?'Đã giải quyết bình cảnh':'Đang tham ngộ bình cảnh':
    '+'+fmtDecimal(bottleneck?0:cultivationGain(1,secluded?'quan':'cultivation'))+' tu vi/tháng';
  $("cultivationProgress").value=displayProgress;
  $("cultivationProgress").setAttribute('aria-label','Tiến độ tu vi');
  $("cultivationPrep").hidden=!breakthroughSession;
  if(breakthroughSession){
    $("cultivationPrepText").textContent=fmtT(breakthroughSession.months)+' / '+fmtT(breakthroughSession.required)+
      (breakthroughSession.resolved?' · Hoàn tất':'');
    $("cultivationPrepProgress").value=Math.min(100,breakthroughSession.months/breakthroughSession.required*100);
  }
  const progressiveStage=ProgressiveCultivation.stage(S);
  $("progressiveInfo").hidden=dead||S.rolling||!ProgressiveCultivation.toxicity(S);
  if(!$("progressiveInfo").hidden){
    const toxin=DanDao.read(S).toxicity;
    const toxinText=ProgressiveCultivation.toxicityText(S);
    const heart=ProgressiveCultivation.daoHeart(S)?' · '+ProgressiveCultivation.heartText(S):'';
    $("progressiveSummary").textContent=(progressiveStage?'Trúc Cơ · bước '+progressiveStage+'/9 · ':'')+toxinText+heart;
    $("progressiveDetail").textContent=(ProgressiveCultivation.purification(S)?
      'Tu luyện tự nhiên hoặc tĩnh tọa giúp thanh lọc đan độc.':'Đan độc bắt đầu tích tụ; từ bước 4 có thể thanh lọc khi tu luyện.')+
      (ProgressiveCultivation.daoHeart(S)?' Đạo tâm ổn định khi tu luyện, khám phá và chọn cách điều tức trong cơ duyên. Bế quan quá lâu làm tâm cảnh dao động; có thể xuất quan để hồi phục.':'')+
      (ProgressiveCultivation.innerDemon(S)?' Tâm ma có thể xuất hiện trong cơ duyên; luôn có lựa chọn tránh rủi ro.':'')+
      ' Đan độc hiện tại '+fmtDecimal(toxin)+'/100.';
  }
  const toxicity=DanDao.read(S).toxicity,toxicityPenalty=DanDao.penalty(toxicity);
  $("toxicityStatus").hidden=!toxicity;
  $("toxicityStatus").textContent=toxicity?'Đan độc '+fmtDecimal(toxicity)+'/100 · tốc độ tu luyện '+(toxicityPenalty?'−'+Math.round(toxicityPenalty*100)+'%':'bình thường'):'';
  const step=dead?['','']:
    breakthroughSession?.resolved?['Lượt đột phá đã kết thúc · xuất quan để tiếp tục.','bYear']:
    secluded?['Bế quan đang tiến hành · theo dõi tâm cảnh và xuất quan khi cần.','bYear']:
    bottleneck&&!full?['Đã tới bình cảnh tiểu cảnh giới · bế quan ngắn để vượt qua.','bYear']:
    full?[canBreak()?'Tu vi đã đầy · sẵn sàng đột phá.':needsInsight(S)?'Tu vi đã đầy · cần ngộ đạo trước khi đột phá.':
      bdHave()<1?'Tu vi đã đầy · cần luyện đan đột phá.':needPT()&&S.boost<1?'Tu vi đã đầy · cần bày pháp trận.':
      'Tu vi đã đầy · xem điều kiện đột phá.',canBreak()?'prepareBreakthrough':needsInsight(S)?'insightRetreat':bdHave()<1?'alchemyPanel':'trialPanel']:
    S.hurt?['Chữa thương để phục hồi tốc độ tu luyện.',S.heal>0?'bag':'trialPanel']:
    S.pill>0&&!DanDao.dose(S,'qi').useful?['Đan độc quá cao · nghỉ ngơi hoặc giải độc trước khi dùng đan.','ddOpen']:
    S.pill>0?['Có Tụ Linh Đan · mở túi và chọn Dùng để tăng tu vi.','bag']:
    progress>=75&&S.realm<=2?['Chuẩn bị Đạo Cơ để cải thiện phẩm chất đột phá.','daoCoPanel']:
    S.herb<3&&S.realm===0?['Thu linh thảo để luyện Tụ Linh Đan.','nurturePanel']:
    [S.paused?'Tự tu luyện đang tạm dừng. Bật lại để tiếp tục tăng tu vi.':'Tự tu luyện đang tăng tu vi theo thời gian.',S.paused?'autoSettings':'bYear'];
  $("nextAction").hidden=dead;
  $("nextActionText").textContent=step[0];
  $("nextAction").setAttribute('aria-label','Gợi ý tu hành: '+step[0]);
  $("nextAction").dataset.target=step[1];
  $("firstLifeGuide").hidden=S.gen>1||dead;
  $("autoGuide").hidden=dead||!full;
  $("ring").classList.toggle("active",!!auto);
  $("ring").classList.toggle("full",full);
  $("seclusionAction").textContent=breakthroughSession?.resolved?'Xuất quan':
    secluded?breakthroughSession?'Gián đoạn bế quan':'Xuất quan':
    Seclusion.insightRetreat(S)?'Bế quan ngộ đạo':bottleneck?'Bế quan đột phá':'Bế quan tu luyện';
  $("retreatTime").textContent=breakthroughSession?fmtT(breakthroughSession.months)+' / '+fmtT(breakthroughSession.required):
    secluded?'Đã bế quan '+fmtT(S.seclusion.months):'Chọn thời hạn khi nhập quan';
  $("seclusionInfo").hidden=dead||S.rolling||S.realm>=TOP;
  if(typeof HTMLElement!=='undefined')$("scOpen").hidden=!secluded;
  if(secluded){
    const instability=S.seclusion.instability;
    $("seclusionStatus").textContent=breakthroughSession?
      'Bế quan đột phá '+fmtT(breakthroughSession.months)+' / '+fmtT(breakthroughSession.required)+
      (breakthroughSession.resolved?' · đã giải quyết, có thể xuất quan.':' · thọ nguyên vẫn trôi.'):
      'Bế quan '+fmtT(S.seclusion.months)+' · '+
      (full&&needsInsight(S)?'đang tham ngộ':'tu vi +'+Math.round(Seclusion.bonus(S)*100)+'%')+' · thọ nguyên vẫn trôi.';
    $("seclusionRisk").textContent=ProgressiveCultivation.daoHeart(S)?'Tâm cảnh bất ổn '+fmtDecimal(instability)+'/100 · '+
      (ProgressiveCultivation.innerDemon(S)?
        instability>=70?'Nguy cơ cao: tẩu hỏa nhập ma, thương tích và mất tu vi.':
          instability>=Seclusion.rules.riskAt?'Có nguy cơ linh khí nghịch hành.':'Nguy cơ sẽ tăng khi bế quan kéo dài.':
        'Đạo tâm cần điều tức; xuất quan và khám phá giúp ổn định.')+
      ' Có thể xuất quan sau khi xử lý sự kiện.':'Bế quan đang diễn ra. Có thể tự xuất quan sau khi xử lý sự kiện.';
    $("seclusionRisk").dataset.level=instability>=70?'high':instability>=Seclusion.rules.riskAt?'warn':'calm';
  }else{
    $("seclusionStatus").textContent=dead?'Hành trình đã kết thúc.':bottleneck?'Tu vi đã viên mãn; chờ vượt bình cảnh.':
      S.paused?'Tự tu luyện đã tạm dừng; tuổi đứng yên.':utilityWindowOpen()?'Đang đọc cửa sổ; thời gian tạm dừng.':
      'Đang tự tu luyện; thọ nguyên vẫn trôi'+(ProgressiveCultivation.daoHeart(S)?' và bất ổn tích lũy.':'.');
    $("seclusionRisk").textContent='';
    $("seclusionRisk").dataset.level='calm';
  }
  const daoPanel=$("daoCoPanel");
  daoPanel.hidden=S.realm>2||S.rolling||dead;
  if(!daoPanel.hidden){
    const prep=S.daoCo.preparation;
    daoPanel.classList.toggle('locked',progress<75);
    for(const [id,buttonId] of Object.entries(daoCoButtons)){
      const value=prep[id==='stability'?'instability':id];
      $(buttonId+'Value').textContent=fmtDecimal(value)+'/100';
      $(buttonId+'Meter').value=value;
    }
    const forecast=DaoCo.predict(S);
    $("daoCoForecast").textContent=forecast?.name||'';
    $("daoCoCompact").textContent=progress<75?'Mở chuẩn bị ở 75% tu vi.':
      (forecast?.name||'Đạo Cơ đang hình thành')+' · Điểm '+(forecast?.score||0)+'/100';
    $("daoCoScore").textContent='Điểm Đạo Cơ '+(forecast?.score||0)+'/100 · Đã đầu tư '+fmtT(S.daoCo.spent||0)+' (không tăng tu vi) · Bonus hiện có +'+fmtDecimal(DaoCo.bonus(S)*100)+'% tốc độ'+
      (DaoCo.bonusParts(S).length?' ('+DaoCo.bonusParts(S).map(part=>part.name+' +'+fmtDecimal(part.rate*100)+'%').join(' · ')+'; hệ số 100% / 50% / 25% theo mức thưởng giảm dần, tối đa +10%)':'')+'.';
    $("daoCoCriteria").textContent=S.realm===0?
      'Địa Đạo: điểm ≥60, Kinh mạch ≥50, Bất ổn <40. Thiên Đạo: điểm ≥85, Tinh thuần ≥85, Nén ≥80, Kinh mạch ≥80, Bất ổn ≤12.':
      S.realm===1?'Kim Đan I–IX Phẩm: điểm càng cao, phẩm càng cao; Bất ổn ≥40 chỉ đạt I Phẩm.':
      'Chân Anh: điểm ≥65, Kinh mạch ≥50. Tử Phủ Thần Anh: điểm ≥90, Tinh thuần ≥85, Nén ≥80, Kinh mạch ≥80, Bất ổn ≤12.';
    $("daoCoWarning").hidden=prep.instability<40;
    $("daoCoWarning").textContent=prep.instability>=40?'Đạo Cơ bất ổn: nếu đột phá thành công, phẩm chỉ đạt bậc thấp nhất.':'';
    const hint=$("daoCoHint");
    hint.hidden=progress>=75;
    hint.textContent='Tu vi hiện tại '+Math.floor(progress)+'%. Mở chuẩn bị Đạo Cơ ở 75%.';
    for(const [id,buttonId] of Object.entries(daoCoButtons)){
      const button=$(buttonId),reason=daoCoReason(id);
      button.disabled=!!reason;
      button.title=reason;
      const meta=$(buttonId+'Meta');
      if(reason){meta.textContent=reason;continue}
      const effect=Object.entries(DaoCo.preview(prep,id)).flatMap(([field,value])=>{
        const delta=value-prep[field];
        return delta?[daoCoStatNames[field]+' '+(delta>0?'+':'−')+fmtDecimal(Math.abs(delta))]:[];
      });
      meta.textContent=[fmtT(DaoCo.actions[id].months)+' (không tăng tu vi)',...effect].join(' · ');
    }
  }
  $("bExp").disabled=dead||secluded;
  $("bPlant").disabled=$("bPlantBatch").disabled=dead||secluded;
  const stock=inventoryRows();
  const stockMarkup=stock.slice(0,4).map(row=>itemCard(row,false)).join("");
  if($("inv")._markup!==stockMarkup){$("inv").innerHTML=stockMarkup;$("inv")._markup=stockMarkup}
  $("inv").hidden=!stock.length;
  $("emptyInventory").hidden=!!stock.length;
  const notes=["Thương thế: "+["Không bị thương","Nhẹ","Nặng"][S.hurt||0]];
  if(stock.length>4)notes.push("Còn "+(stock.length-4)+" loại trong túi");
  $("alchemyXp").textContent="KN luyện đan: "+fmtNum(S.alch);
  $("stockNotes").textContent=notes.join(" · ");
  $("bAlchB").hidden=S.realm>=TOP;
  const recipes=[["bAlch","qi"],["bAlchH","heal"]];
  if(S.realm<TOP){
    $("bAlchBName").textContent=BDAN[S.realm];
    recipes.push(["bAlchB","bd"]);
  }else $("bAlchB").disabled=true;
  for(const [id,type] of recipes){
    const quote=DanDao.quote(S,type),time=fmtT(quote.months);
    const reason=quote.reason||(quote.months>=Seclusion.remainingLifeMonths(S)?'Không đủ thọ nguyên.':'');
    $(id).disabled=dead||!!reason;
    $(id+"Meta").textContent=quote.r.cost+" linh thảo";
    $(id).setAttribute('aria-label','Luyện '+quote.r.name+' · '+(reason||quote.r.cost+' linh thảo · '+time));
    $(id).title=reason||'Lần đầu: '+Math.round(quote.success*100)+'% thành công · '+time;
  }
  renderDanDao();
  const recipeHint=$("recipeHint");
  const missingBreakthrough=S.realm<TOP?bdHerbs()-S.herb:0;
  recipeHint.textContent=S.herb===0?"Chưa có linh thảo để luyện đan."
    :S.herb<3?"Cần thêm "+(3-S.herb)+" linh thảo để luyện đan."
    :missingBreakthrough>0?"Thiếu "+missingBreakthrough+" linh thảo để luyện đan đột phá.":"";
  recipeHint.hidden=dead||!recipeHint.textContent;
  $("plantTime").textContent=S.realm>=EXTRA_HERB_REALM?'1–2 gốc · 25% thêm 1 · '+fmtT(plantT()):PLANT_YIELD+" gốc · "+fmtT(plantT());
  $("plantBatchTime").textContent=fmtT(5*plantT())+" · ít nhất "+5*PLANT_YIELD+" gốc"+(S.realm>=EXTRA_HERB_REALM?' · mỗi lượt 25% thêm 1':'');
  $("nurtureHerb").textContent="Linh thảo chung · Hạ phẩm";
  $("nurtureYield").textContent="Thu "+PLANT_YIELD+" gốc · nguyên liệu luyện đan";
  $("bHealS").disabled=dead||!S.hurt||S.stone<2;
  $("bBag").disabled=S.rolling||S.dead||secluded;
  
  
  
  const usefulFormation=S.realm<TOP&&formationImprovesChance();
  $("bStone").disabled=dead||S.realm>=TOP||S.stone<ptCost()||S.boost>=3||!usefulFormation;
  $("prepName").textContent=S.realm>=TOP?"Pháp trận":"Bày "+PT[Math.min(S.realm,8)];
  const missingStone=Math.max(0,ptCost()-S.stone);
  $("prepCost").textContent=S.boost>=3?"Đã đủ 3 tầng":!usefulFormation?"Xác suất đã tối đa · không cần thêm tầng":fmtNum(ptCost())+" linh thạch/tầng · "+S.boost+"/3"+
    (missingStone?" · Thiếu "+fmtNum(missingStone)+" linh thạch":"");
  const p=Math.round(effectiveBreakthroughChance()*100);
  const readyToBreak=!dead&&canBreak();
  $("bBreak").textContent=dead?"Chuyển thế luân hồi":readyToBreak?"Đột phá":"Chưa thể đột phá";
  $("bBreak").disabled=true;
  const hint=$("brkHint");
  const seeking=!dead&&needsInsight(S);
  const trialActive=!dead&&S.realm<TOP;
  const failureWarning=$('brkFailureWarning');
  failureWarning.hidden=!trialActive;
  if(trialActive)failureWarning.textContent='Đột phá thất bại: '+(S.fails||0)+'/3 lần ở cảnh giới này. Lần thứ ba sẽ tọa hóa.';
  const ascended=S.realm===TOP;
  $("trialHeading").textContent=ascended?"Phi thăng tiên giới":dead?"Chuyển thế":"Đột phá cảnh giới";
  const predictedQuality=DaoCo.predict(S);
  const milestoneArt=['daoTruc','daoKim','daoAnh'][S.realm];
  const formationArt=$("trialFormationArt");
  const formationSrc=milestoneArt?IMG[milestoneArt]:'img/jade/formation.jpg';
  if(formationArt.dataset.artKey!==formationSrc){formationArt.src=formationSrc;formationArt.dataset.artKey=formationSrc}
  formationArt.alt=milestoneArt?'Minh họa mốc '+REALMS[S.realm+1]:'Tu sĩ tĩnh tọa giữa trận pháp đột phá';
  $("trialQuality").hidden=!predictedQuality||dead;
  $("trialQualityName").textContent=predictedQuality?predictedQuality.name:'';
  const qualityHistory=DaoCo.history(S);
  const ripe=garden.plots.slice(0,LinhDuoc.slots(S)).filter((plot,i)=>plot&&LinhDuoc.stage(S,i).ready).length;
  $("openGarden").textContent='Vào Linh Điền'+(ripe?' · '+ripe+' cây chín':'')+' ›';
  $("daoCoHistory").hidden=!qualityHistory.length;
  const daoBonuses=DaoCo.bonusParts(S);
  const daoKeys=['trucCo','kimDan','nguyenAnh'];
  $("daoCoHistory").textContent=qualityHistory.map((name,i)=>{
    const part=daoBonuses.find(item=>item.key===daoKeys[i]);
    return name+(part?' (+'+fmtDecimal(part.rate*100)+'%)':'');
  }).join(' · ')+(daoBonuses.length?' · Tổng bonus hiện tại +'+fmtDecimal(DaoCo.bonus(S)*100)+'% tốc độ. Tính theo mức thưởng giảm dần với hệ số 100% / 50% / 25%, tối đa +10%.':'');
  $("bBreak").hidden=true;
  $("trialPrepare").hidden=!readyToBreak||secluded;
  $("trialPrepare").textContent=readyToBreak?'Bế quan chuẩn bị '+REALMS[S.realm+1]+' · '+p+'% trước khi chuẩn bị':'Bế quan chuẩn bị đột phá';
  $("trialGuide").hidden=!trialActive||!full;
  $("trialLife").textContent="Thọ nguyên "+$("lifeRemaining").textContent.toLocaleLowerCase("vi-VN");
  $("trialExplore").hidden=!(needPT()&&S.boost<1&&missingStone);
  $("trialAlchemy").hidden=bdHave()>=1;
  $("journeySummary").hidden=!ascended;
  $("mobileActions").hidden=dead;
  $("mobileTrial").dataset.ready=readyToBreak?"yes":"no";
  if(ascended)renderJourney();
  $("trialRequirements").hidden=$("trialOdds").hidden=$("trialTools").hidden=!trialActive;
  if(trialActive){
    $("trialProgress").value=Math.max(0,Math.min(100,Math.floor(progress)));
    $("trialProgressLabel").textContent=Math.floor(progress)+'%';
    $("trialStatus").textContent=breakthroughSession?.resolved?'Đã giải quyết · xuất quan':
      breakthroughSession?'Đang bế quan đột phá':readyToBreak?'Đủ điều kiện vào bế quan đột phá':!full?'Chưa đủ tu vi':
      seeking?'Cần ngộ đạo':bdHave()<1?'Thiếu '+BDAN[S.realm]:
      needPT()&&S.boost<1?'Cần bày pháp trận':S.hurt?'Cần chữa thương':'Xem điều kiện bên dưới';
    $("trialFrom").textContent=REALMS[S.realm];
    $("trialTo").textContent=REALMS[S.realm+1];
    $("trialOddsLabel").textContent=readyToBreak?"Tỉ lệ trước Bế Quan":"Tỉ lệ dự kiến";
    $("trialPercent").textContent=p+"%";
    showRequirement("trialQi","Tu vi: "+fmtCompact(S.qi)+" / "+fmtCompact(max),full);
    $("trialQi").title=fmtNum(S.qi)+" / "+fmtNum(max);
    showRequirement("trialPill",BDAN[S.realm]+" · "+bdHave()+"/1",bdHave()>=1);
    const formationText=S.boost>0?" · "+S.boost+"/3 tầng":needPT()?" · cần 1 tầng ("+fmtNum(ptCost())+
      " linh thạch, có "+fmtNum(S.stone)+")":" · tùy chọn";
    showRequirement("trialFormation",PT[S.realm]+formationText,S.boost>=1);
    if(!needPT())$("trialFormation").dataset.state="optional";
    $("trialHealth").textContent="Thương thế: "+["không","nhẹ","nặng"][S.hurt||0];
    $("trialInsight").hidden=S.realm<3;
    showRequirement("trialInsight",seeking?"Chưa ngộ đạo · vào Bế quan ngộ đạo bên dưới":"Đã ngộ đạo",!seeking);
  }
  $("bInsight").hidden=!Seclusion.insightRetreat(S)||secluded;
  $("bStudy").hidden=!seeking||secluded||!EventEngine.isEnabled();
  $("bStudy").disabled=!(S.ee?.items?.scrollFragment>0);
  const warnings=[];
  if(trialActive&&S.fails)warnings.push("Thất bại ở cảnh giới này: "+S.fails+"/3. Lần thứ ba sẽ tọa hóa.");
  if(trialActive&&S.demon)warnings.push("Tâm ma: "+S.demon+" tầng. Bế quan 10 năm mỗi tầng để hóa giải; số lần thất bại vẫn được ghi nhận.");
  if(trialActive&&(S.fails||0)<2&&fatalRisk())warnings.push("Nếu thất bại, nguy cơ tử vong vì tâm ma: "+fmtDecimal(fatalRisk()*100)+"%.");
  if(trialActive&&ProgressiveCultivation.guidance(S))warnings.push(ProgressiveCultivation.breakthroughText(S));

  hint.hidden=!warnings.length;
  hint.textContent=warnings.join(" ");
  document.querySelector(".col-right").classList.toggle("ascended",ascended);
  document.querySelector(".profile").classList.toggle("ascended-profile",ascended);
  $("healCost").textContent=!S.hurt?"Không có thương thế":S.stone<2?"Thiếu "+(2-S.stone)+" linh thạch":"2 linh thạch · giảm một bậc";
  if(typeof syncBatch==="function")syncBatch();
  if(fxBusy&&$("fxres").hidden)return;
  renderJournal();
  if(typeof renderStatsWindow==='function')renderStatsWindow();
  if(typeof syncSecondaryShortcuts==='function')syncSecondaryShortcuts();
  if(typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'){
    if(S.seclusion?.active&&!S.dead&&!S.rolling&&ScreenManager.current()==='cultivation'&&!SeclusionUI.isOpen())SeclusionUI.open();
    else SeclusionUI.render();
  }
}
$("nextAction").onclick=()=>{
  const id=$("nextAction").dataset.target;
  if(id==='insightRetreat'){$("bInsight").click();return}
  if(id==='autoSettings'){$("openSettings").click();$("bAuto").focus();return}
  if(id==='prepareBreakthrough'){$("bYear").click();return}
  if(id==='bag'){$("bBag").click();return}
  if(id==='ddOpen'||id==='alchemyPanel'){$("shortcutAlchemy").click();return}
  if(id==='nurturePanel'){$("shortcutGarden").click();const section=$(id).closest('details');if(section)section.open=true;requestAnimationFrame(()=>id&&$('quickHarvestStatus')?.scrollIntoView({block:'nearest'}));return}
  if(id==='explorePanel'){$("shortcutExplore").click();return}
  const target=$(id);
  target?.scrollIntoView?.({behavior:'smooth',block:'center'});
  target?.focus?.({preventScroll:true});
};
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  const target=link&&document.querySelector(link.getAttribute('href'));
  const shortcut={explorePanel:'shortcutExplore',nurturePanel:'shortcutGarden',alchemyPanel:'shortcutAlchemy'}[target?.id];
  if(shortcut){event.preventDefault();$(shortcut).click();if(target?.id==='nurturePanel'){
    const section=target.closest('details');if(section)section.open=true;
    requestAnimationFrame(()=>target.scrollIntoView({block:'nearest'}));
  }}
});
$("daoCoToggle").onclick=()=>{
  const expanded=$("daoCoPanel").classList.toggle('expanded');
  $("daoCoToggle").setAttribute('aria-expanded',String(expanded));
  $("daoCoToggle").textContent=expanded?'Thu gọn':'Chi tiết';
};
function toggleSeclusion(options){
  if(!freshSession()||ScreenManager.current()!=='cultivation'||S.dead||S.rolling||pendingEncounter()||fxBusy||activeBatch||
    gardenOpen||journalOpen||bagOpen||tribuOn||!$("ddPanel").hidden||!$("cf").hidden)return;
  if(!S.seclusion?.active&&typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'&&options?._confirmed!==true){
    SeclusionUI.prepare();return;
  }
  stopAuto();
  const opening=!S.seclusion?.active;
  if(S.seclusion?.active){
    const completed=S.seclusion.breakthrough?.resolved;
    const stopReason=S.seclusion.stopReason;
    if(!Seclusion.exit(S))return;
    say((stopReason?'Kết thúc bế quan ('+stopReason+')':'Ngươi tự nguyện xuất quan')+' sau '+fmtT(S.seclusion.months)+'.','y','cultivation');
    if(typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'&&SeclusionUI.isOpen())SeclusionUI.finish();
  }else{
    if(!Seclusion.enter(S,options))return;
    const b=S.seclusion.breakthrough;
    say(b?b.kind==='minor'?'Ngươi bế quan vượt bình cảnh tiểu cảnh giới.':
      'Ngươi bế quan chuẩn bị đột phá '+REALMS[S.realm+1]+'.':
      'Ngươi vào bế quan tu luyện. Thọ nguyên vẫn trôi.','y','cultivation');
    if(b?.kind==='realm'&&S.realm>=1&&EventEngine.isEnabled())
      EventEngine.trigger(S,'quan',null,'ee_breakthrough_preparation');
  }
  render();save();startAuto();
  if(typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'){
    if(opening)SeclusionUI.open();
  }
}
$("bAuto").onclick=toggleAuto;
function seekInsight(study){
  const months=study?12:36;
  const go=()=>{
    if(S.dead||!needsInsight(S)||(study&&!(S.ee?.items?.scrollFragment>0)))return;
    if(study&&!--S.ee.items.scrollFragment)delete S.ee.items.scrollFragment;
    advance(months,true,study?"meditate":"quan");
    if(!S.dead){
      S.insightRealm=S.realm;
      say((study?"Nhờ tham ngộ tàn quyển":"Sau ba năm bế quan tự ngộ")+", ngươi đã ngộ đạo ở cảnh giới "+REALMS[S.realm]+".","g");
      finishActivity('quan');
    }
    render();save();
  };
  if(months>=Seclusion.remainingLifeMonths(S))askConfirm("Tham ngộ lần này có thể khiến ngươi hết thọ nguyên. Tiếp tục?",go,"Tiếp tục","Hủy");
  else go();
}
$("bInsight").onclick=toggleSeclusion;
$("bStudy").onclick=()=>seekInsight(true);
$("bYear").onclick=toggleSeclusion;
const daoCoButtons={purity:'daoCoPurity',compression:'daoCoCompression',meridians:'daoCoMeridians',stability:'daoCoStability'};
const daoCoStatNames={purity:'Tinh thuần',compression:'Mức nén tu vi',meridians:'Kinh mạch',instability:'Bất ổn'};
const daoCoResultDescriptions={
  purity:'Tạp chất tiêu tán, linh lực trong như ngọc.',
  compression:'Linh lực ngưng tụ, căn cơ tiến thêm một bước.',
  meridians:'Kinh mạch thêm bền, linh khí lưu chuyển thông suốt.',
  stability:'Linh tức lắng lại, Đạo Cơ dần vững như bàn thạch.'
};
const daoCoActionNames=new Set(Object.values(DaoCo.actions).map(action=>action.name));
function daoCoJournalText(text){
  if(!daoCoActionNames.has(text.split(' · ',1)[0]))return text;
  return text.replace(/ · (purity|compression|meridians|instability)(?= \d+ → \d+)/g,
    (_,field)=>' · '+daoCoStatNames[field]);
}
let daoCoBusy=false,lastDaoCoClickAt=0,lastDaoCoClickId=null;
function daoCoReason(id){
  if(daoCoBusy||activeBatch||pendingEncounter()||fxBusy||tribuOn||gardenOpen||bagOpen||journalOpen||
    !$("cf").hidden||!$("ddPanel").hidden)return 'Đang có thao tác khác cần hoàn tất.';
  return DaoCo.quote(S,id).reason;
}
function prepareDaoCo(id){
  if(daoCoReason(id))return false;
  daoCoBusy=true;
  try{
    const action=DaoCo.actions[id],result=DaoCo.apply(S,id);
    if(!result)return false;
    advance(action.months,true,'meditate');
    S.daoCo.spent=(S.daoCo.spent||0)+action.months;
    const changes=Object.keys(daoCoStatNames).filter(field=>result.after[field]!==result.before[field])
      .map(field=>daoCoStatNames[field]+' '+fmtDecimal(result.before[field])+' → '+fmtDecimal(result.after[field]));
    say(action.name+' · '+fmtT(action.months)+' · '+changes.join(' · ')+'.','g','cultivation');
    finishActivity('quan');
    daoCoBusy=false;
    render();save();
    return true;
  }finally{daoCoBusy=false}
}
function daoCoResultDetails(id,before,after,months){
  const details=document.createDocumentFragment();
  const description=document.createElement('p');
  description.className='dao-co-result-description';
  description.textContent=daoCoResultDescriptions[id];
  const rows=document.createElement('dl');
  rows.className='dao-co-result-rows';
  for(const [field,label] of Object.entries(daoCoStatNames)){
    const delta=after[field]-before[field];
    if(!delta)continue;
    const term=document.createElement('dt');
    term.textContent=label;
    const value=document.createElement('dd');
    value.textContent=fmtDecimal(before[field])+' → '+fmtDecimal(after[field]);
    const change=document.createElement('span');
    change.className=field==='instability'&&delta>0?'dao-co-loss':'dao-co-gain';
    change.textContent=(delta>0?'+':'−')+fmtDecimal(Math.abs(delta));
    value.append(' ',change);
    rows.append(term,value);
  }
  const timeLabel=document.createElement('dt'),timeValue=document.createElement('dd');
  timeLabel.textContent='Thời gian tiêu hao';
  timeValue.textContent=fmtT(months);
  rows.append(timeLabel,timeValue);
  details.append(description,rows);
  return details;
}
for(const [id,buttonId] of Object.entries(daoCoButtons)){
  const button=$(buttonId);
  button.onclick=()=>{
    const now=Date.now();
    if(id===lastDaoCoClickId&&now-lastDaoCoClickAt<450)return;
    lastDaoCoClickAt=now;lastDaoCoClickId=id;
    if(!prepareDaoCo(id)||pendingEncounter()||S.dead)return;
    startAuto();
  };
}
$("bExp").onclick=()=>thamhiem(Number($("expeditionCount").value));
function requestPlant(count){
  const act=()=>{plant(count);render();if(gardenOpen)drawGarden();save();startAuto()};
  const time=count*plantT();
  if(count>1&&time>=Seclusion.remainingLifeMonths(S)){
    askConfirm("Thu hái "+count+" lượt mất tối đa "+fmtT(time)+" và có thể làm cạn thọ nguyên. Tiếp tục?",act,"Vẫn thu hái","Hủy");
  }else act();
}
$("bPlant").onclick=()=>requestPlant(1);
$("bPlantBatch").onclick=()=>requestPlant(5);
$("rAuto").onclick=toggleRoll;
$("rGo").onclick=requestStart;
$("fxok").onclick=fxClose;
$("nameIn").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&!$("rGo").disabled)requestStart()};
$("nameIn").oninput=()=>{
  if(S.rolling)S.name=$("nameIn").value.slice(0,20);
  render();
};
$("genderMale").onchange=$("genderFemale").onchange=e=>{
  if(!S.rolling)return;
  S.gender=e.target.value;
  rememberGenderDraft(S.gender);
};
$("bHealS").onclick=()=>{healStone();render();save()};
const recipeVisuals={
  detox:{art:IMG.itemDetox,aura:'#55d99c'},
  essence:{art:IMG.itemEssence,aura:'#c08af4'},
  qi:{art:IMG.itemPill,aura:'#50abff'},
  heal:{art:IMG.itemHeal,aura:'#df4154'},
  bd:{art:IMG.itemBreak,aura:'#ac76eb'}
};
$("trialExplore").onclick=e=>{
  e.preventDefault();
  thamhiem(1);
};
$("trialAlchemy").onclick=e=>{
  e.preventDefault();
  if(!$("bAlchB").disabled){requestAlchemy("bd");return}
  const quote=DanDao.quote(S,'bd');
  if(quote.reason)$("shortcutGarden").focus();
  announceActivity(quote.reason||'Không đủ thọ nguyên để luyện '+quote.r.name+'.');
};
function ddStats(id,rows){
  $(id).replaceChildren(...rows.map(([label,value])=>{
    const item=document.createElement('div'),term=document.createElement('dt'),amount=document.createElement('dd');
    term.textContent=label;amount.textContent=value;item.append(term,amount);
    return item;
  }));
}
function renderDanDao(){
  $("ddOpen").disabled=S.dead||S.rolling||!!S.seclusion?.active;
  if($("ddPanel").hidden)return;
  renderIngredientPreference();
  const d=DanDao.read(S),{xp,rank,next}=DanDao.progression(S),penalty=DanDao.penalty(d.toxicity);
  $("ddToxicityCard").hidden=!ProgressiveCultivation.toxicity(S);
  $("ddRoom").dataset.fire=String(rank.fire);
  $("ddRank").textContent=rank.name;
  $("ddFire").textContent=rank.fire+'/4';
  $("ddXp").max=next?.xp??rank.xp;
  $("ddXp").value=xp;
  $("ddXpText").textContent='Kinh nghiệm '+fmtNum(xp)+(next?' · cần '+next.xp+' để lên cấp':'');
  $("ddNext").textContent=next?next.name+' · Còn '+(next.xp-xp)+' kinh nghiệm':'Đã đạt cấp cao nhất';
  $("ddToxin").value=d.toxicity;
  $("ddToxicity").textContent='Đan độc '+fmtDecimal(d.toxicity)+'/100 · Tốc độ tu luyện '+(penalty?'−'+Math.round(penalty*100)+'%':'bình thường');
  $("ddResistance").replaceChildren(...[['qi','Tăng tu vi'],['heal','Chữa thương'],['bd','Đột phá']].map(([key,label])=>{
    const row=document.createElement('div'),bar=document.createElement('progress');
    row.textContent=label+' · '+fmtDecimal(d.resistance[key])+'/80';
    bar.max=80;bar.value=d.resistance[key];bar.setAttribute('aria-label',label);
    row.append(bar);
    return row;
  }));
  $("ddRest").disabled=!canDetoxRest();
  $("ddRestHint").textContent=detoxRestMonths>=Seclusion.remainingLifeMonths(S)?'Không đủ thọ nguyên để tĩnh tọa.':
    canDetoxRest()?'Hồi tối đa 3,6 đan độc và 4,5 kháng tính mỗi nhóm.':'Chưa có đan độc hoặc kháng tính cần hồi phục.';
  renderFormula();
}
function renderIngredientPreference(){
  const select=$("ddIngredientPreference"),current=S.ingredientPreference||'auto';
  const choice=(label,value)=>{const option=document.createElement('option');option.textContent=label;option.value=value;return option};
  select.replaceChildren(choice('Tự chọn nguồn','auto'),
    choice('Chỉ dùng thảo chung','generic'));
  $("ddIngredientHint").textContent=current==='generic'?'Ngoài nguyên liệu bắt buộc, chỉ dùng thảo chung.':
    current==='auto'?'Ưu tiên nguyên liệu bắt buộc, rồi thảo chung và lô không khóa.':'Ưu tiên lô đã chọn sau nguyên liệu bắt buộc.';
  for(const lot of S.garden?.lots||[]){
    if(lot.locked)continue;
    const name=LinhDuoc.byId.get(lot.id)?.name;
    select.append(choice('Ưu tiên '+name+' · '+fmtNum(lot.age)+' năm · '+QN[lot.q]+' (có '+lot.n+')',
      'lot:'+LinhDuoc.lotKey(lot)));
  }
  select.value=current;
  if(!select.value)select.value='auto';
}
$("ddIngredientPreference").onchange=()=>{
  S.ingredientPreference=$("ddIngredientPreference").value;
  renderFormula();save();
};
const fmtPercent=n=>fmtDecimal(Math.round(n*1000)/10)+'%';
function recipeChecks(kind,r){
  const xp=DanDao.progression(S).xp;
  const checks=[[S.herb>=r.cost,'Linh thảo: '+S.herb+'/'+r.cost+' gốc/lần','Linh thảo · '+S.herb+'/'+r.cost+' gốc/lần']];
  if(r.realm!=null)checks.push([S.realm>=r.realm,'Cảnh giới: '+REALMS[S.realm]+'; cần '+REALMS[r.realm]+' trở lên','Cảnh giới · '+REALMS[S.realm]]);
  if(r.xp)checks.push([xp>=r.xp,'Kinh nghiệm luyện đan: '+xp+' (cần ≥ '+r.xp+')','Kinh nghiệm '+xp+' (cần ≥ '+r.xp+')']);
  if(r.study){
    const known=DanDao.known(S,kind);
    const discovery=kind==='detox'?'ghi kinh nghiệm trong cơ duyên Khống chế hỏa hầu thành công':'thử biến thể thành công trong cơ duyên Nguyên liệu biến dị';
    checks.push([known,known?'Đã biết đan phương':'Chưa khám phá đan phương: cần '+r.study+' kinh nghiệm hoặc '+discovery,'Đã biết đan phương']);
  }
  if(r.ingredient){
    const rule=r.ingredient,lots=(S.garden?.lots||[]).filter(lot=>lot.id===rule.id);
    const total=lots.reduce((sum,lot)=>sum+lot.n,0);
    const oldest=Math.max(0,...lots.map(lot=>lot.age));
    const strongest=Math.max(0,...lots.filter(lot=>lot.age>=rule.age).map(LinhDuoc.potency));
    const eligible=LinhDuoc.countIngredients(S,rule);
    checks.push([total>=rule.n,LinhDuoc.byId.get(rule.id).name+': '+total+'/'+rule.n+' gốc',LinhDuoc.byId.get(rule.id).name+' · '+total+'/'+rule.n+' gốc'],
      [oldest>=rule.age,'Tuổi linh thảo: '+fmtNum(oldest)+'/'+fmtNum(rule.age)+' năm','Tuổi thảo · '+fmtNum(oldest)+'/'+fmtNum(rule.age)+' năm'],
      [strongest>=rule.potency,'Dược lực: '+strongest+'/'+rule.potency,'Dược lực · '+strongest+'/'+rule.potency],
      [eligible>=rule.n,'Gốc đủ tuổi và dược lực: '+eligible+'/'+rule.n,'Đủ tuổi và lực · '+eligible+'/'+rule.n+' gốc']);
  }
  return checks;
}
function basicPillGuidance(kind,r){
  const dose=DanDao.dose(S,kind),count=DanDao.stock(S,r.stock);
  const grade=ITEM_QUALITY[dose.grade]||'Chưa phân phẩm';
  const resistance=DanDao.read(S).resistance[r.family]||0;
  const after=Math.min(80,resistance+r.tolerance);
  const showToxin=ProgressiveCultivation.toxicity(S);
  const quality=QUALITY_IDS.map((id,i)=>{
    const effect={...dose,...DanDao.gradeEffect(r,i)};
    if(kind==='qi')return [ITEM_QUALITY[id],'+'+fmtQiAmount(DanDao.doseGain(effect,ProgressiveCultivation.target(S),S.qi))+' tu vi'+(showToxin?' · +'+effect.toxin+' độc':'')];
    if(kind==='heal')return [ITEM_QUALITY[id],'Giảm tối đa '+DanDao.woundRelief(effect)+' bậc thương'+(showToxin?' · +'+effect.toxin+' độc':'')];
    return [ITEM_QUALITY[id],'Cơ hội đột phá +'+fmtDecimal(i*2.5)+' điểm %'+(showToxin?' · +'+effect.toxin+' độc':'')];
  });
  let preview,status;
  if(kind==='qi'){
    const full=S.realm>=TOP||S.qi>=ProgressiveCultivation.target(S);
    preview='Liều kế tiếp ('+grade+') tăng '+fmtQiAmount(full?0:DanDao.doseGain(dose,ProgressiveCultivation.target(S),S.qi))+
      ' tu vi · '+(showToxin?'Đan độc +'+dose.toxin+' · ':'')+'Kháng tăng tu vi '+fmtDecimal(resistance)+'/80 → '+fmtDecimal(after)+'/80.';
    status=!count?'Chưa có đan dược trong túi.':full?'Tu vi đã đầy.':!dose.useful?
      'Đan độc đã quá cao. Hãy nghỉ ngơi hoặc giải độc trước khi dùng tiếp.':'Dùng trong Túi trữ vật khi muốn tăng tu vi.';
  }else if(kind==='heal'){
    const relief=Math.min(S.hurt||0,DanDao.woundRelief(dose));
    preview=(S.hurt?'Liều kế tiếp ('+grade+') giảm '+relief+' bậc thương.':
      S.demon>0?'Liều kế tiếp ('+grade+') xua tan một tầng tâm ma.':'Chữa thương hoặc xua tan một tầng tâm ma khi cần.')+
      (showToxin?' Đan độc +'+dose.toxin+' ·':'')+' Kháng chữa thương '+fmtDecimal(resistance)+'/80 → '+fmtDecimal(after)+'/80.';
    status=!count?'Chưa có đan dược trong túi.':!S.hurt&&!(S.demon>0)?
      'Chưa cần dùng: không bị thương và không có tâm ma.':'Dùng trong Túi trữ vật để chữa thương hoặc xua tâm ma.';
  }else{
    preview='Tự tiêu hao 1 viên ('+grade+') khi đột phá lên '+REALMS[S.realm+1]+'. Cơ hội hiện tại '+
      fmtDecimal(effectiveBreakthroughChance()*100)+'% · '+(showToxin?'Đan độc +'+dose.toxin+' · ':'')+
      'Kháng đột phá '+fmtDecimal(resistance)+'/80 → '+fmtDecimal(after)+'/80.';
    status=!count?'Chưa có đan dược trong túi.':S.qi<need()?'Chưa đủ tu vi để đột phá.':
      needsInsight(S)?'Chưa tham ngộ cảnh giới hiện tại.':needPT()&&S.boost<1?'Chưa bày pháp trận.':
      'Đủ điều kiện: bấm Đột phá ở màn chính; đan sẽ tự tiêu hao.';
  }
  return {count,preview,status,quality};
}
function renderFormula(){
  const kind=$("ddFormula").value||'qi',q=DanDao.quote(S,kind),r=q.r;
  $("ddRoomState").textContent=r?r.name+' · '+(q.max?'Linh thảo sẵn sàng':'Xem điều kiện luyện chế'):
    'Đan phương chưa mở ở cảnh giới này';
  const checks=r?recipeChecks(kind,r):[[false,q.reason]];
  if(r&&q.months>=Seclusion.remainingLifeMonths(S))checks.push([false,'Không đủ thọ nguyên cho một lần luyện']);
  if(S.dead)checks.push([false,'Nhân vật đã qua đời']);
  const ready=!!(r&&q.max&&!S.dead&&q.months<Seclusion.remainingLifeMonths(S));
  const missingHerbs=r?Math.max(0,r.cost-S.herb):0;
  const missingMaterials=missingHerbs>0||!!(r?.ingredient&&LinhDuoc.countIngredients(S,r.ingredient)<r.ingredient.n);
  $("ddMaterials").hidden=!r;
  if(r){
    $("ddHerbCount").textContent=fmtNum(S.herb)+' / '+fmtNum(r.cost)+' gốc';
    $("ddHerbCount").dataset.ready=String(!missingHerbs);
    $("ddHerbProgress").max=r.cost;
    $("ddHerbProgress").value=Math.min(S.herb,r.cost);
    $("ddHerbProgress").dataset.ready=String(!missingHerbs);
    $("ddHerbMissing").hidden=!missingHerbs;
    $("ddHerbMissing").textContent=missingHerbs?'Còn thiếu '+fmtNum(missingHerbs)+' gốc linh thảo.':'';
  }
  $("ddCraft").disabled=!r||S.dead;
  $("ddEligibility").textContent=ready?'✓ Đã đủ điều kiện luyện đan':
    missingMaterials?'Chưa đủ nguyên liệu luyện đan':'Chưa đủ điều kiện luyện đan';
  $("ddEligibilityDetails").open=!ready;
  $("ddEligibility").dataset.ready=String(ready);
  $("ddRequirements").replaceChildren(...(ready?checks:checks.filter(([ok])=>!ok)).map(([ok,label,compact])=>{
    const line=document.createElement('li');
    line.dataset.ready=String(ok);line.textContent=(ok?'✓ ':'! ')+(ok&&ready&&compact?compact:label);
    return line;
  }));
  $("ddArt").src=(recipeVisuals[kind]||recipeVisuals.qi).art;
  ddStats('ddForecast',r?[
    ['Nguyên liệu',r.cost+' gốc/lần · Kho '+S.herb],
    ['Thời gian mỗi lần',fmtT(q.months)],
    ['Thành công',fmtPercent(q.success)],
    ['Nguy cơ nổ lò khi thất bại',fmtPercent(q.blast)]
  ]:[]);
  $("ddQuality").hidden=!r;
  ddStats('ddGrades',r?q.odds.map((n,i)=>[ITEM_QUALITY[QUALITY_IDS[i]],fmtPercent(n)+' · '+(1+[0,0,1,2][i])+' viên']):[]);
  $("ddDoseQuality").open=false;
  if(!r){
    $("ddDoseInventory").textContent='Không có đan phương tại cảnh giới hiện tại.';
    $("ddDoseDetails").textContent='';$("ddDoseStatus").textContent='';
    $("ddDoseQuality").hidden=true;$("ddUse").hidden=true;
    return;
  }
  $("ddDoseQuality").hidden=false;
  if(!DanDao.advanced.includes(kind)){
    const info=basicPillGuidance(kind,r);
    $("ddDoseInventory").textContent=r.name+' · Trong túi '+info.count+' viên';
    $("ddDoseDetails").textContent=info.preview;
    $("ddDoseStatus").textContent=info.status;
    ddStats('ddDoseGrades',info.quality);
    $("ddUse").hidden=kind==='bd';
    $("ddUse").disabled=!info.count||(kind==='qi'&&(S.realm>=TOP||S.qi>=ProgressiveCultivation.target(S)||!DanDao.dose(S,'qi').useful))||
      (kind==='heal'&&!S.hurt&&!S.demon);
    return;
  }
  $("ddUse").hidden=false;
  const info=advancedPillUse(kind);
  $("ddDoseInventory").textContent=r.name+' · Trong túi '+info.count+' viên';
  $("ddDoseDetails").textContent=info.preview;
  $("ddDoseStatus").textContent=info.reason||'Đã đủ điều kiện sử dụng';
  $("ddUse").disabled=!!info.reason;
  ddStats('ddDoseGrades',QUALITY_IDS.map((grade,i)=>[ITEM_QUALITY[grade],kind==='detox'?
    'Giảm '+DanDao.gradeEffect(r,i).detox+' độc':
    '+'+fmtDecimal(100*r.qi*DanDao.gradeEffect(r,i).boost)+'% thanh tu vi cơ sở · +'+DanDao.gradeEffect(r,i).toxin+' độc']));
}
$("ddUse").onclick=()=>{
  const kind=$("ddFormula").value;
  if(kind==='qi'||kind==='essence')eatPill(kind);
  else if(kind==='heal')healPill();
  else if(kind==='detox'&&!advancedPillUse(kind).reason)takeDetox();
  else return;
  render();save();
};
$("ddFormula").onchange=renderFormula;
$("ddCraft").onclick=()=>requestAlchemy($("ddFormula").value||'qi',true);
function requestAlchemy(kind,allowPreview=false){
  const quote=DanDao.quote(S,kind);
  const {r,mix,months,success,blast,odds}=quote;
  if(activeBatch||S.rolling||S.dead||fxBusy||pendingEncounter()||!r||!$("cf").hidden)return;
  const enoughLife=months<Seclusion.remainingLifeMonths(S);
  const ready=!!quote.max&&enoughLife;
  if(!ready&&!allowPreview)return;
  const chance=fmtPercent(success),requested=Math.min(10,Math.max(1,Number($("alchemyBatch").value)||1));
  const inventory=JSON.parse(JSON.stringify(S)),planned=[];
  for(let i=0;i<requested;i++){
    const turn=DanDao.quote(inventory,kind);
    if(!turn.max||!turn.mix)break;
    planned.push(turn.mix);
    if(!LinhDuoc.consumePlan(inventory,turn.mix))break;
  }
  const count=planned.length;
  const usage=new Map();
  let commonUsed=0;
  for(const turn of planned){
    commonUsed+=turn.genericUsed;
    for(const [lot,n] of turn.picks){
      const key=LinhDuoc.lotKey(lot);
      usage.set(key,(usage.get(key)||0)+n);
    }
  }
  const ingredients='Nguồn tiêu hao tối đa theo kho hiện tại: '+commonUsed+' linh thảo chung'+
    [...usage].map(([key,n])=>{const lot=(S.garden?.lots||[]).find(item=>LinhDuoc.lotKey(item)===key);
      return n+' '+LinhDuoc.byId.get(lot.id).name+' '+fmtNum(lot.age)+' năm '+QN[lot.q];}).map(x=>' · '+x).join('')+'.\n';
  const gradeText=odds.map((n,i)=>ITEM_QUALITY[QUALITY_IDS[i]]+' '+fmtPercent(n)).join(' · ');
  const forecast=(ready?"Lần đầu":"Ước tính mỗi lần")+" · "+chance+" thành công · "+fmtPercent(1-success)+" thất bại · Nổ lò "+fmtPercent(blast)+" khi thất bại. Nổ lò làm mất nguyên liệu, gây thương nhẹ và giảm tốc độ tu luyện.\n"
    +"Khi thành đan: "+gradeText+".\n"
    +(mix?.bonus?"Dược lực lần đầu: "+fmtDecimal(mix.potency)+" trung bình · +"+fmtDecimal(mix.bonus*100)+" điểm % thành công (tối đa 92%).\n":"");
  const text=ready?forecast+"Số lần: "+count+" · "+fmtNum(r.cost)+" linh thảo/lần\n"+ingredients
    +(r.ingredient?"Trong mỗi lần: "+DanDao.requirementText(r)+".\n":"")
    +"Nguyên liệu: "+fmtNum(count*r.cost)+" linh thảo · Hiện có "+fmtNum(S.herb)+"\n"
    +(count===1?"Thời gian: "+fmtT(months)+", kể cả khi thất bại.":"Thời gian: "+fmtT(months)+" cho lần đầu, tối đa "+fmtT(count*months)+" cho "+count+" lần.")
    +(requested>1?" Tỉ lệ và thời gian được tính lại từng lần. Tạm dừng khi gặp cơ duyên. Nổ lò hoặc cạn thọ nguyên sẽ kết thúc lô.":"")
    +(count<requested?" Chỉ đủ nguyên liệu đã chọn cho "+count+" lần.":"")
    +(count*months>=Seclusion.remainingLifeMonths(S)?" Có nguy cơ cạn thọ nguyên.":""):
    (quote.reason?quote.reason+"\n":"")+(!enoughLife?"Không đủ thọ nguyên cho một lần luyện.\n":"")+
    "\n"+forecast+"Linh thảo: "+fmtNum(S.herb)+" / "+fmtNum(r.cost)+" gốc cho mỗi lần.\n"+
    (r.ingredient?DanDao.requirementText(r)+".\n":"")+"Thời gian mỗi lần: "+fmtT(months)+".";
  const visual=recipeVisuals[kind]||recipeVisuals[kind==='detox'?'heal':'qi'];
  $("cf").style.setProperty("--recipe-art",'url("'+new URL(visual.art,document.baseURI).href+'")');
  $("cf").style.setProperty("--pill-aura",visual.aura);
  $("cf").dataset.motion=reducedEffects()?'reduced':'full';
  askConfirm(text,ready?()=>{
    if(requested>1)closeDanDao();
    alchemy(kind,count,requested>1);render();save();
  }:null,"Bắt đầu luyện đan",ready?"Để sau":"Đóng xem trước",(ready?"Luyện đan — ":"Xem trước luyện đan — ")+r.name);
}
$("bAlch").onclick=()=>requestAlchemy("qi");
$("bAlchH").onclick=()=>requestAlchemy("heal");
$("bAlchB").onclick=()=>requestAlchemy("bd");
$("ddRest").onclick=requestDetoxRest;
$("ddCount").onchange=()=>{$("alchemyBatch").value=$("ddCount").value};
$("ddOpen").onclick=()=>{
  if(S.rolling||S.dead||pendingEncounter()||activeBatch||fxBusy)return;
  $("ddCount").value=$("alchemyBatch").value||"1";
  $("ddPanel").hidden=false;renderDanDao();
  const motion=$("ddRoomMotion");
  if(!reducedEffects()){
    motion.src='img/cinema/jade-cauldron-awakening.gif';motion.hidden=false;
  }else motion.hidden=true;
};
function closeDanDao(){
  $("ddPanel").hidden=true;
  const motion=$("ddRoomMotion");motion.hidden=true;motion.removeAttribute('src');
  render();startAuto();
}
$("ddClose").onclick=closeDanDao;
$("reduceFx").addEventListener('change',()=>{
  if($("ddPanel").hidden)return;
  const motion=$("ddRoomMotion");
  if(reducedEffects()){motion.hidden=true;motion.removeAttribute('src')}
  else{motion.src='img/cinema/jade-cauldron-awakening.gif';motion.hidden=false}
});
$("bStone").onclick=()=>{useStone();render();save()};
$("bBreak").onclick=()=>{};
$("trialPrepare").onclick=()=>toggleSeclusion();
$("journeyRebirth").onclick=reborn;
function isResumableSave(saved){
  return !!(saved&&!saved.rolling&&!saved.dead&&saved.name?.trim());
}
function showMenu(){
  stopAuto();
  if(typeof closeSecondaryForDecision==='function')closeSecondaryForDecision();
  if(typeof clearTransientCharacterUI==='function')clearTransientCharacterUI();
  const saved=load();
  const playable=isResumableSave(saved);
  const slot=$("continueGame");
  slot.disabled=!playable;
  if(playable)$("savedPortrait").src=saved.gender==="male"?"img/dao-si.jpg":saved.gender==="female"?"img/nu-dao-si.jpg":"img/mountain-retreat-profile.webp";
  $("savedPortraitRecovery").hidden=!playable;
  $("savedPortraitRecovery").open=false;
  $("savedPortraitStatus").textContent="";
  $("saveInfo").textContent=playable?[saved.name,REALMS[saved.realm],"Kiếp "+saved.gen].join(" · "):"Chưa có nhân vật để tiếp tục";
  $("emptySlotText").textContent=unreadableSlot?"Bản lưu hiện có chưa thể đọc bằng phiên bản này.":"Chưa có nhân vật để tiếp tục";
  $("restoreBackup").hidden=!SaveManager.readBackup(importable);
  previewingNewLife=!!playable;
  S=saved&&(saved.rolling||saved.dead)?saved:newLife(0,1);
  if(previewingNewLife){
    const pending=SaveManager.readPendingAwakening();
    if(pending){const history=S.daoNghiep?.history||[];Object.assign(S,pending,{rolled:true});S.daoNghiep=DaoNghiep.fresh(S.root);S.daoNghiep.history=history}
  }
  if(S.rolling)S.gender=readGenderDraft()??S.gender;
  $("nameIn").value=S.name||"";
  ScreenManager.navigate(S.dead&&S.realm===TOP?'cultivation':'start',{force:true});
  render();
  if(S.dead&&!S.ascensionReviewed){S.deathShown=false;deathCard()}
}
for(const button of document.querySelectorAll('[data-saved-gender]'))button.onclick=()=>{
  const saved=load();
  if(!isResumableSave(saved)){showMenu();return}
  try{
    SaveManager.patchStored(sane,raw=>{raw.gender=button.dataset.savedGender});
    clearGenderDraft();
    if(S.rolled&&previewingNewLife)SaveManager.writePendingAwakening(S);
    showMenu();
  }catch(e){$("savedPortraitStatus").textContent="Chưa lưu được chân dung. Hãy thử lại."}
};
function requestStart(){
  if(S.rolling&&!S.rolled){toggleRoll();return}
  if(!S.rolling||$("rGo").disabled||!$("cf").hidden)return;
  const saved=previewingNewLife&&load();
  const begin=()=>{
    try{SaveManager.backupCurrent()}catch(e){$("saveRecoveryStatus").textContent='Chưa tạo được bản sao lưu; tiến trình cũ vẫn được giữ.';return}
    if(unreadableSlot)replacingUnreadableRaw=localStorage.getItem(KEY);
    unreadableSlot=false;previewingNewLife=false;
    if(startLife())SaveManager.clearPendingAwakening();
  };
  if(saved)askConfirm("Thay thế bản lưu của "+saved.name+" để bắt đầu từ kiếp 1?",begin,"Thay thế","Hủy");
  else if(unreadableSlot)askConfirm("Bản lưu hiện có chưa thể đọc. Thay thế bản lưu này để bắt đầu từ kiếp 1?",begin,"Thay thế","Hủy");
  else begin();
}
$("continueGame").onclick=()=>{
  const saved=load();
  if(!isResumableSave(saved)){showMenu();return}
  clearGenderDraft();
  previewingNewLife=false;
  SaveManager.clearPendingAwakening();
  S=saved;
  $("nameIn").value=S.name;
  ScreenManager.navigate('cultivation',{force:true});
  render();startAuto();
  if(typeof DaoNghiepUI!=='undefined')DaoNghiepUI.resume();
  if(typeof HTMLElement!=='undefined'&&typeof SeclusionUI!=='undefined'&&S.seclusion?.active){
    SeclusionUI.open();
    setTimeout(()=>{if(S.seclusion?.active&&ScreenManager.current()==='cultivation'&&!SeclusionUI.isOpen())SeclusionUI.open()},50);
  }
  if(typeof trackGameplayEntry==='function')trackGameplayEntry();
};
$("backToMenu").onclick=()=>{
  if(!save()){
    $("saveStatus").textContent="Chưa thể lưu";
    return;
  }
  $("gameSettings").open=false;
  $("saveStatus").textContent="";
  showMenu();
};
$("saveNow").onclick=()=>{$("saveStatus").textContent=save()?"Đã lưu":"Chưa thể lưu"};
function exportSave(){
  const raw=localStorage.getItem(KEY);
  if(raw===null){$("saveRecoveryStatus").textContent='Chưa có bản lưu để xuất.';return}
  const url=URL.createObjectURL(new Blob([raw],{type:'application/octet-stream'}));
  const link=document.createElement('a');
  link.href=url;link.download='tham-uyen-save-'+new Date().toISOString().slice(0,10)+'.save';
  document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  $("saveRecoveryStatus").textContent='Đã xuất bản lưu. Hãy giữ tệp ở nơi an toàn.';
}
$("exportSave").onclick=$("exportSaveSettings").onclick=exportSave;
$("restoreBackup").onclick=()=>{
  const backup=SaveManager.readBackup(importable);
  if(!backup){$("saveRecoveryStatus").textContent='Bản sao lưu không hợp lệ hoặc không còn.';return}
  const expectedRaw=localStorage.getItem(KEY);
  askConfirm('Khôi phục bản sao lưu'+(backup.name?' của '+backup.name:'')+'? Bản hiện tại sẽ được giữ riêng trong trình duyệt.',()=>{
    try{SaveManager.restoreBackup(importable,expectedRaw);unreadableSlot=false;replacingUnreadableRaw=null;showMenu();
      $("saveRecoveryStatus").textContent='Đã khôi phục bản sao lưu. Bản trước vẫn được giữ riêng.'}
    catch(e){$("saveRecoveryStatus").textContent='Chưa khôi phục được; bản hiện tại được giữ nguyên.'}
  },'Khôi phục','Hủy');
};
$("importSave").onchange=async event=>{
  const file=event.target.files?.[0];event.target.value='';
  if(!file)return;
  if(file.size>1048576){$("saveRecoveryStatus").textContent='Tệp quá lớn (tối đa 1 MB).';return}
  let text,parsed;
  try{text=await file.text();parsed=JSON.parse(text)}
  catch(e){$("saveRecoveryStatus").textContent='Tệp không đọc được hoặc không đúng định dạng bản lưu. Tiến trình hiện tại được giữ nguyên.';return}
  if(!sane(parsed)||typeof parsed?.name!=='string'||!parsed.name.trim()){
    const reason=parsed?.saveSchemaVersion!==undefined&&![1,2].includes(parsed.saveSchemaVersion)?
      'Phiên bản bản lưu này chưa được hỗ trợ.':typeof parsed?.name!=='string'||!parsed.name.trim()||parsed.name.length>20?
      'Danh xưng trong bản lưu không hợp lệ (1–20 ký tự).':'Cấu trúc hoặc dữ liệu bản lưu không hợp lệ.';
    $("saveRecoveryStatus").textContent=reason+' Tiến trình hiện tại được giữ nguyên.';
    return;
  }
  try{SaveManager.inspectImport(text,importable)}
  catch(e){$("saveRecoveryStatus").textContent=(e.message||'Bản lưu không thể đọc được')+'. Tiến trình hiện tại được giữ nguyên.';return}
  const expectedRaw=localStorage.getItem(KEY);
  const install=()=>{
    try{SaveManager.importSave(text,importable,expectedRaw);unreadableSlot=false;replacingUnreadableRaw=null;showMenu();
      $("saveRecoveryStatus").textContent=expectedRaw===null?'Đã nhập bản lưu.':'Đã nhập bản lưu; bản trước được giữ làm bản sao lưu.'}
    catch(e){$("saveRecoveryStatus").textContent='Chưa nhập được bản lưu. Tiến trình hiện tại được giữ nguyên.'}
  };
  if(expectedRaw!==null)askConfirm('Nhập bản lưu của '+parsed.name+'? Bản hiện tại sẽ được sao lưu trước khi thay thế.',install,'Nhập bản lưu','Hủy');
  else install();
};
let gardenOpen=false,journalOpen=false;
let readerFilter,readerOffset=0,inlineOffset=0;
function syncReader(){
  const artifactHistory=S.daoNghiep?.history||[];
  $("journalArtifactHistory").hidden=!artifactHistory.length;
  $("journalArtifactHistoryList").replaceChildren(...artifactHistory.map(entry=>{
    const item=document.createElement('li');item.textContent='Kiếp '+entry.gen+' · '+entry.name;return item;
  }));
  const host=$("readerFilters");
  if(!host.firstChild){
    const filters=document.querySelector(".journal-toolbar fieldset").cloneNode(true);
    for(const input of filters.querySelectorAll("input")){
      const original=$(input.id);
      input.name="reader-filter";
      input.removeAttribute("id");
      input.onchange=()=>{original.checked=true;original.onchange();syncReader()};
    }
    host.append(filters);
  }
  const originals=document.querySelectorAll(".journal-toolbar input");
  host.querySelectorAll("input").forEach((input,i)=>{input.checked=originals[i].checked});
  const reader=$("readerLog"),sameFilter=readerFilter===journalFilter;
  const live=journalOpen&&!$("journalDialog").hidden&&journalHostEntries.has(reader);
  replaceJournalRows(reader,journalEntries(),false,!!live&&sameFilter);
  if(!live)reader.scrollTop=sameFilter?readerOffset:0;
  readerFilter=journalFilter;
}
$("expandJournal").onclick=()=>{
  if(journalOpen)return;
  journalOpen=true;
  inlineOffset=$("log").scrollTop;
  if(readerFilter===undefined){readerFilter=journalFilter;readerOffset=inlineOffset}
  $("journalDialog").hidden=false;
  syncReader();
  $("expandJournal").setAttribute("aria-expanded","true");
};
function closeJournal(){
  if(!journalOpen)return;
  readerOffset=$("readerLog").scrollTop;
  journalOpen=false;
  journalFilter='all';$('journalAll').checked=true;
  $("journalDialog").hidden=true;
  $("log").scrollTop=inlineOffset;
  $("expandJournal").setAttribute("aria-expanded","false");
  render();startAuto();
}
$("closeJournal").onclick=closeJournal;
for(const [id,kind] of [["journalAll","all"],["journalProgress","g"],["journalNotes","y"],["journalRisks","b"]]){
  $(id).onchange=()=>{
    if(!$(id).checked)return;
    journalFilter=kind;
    renderJournal();
  };
}
$("verBadge").textContent=APP_VERSION;
ScreenManager.configure({
  canNavigate:(_from,to)=>to!=='start'&&(!S?.seclusion?.active||to==='cultivation')&&!!S&&!S.rolling&&!pendingEncounter()&&!fxBusy&&!gardenOpen&&!journalOpen&&!bagOpen&&!tribuOn&&
    (typeof activeBatch==='undefined'||!activeBatch),
  leave:()=>stopAuto(),
  enter:to=>{if(to==='cultivation')setTimeout(startAuto,0)}
});
addEventListener("pagehide",()=>{try{save()}finally{SaveManager.relinquishWriter()}});
document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});
showMenu();
if(SaveManager.supportsWriterLock()){
  SaveManager.claimWriter().then(async firstClaim=>{
      let acquired=firstClaim;
      // A reload may start the next document before the old page's Web Lock
      // has been released. Retry briefly, then show the existing conflict UI.
      for(const delay of [100,250,500,1000]){
        if(acquired)break;
        await new Promise(resolve=>setTimeout(resolve,delay));
        acquired=await SaveManager.claimWriter();
      }
      const finish=()=>{
        if(!acquired){blockStaleSession('occupied');return}
        if(saveConflict)clearSaveConflict();
      };
      // Wait until the document is ready before resolving the writer state.
      if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',finish,{once:true});
      else finish();
  });
}
else if(typeof navigator!=='undefined')blockStaleSession('unsupported');
