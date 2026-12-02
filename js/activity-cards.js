// ===== THẺ ẢNH CHO BẾ QUAN VÀ THÁM HIỂM =====
// Hành động xảy ra trước, thẻ ảnh chỉ hiện kết quả (không tính lại, nên không nhân đôi phần thưởng).
function monthsUntilFull(months,activity){
  const max=need();
  // Stop at the first whole month that fills the bar, including any partial-duration bonus.
  let low=1,high=months;
  while(low<high){
    const mid=Math.floor((low+high)/2);
    if(S.qi+cultivationGain(mid,activity)>=max)high=mid;
    else low=mid+1;
  }
  return low;
}
function bequan(months){
  months=months||12;
  if(S.dead||fxBusy||S.realm>=TOP)return;
  const q0=S.qi,m0=S.m,max=need(),demonBefore=S.demon||0;
  if(S.qi>=max)return;
  cult(monthsUntilFull(months,'quan'),'quan');
  const spent=S.m-m0;
  const delta=S.qi-q0;
  const summary='Bế quan '+fmtT(spent)+' · tu vi '+fmtNum(q0)+' → '+fmtNum(S.qi)+' ('+(delta>=0?'+':'−')+fmtQiAmount(Math.abs(delta))+').';
  say(summary,'g','cultivation');save();
  if(S.dead){render();return}
  const lines=[summary,'Giới hạn cảnh giới: '+fmtNum(max)+(S.qi>=max?' (viên mãn)':'')];
  if(demonBefore>(S.demon||0))lines.push('Đã hóa giải '+(demonBefore-(S.demon||0))+' tầng tâm ma. Số lần thất bại tại cảnh giới này: '+S.fails+'/3.');
  if(S.demon>0)lines.push('Tĩnh dưỡng tâm ma: '+fmtDecimal((S.restM||0)/12)+'/10 năm cho tầng tiếp theo.');
  travelResult({img:'bequan',card:false,glow:'120,200,255',title:'Bế Quan Tu Luyện',lines});
}
function travelResult(card){
  if(!reducedEffects()){fxCard(card);return}
  announceActivity(card.title+' · '+card.lines.join(' · '));
  render();startAuto();
}
function thamhiem(requested=1){
  if(S.dead||S.rolling||fxBusy||pendingEncounter())return;
  if(activeBatch)return;
  if(requested===5||requested===10){beginBatch('explore',requested);return}
  const first=S.log[0],month=S.m;
  explore();save();
  if(S.dead){render();return}
  const lines=[];
  for(const entry of S.log){if(entry===first)break;lines.push(entry.t)}
  lines.reverse();lines.unshift('Đã đi 1/1 lượt · '+fmtT(S.m-month));
  travelResult({img:'thamhiem',title:'Thám Hiểm Bí Cảnh',lines});
}

// Only completed actions are saved. Leaving the page abandons unspent turns.
let activeBatch=null;

function beginBatch(kind,total){
  if(activeBatch||fxBusy||S.rolling||S.dead||pendingEncounter())return;
  const trip=kind==='explore';
  stopAuto();
  const b=activeBatch={kind,total,trip,done:0,wins:0,pills:0,spent:0,
    month:S.m,stone:S.stone,herbs:S.herb,qi:S.qi,phase:'running',reason:'',timer:null,owner:S};
  $('batchDialog').dataset.activity=trip?'travel':'alchemy';
  $('batchDialog').dataset.motion=reducedEffects()?'reduced':'full';
  $('batchTitle').textContent=trip?'Chuyến ngoại du':'Luyện '+(kind==='bd'?BDAN[S.realm]:DAN[kind].n);
  $('batchLog').replaceChildren();
  $('batchEnd').onclick=()=>{
    if(activeBatch!==b)return;
    if(b.phase==='finished'){closeBatch(b);startAuto();return}
    finishBatch(b,'Đã kết thúc theo lựa chọn của ngươi.');syncBatch();
  };
  $('batchNext').onclick=()=>{
    if(activeBatch!==b||b.phase!=='paused'||pendingEncounter()||fxBusy)return;
    b.phase='running';b.reason='';syncBatch();scheduleBatch(b);
  };
  syncBatch();
  if(!reducedEffects())$('batchDialog').querySelector('header').animate(
    [{opacity:.4,backgroundPosition:'center 45%'},{opacity:1,backgroundPosition:'center 50%'}],{duration:650});
  scheduleBatch(b);
}
function closeBatch(b){
  clearTimeout(b.timer);activeBatch=null;$('batchDialog').hidden=true;$('evBatch').hidden=true;
}
function finishBatch(b,reason){
  clearTimeout(b.timer);b.timer=null;b.phase='finished';b.reason=reason;
}
function scheduleBatch(b){
  if(activeBatch!==b||b.timer!==null||b.phase!=='running')return;
  b.timer=setTimeout(()=>{b.timer=null;stepBatch(b)},reducedEffects()?35:310);
}
function stepBatch(b){
  if(activeBatch!==b||b.phase!=='running')return;
  if(S!==b.owner||S.dead){closeBatch(b);return}
  if(pendingEncounter()){b.phase='encounter';render();return}
  const duration=b.trip?3:2,cost=b.trip?0:alchCost(b.kind);
  if(S.m+duration>=S.life*12||S.herb<cost){
    finishBatch(b,S.herb<cost?'Không đủ linh thảo cho mẻ tiếp theo.':'Không đủ thọ nguyên cho lượt tiếp theo.');
    syncBatch();return;
  }
  const prior=S.log[0],month=S.m;
  let message,boom=false,danger=false;
  if(b.trip){
    explore();
    const notes=[];
    for(const entry of S.log){
      if(entry===prior)break;
      notes.push(entry.t);
      if(entry.c==='b'||entry.kind==='injury')danger=true;
    }
    danger=danger||S.m-month>3;
    message=notes.reverse().join(' ')||(pendingEncounter()?'Gặp cơ duyên.':'Bình an trở về.');
  }else{
    const result=alchemyOnce(b.kind);
    b.spent+=cost;b.pills+=result.produced;
    if(result.produced)b.wins++;
    boom=!!result.res.boom;
    message=result.produced?'Thành công · '+result.produced+' viên':boom?'Nổ lò':'Đan không thành';
  }
  b.done++;
  const row=document.createElement('li');row.textContent=message;$('batchLog').append(row);
  save();
  if(S.dead){closeBatch(b);render();return}
  if(boom)finishBatch(b,'Nổ lò. Đã dừng luyện đan.');
  else if(pendingEncounter())b.phase='encounter';
  else if(b.done===b.total)finishBatch(b,'Đã hoàn thành.');
  else if(danger){b.phase='paused';b.reason='Gặp nguy hiểm. Có thể trở về hoặc tiếp tục.'}
  render();scheduleBatch(b);
}
function syncBatch(){
  const b=activeBatch;if(!b)return;
  if(S!==b.owner||S.dead){closeBatch(b);return}
  const pending=pendingEncounter(),dialog=$('batchDialog');
  const unit=b.trip?'lượt':'mẻ',progress=b.done+'/'+b.total+' '+unit;
  $('evBatch').hidden=!pending;
  if(pending)$('evBatch').textContent='Tiến trình '+progress+' · Hãy giải quyết cơ duyên.';
  dialog.hidden=!!pending||fxBusy;
  if(dialog.hidden)return;
  if(b.phase==='encounter'){
    if(b.done===b.total)finishBatch(b,'Đã hoàn thành.');
    else{b.phase='paused';b.reason='Đã xử lý cơ duyên. Tiếp tục phần còn lại?'}
  }
  $('batchProgress').textContent='Tiến trình · '+progress;
  $('batchMeter').max=b.total;$('batchMeter').value=b.done;
  const delta=n=>(n>0?'+':'')+fmtDecimal(n);
  $('batchTotals').textContent=(b.trip?
    'Linh thạch '+delta(S.stone-b.stone)+' · Linh thảo '+delta(S.herb-b.herbs)+' · Tu vi '+delta(S.qi-b.qi):
    'Thành công '+b.wins+' · Thất bại '+(b.done-b.wins)+' · Thu '+b.pills+' viên · Đã dùng '+b.spent+' linh thảo')+
    ' · '+fmtT(S.m-b.month);
  $('batchStatus').textContent=b.reason;
  $('batchEnd').textContent=b.phase==='finished'?'Xác nhận':'Kết thúc';
  $('batchNext').hidden=b.phase!=='paused';$('batchNext').textContent='Tiếp tục '+(b.total-b.done)+' '+unit;
}
