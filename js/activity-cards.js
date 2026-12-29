// ===== THẺ ẢNH CHO BẾ QUAN VÀ THÁM HIỂM =====
// Hành động xảy ra trước, thẻ ảnh chỉ hiện kết quả (không tính lại, nên không nhân đôi phần thưởng).
function monthsUntilFull(months,activity){
  const max=ProgressiveCultivation.target(S);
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
  if(S.qi<max&&demonBefore===(S.demon||0)){
    announceActivity(summary);render();startAuto();return;
  }
  travelResult({img:'bequan',card:false,glow:'120,200,255',title:'Bế Quan Tu Luyện',lines},summary);
}
function travelResult(card,summary){
  if(!reducedEffects()){fxCard(card);return}
  fxTransientCard(card,document.getElementById('bExp'));
}
function thamhiem(requested=1){
  if(S.dead||S.rolling||fxBusy||pendingEncounter())return;
  if(activeBatch)return;
  if(requested===5||requested===10){beginBatch('explore',requested);return}
  const first=S.log[0],month=S.m;
  explore();save();
  if(S.dead){render();return}
  const lines=journalSince(first).map(entry=>entry.t);
  lines.unshift('Đã đi 1/1 lượt · '+fmtT(S.m-month));
  travelResult({img:'thamhiem',title:'Ngoại du',lines});
}

// Completed turns are saved individually. A reload explicitly reports unspent turns.
let activeBatch=null;

function beginBatch(kind,total){
  if(activeBatch||fxBusy||S.rolling||S.dead||pendingEncounter())return;
  const trip=kind==='explore',unit=trip?'lượt':'lần';
  stopAuto();
  const b=activeBatch={kind,total,trip,unit,done:0,wins:0,pills:0,spent:0,
    month:S.m,stone:S.stone,herbs:S.herb,qi:S.qi,phase:'running',reason:'',
    timer:null,owner:S,reduced:reducedEffects(),encounterRow:null,scrollLog:false};
  S.batchPending={kind,total,done:0};
  const dialog=$('batchDialog');
  dialog.dataset.activity=trip?'travel':'alchemy';
  dialog.dataset.motion=b.reduced?'reduced':'full';
  $('batchTitle').textContent=trip?'Ngoại du · '+total+' lượt':'Luyện '+DanDao.recipe(S,kind).name;
  $('batchLog').replaceChildren();
  $('batchEnd').onclick=()=>{
    if(activeBatch!==b)return;
    if(b.phase==='finished'){closeBatch(b);render();startAuto();return}
    S.paused=true;
    delete S.batchPending;
    const saved=save();
    finishBatch(b,'Đã kết thúc sớm. '+(saved?'Tiến độ đã được lưu.':'Không thể ghi bản lưu.'));
    render();
  };
  $('batchNext').onclick=()=>{
    if(activeBatch!==b||b.phase!=='paused'||pendingEncounter()||fxBusy)return;
    b.phase='running';b.reason='';syncBatch();scheduleBatch(b);
  };
  syncBatch();
  if(!b.reduced)$('batchTitle').animate([{opacity:.65},{opacity:1}],{duration:450});
  scheduleBatch(b);
}
function closeBatch(b){
  clearTimeout(b.timer);activeBatch=null;$('batchDialog').hidden=true;
  $('evBatch').hidden=true;$('evBatch').textContent='';
  if(S===b.owner){delete S.batchPending;if(freshSession())save()}
}
function finishBatch(b,reason){
  clearTimeout(b.timer);b.timer=null;b.phase='finished';b.reason=reason;
}
function scheduleBatch(b){
  if(b.reduced){
    while(activeBatch===b&&b.phase==='running')stepBatch(b);
    return;
  }
  if(activeBatch!==b||b.timer!==null||b.phase!=='running')return;
  b.timer=setTimeout(()=>{
    b.timer=null;
    stepBatch(b);
    scheduleBatch(b);
  },310);
}
function batchEncounterTitle(){
  return S.ev!=null?EV[S.ev].title:EventEngine.get(S.ee?.pending)?.title||'Cơ duyên';
}
function recordBatchEncounter(choice,prior){
  const b=activeBatch;
  if(!b||S!==b.owner||!b.encounterRow)return;
  const outcome=journalSince(prior).map(entry=>entry.t).join(' ');
  const {text,time,start}=b.encounterRow;
  const result=document.createElement('span');
  result.className='batch-encounter-result';
  result.textContent=choice+(outcome?' — '+outcome:'.');
  text.append(result);
  time.textContent='Tháng '+fmtDecimal(Math.max(1,Number(start)))+'–'+fmtDecimal(Math.max(1,S.m-b.month));
  b.encounterRow=null;
  b.scrollLog=true;
}
function appendBatchRow(b,month,message,state){
  const row=document.createElement('li'),time=document.createElement('small'),text=document.createElement('span');
  const start=fmtDecimal(Math.max(1,month-b.month+1)),end=fmtDecimal(Math.max(1,S.m-b.month));
  time.textContent='Tháng '+start+'–'+end;
  text.textContent=message;
  row.dataset.state=state;
  row.append(time,text);
  $('batchLog').append(row);
  b.scrollLog=true;
  return {text,time,start};
}
function stepBatch(b){
  if(activeBatch!==b||b.phase!=='running')return;
  if(!freshSession())return;
  if(S!==b.owner||S.dead){closeBatch(b);return}
  if(pendingEncounter()){b.phase='encounter';render();return}
  const quote=b.trip?null:DanDao.quote(S,b.kind);
  const duration=b.trip?3:quote.months;
  if((quote&&!quote.max)||S.m+duration>=S.life*12){
    finishBatch(b,quote&&!quote.max?'Không đủ linh thảo cho lần luyện tiếp theo. '+quote.reason:'Không đủ thọ nguyên cho '+b.unit+' tiếp theo.');
    syncBatch();return;
  }
  const prior=S.log[0],month=S.m;
  let message,boom=false,danger=false;
  if(b.trip){
    const outcomes=explore();
    danger=S.m-month>duration||journalSince(prior).some(entry=>entry.c==='b'||entry.kind==='injury');
    message=outcomes.map(entry=>entry.t).join(' ');
  }else{
    const result=alchemyOnce(b.kind,quote);
    b.spent+=result.cost;b.pills+=result.produced;
    if(result.produced)b.wins++;
    boom=!!result.res.boom;
    message=result.produced?'Thành công · '+result.produced+' viên · '+ITEM_QUALITY[result.grade]:boom?'Nổ lò · Bị thương nhẹ':'Đan không thành';
  }
  const pending=pendingEncounter();
  if(pending)message=[message,'Cơ duyên · '+batchEncounterTitle()].filter(Boolean).join(' ');
  b.done++;
  S.batchPending={kind:b.kind,total:b.total,done:b.done};
  const row=appendBatchRow(b,month,message||(danger?'Gặp nguy hiểm trên đường.':'Bình an trở về.'),pending||danger||boom?'interrupted':'');
  if(pending)b.encounterRow=row;
  save();
  if(S.dead){closeBatch(b);render();return}
  if(boom)finishBatch(b,'Nổ lò. Đã dừng luyện đan.');
  else if(pending)b.phase='encounter';
  else if(b.done===b.total)finishBatch(b,'Đã hoàn thành.');
  else if(danger){b.phase='paused';b.reason='Gặp nguy hiểm. Chọn tiếp tục hoặc kết thúc chuyến đi.'}
  render();
}
function renderBatchTotals(b){
  const delta=n=>(n>0?'+':'')+fmtDecimal(n);
  $('batchOutcomes').hidden=b.trip||b.done===0;
  if(!b.trip&&b.done){
    const wins=Math.round(b.wins/b.done*100);
    $('batchWin').textContent=b.wins+' lần · '+wins+'%';
    $('batchLoss').textContent=(b.done-b.wins)+' lần · '+(100-wins)+'%';
    $('batchRatio').value=b.wins;
    $('batchRatio').max=b.done;
  }
  const metrics=b.trip?
    [['Linh thạch',delta(S.stone-b.stone)],['Linh thảo',delta(S.herb-b.herbs)],['Tu vi',delta(S.qi-b.qi)]]:
    [['Đan thu được',fmtNum(b.pills)+' viên'],['Linh thảo tiêu hao',fmtNum(b.spent)+' gốc']];
  metrics.push(['Thời gian',fmtDecimal(S.m-b.month)+' tháng']);
  const items=metrics.map(([label,value])=>{
    const item=document.createElement('div'),term=document.createElement('dt'),amount=document.createElement('dd');
    term.textContent=label;amount.textContent=value;item.append(term,amount);
    return item;
  });
  $('batchTotals').replaceChildren(...items);
}
function syncBatch(){
  const b=activeBatch;
  if(!b){
    const pending=S?.batchPending;
    if(pending&&pending.done<pending.total){
      const notice=(pending.kind==='explore'?'Ngoại du':'Luyện đan')+' '+pending.done+'/'+pending.total+
        ' đã dừng khi tải lại; còn '+(pending.total-pending.done)+' lượt chưa thực hiện.';
      if(pendingEncounter()){$('evBatch').hidden=false;$('evBatch').textContent=notice}
      else{$('evBatch').hidden=true;say(notice,'y','cultivation');announceActivity(notice);delete S.batchPending;save()}
    }
    return;
  }
  if(S!==b.owner||S.dead){closeBatch(b);return}
  const pending=pendingEncounter(),dialog=$('batchDialog');
  const progress=b.done+'/'+b.total+' '+b.unit;
  $('evBatch').hidden=!pending;
  $('evBatch').textContent=pending?(b.trip?'Ngoại du':'Luyện đan')+' · '+progress+' · Tạm dừng để xử lý cơ duyên':'';
  dialog.hidden=!!pending||fxBusy;
  if(dialog.hidden)return;
  if(b.phase==='encounter'){
    b.encounterRow=null;
    if(b.done===b.total)finishBatch(b,'Đã hoàn thành.');
    else{b.phase='paused';b.reason='Đã xử lý cơ duyên. Chọn tiếp tục hoặc kết thúc lô.'}
  }
  dialog.dataset.phase=b.phase;
  dialog.dataset.outcome=b.trip||!b.done?'':b.reason.startsWith('Nổ lò')?'burst':b.wins===b.done?'pill':b.wins?'mixed':'ash';
  $('batchProgress').textContent=(b.phase==='paused'?'Tạm dừng · ':b.phase==='finished'?'Đã thực hiện · ':'Tiến trình · ')+progress;
  $('batchPercent').textContent=Math.round(b.done/b.total*100)+'%';
  $('batchMeter').max=b.total;$('batchMeter').value=b.done;
  renderBatchTotals(b);
  $('batchLog').hidden=b.done===0;
  $('batchStatus').hidden=!b.reason;
  $('batchStatus').textContent=b.reason;
  $('batchEnd').textContent=b.phase==='finished'?'Xác nhận':b.phase==='running'?'Dừng sớm':'Kết thúc';
  $('batchEnd').className=b.phase==='finished'?'main':'';
  $('batchNext').hidden=b.phase!=='paused';$('batchNext').textContent='Tiếp tục '+(b.total-b.done)+' '+b.unit;
  if(b.scrollLog){
    const log=$('batchLog');
    log.scrollTop=log.scrollHeight;
    b.scrollLog=false;
  }
}
