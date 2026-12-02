// ===== KHUNG HIỆU ỨNG + MÀN HÌNH KẾT QUẢ DÙNG CHUNG =====
// fxShow(art,caps,res): chạy hiệu ứng nhiều giai đoạn rồi hiện kết quả (thúc linh thảo, luyện đan).
// fxCard(res): hiện thẳng một thẻ kết quả (đột phá, bí cảnh...).
// res = {img:'khóa trong IMG', card:true nếu ảnh đã có chữ, glow:'r,g,b', filter, title, lines:[...], bad, boom}
let fxBusy=false,fxOnClose=null;
function reducedEffects(){
  return $("reduceFx").checked||window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
}
let activityToastTimer;
function announceActivity(message){
  const toast=$('activityToast');
  clearTimeout(activityToastTimer);
  toast.textContent=message;
  activityToastTimer=setTimeout(()=>{toast.textContent=''},4500);
}
function fxShow(ending,caps,res,pillArt,gardenScene){
  fxBusy=true;stopAuto();
  const overlay=$('fx'),skip=$('fxskip'),stage=$('fxart');
  overlay.hidden=false;overlay.className=gardenScene?'garden-cinematic':'';$('fxres').hidden=true;
  const garden=ending==='garden';
  const layer=name=>'<img class="cin-'+name+'" src="img/cinema/'+name+'.webp" alt="">';
  const pill=pillArt?'<span class="cin-pill"><img src="'+pillArt+'" alt=""></span>':'';
  const particles=Array.from({length:14},(_,i)=>'<i class="cin-spark" style="--a:'+i*26+'deg;--n:'+i+'"></i>').join('');
  const action=gardenScene?.action;
  const herb=gardenScene?'<img class="cin-herb" src="'+gardenScene.art+'" alt="" style="--growth-from:'+gardenScene.from+';--growth-to:'+gardenScene.to+'">':layer('herb');
  const gardenLayers=action==='sowing'?'<img class="cin-seed" src="img/mysterySeed.png" alt="">':
    herb+(action==='harvesting'?'':layer('gourd')+'<i class="cin-drop"></i>');
  stage.innerHTML='<div aria-hidden="true" class="cine '+(garden?'garden':'forge')+'" data-ending="'+ending+'"'+
    (action?' data-action="'+action+'"':'')+'><div class="cin-camera">'+
    (garden?gardenLayers:'<div class="cin-fire"></div>'+layer('furnace')+layer('lid')+layer('herb')+pill+'<i class="cin-smoke"></i>')+
    particles+'</div></div>';
  $('fxcap').hidden=false;$('fxcap').textContent=caps[0];
  skip.hidden=false;skip.focus();
  let i=0;
  const timer=setInterval(()=>{
    if(++i===caps.length)finish();
    else $('fxcap').textContent=caps[i];
  },4000/caps.length);
  function finish(){
    if(skip.hidden)return;
    clearInterval(timer);skip.hidden=true;skip.onclick=null;
    fxResult(res,ending);$('fxok').focus();
  }
  skip.onclick=finish;
}
function fxCard(res){
  fxBusy=true;stopAuto();
  $('fx').hidden=false;$('fx').className='';$('fxart').innerHTML='';$('fxcap').hidden=true;
  fxResult(res);
  $('fx').classList.toggle('reincarnation',!!S.dead);
}
const FX_TITLES={dpOk:'Đột Phá Thành Công',dpFail:'Đột Phá Thất Bại',bequan:'Bế Quan Tu Luyện',thamhiem:'Thám Hiểm Bí Cảnh'};
const resultTiers={dpOk:'major',dpFail:'major',kyngo:'significant',bicanh:'major',ok:'significant',herb:'significant'};
function fxResult(r,endingPlayed){
  $('fx').dataset.tier=r.presentation||resultTiers[r.img]||'standard';
  $('fxcap').hidden=true;$('fxart').innerHTML='';$('fxres').hidden=false;
  const noTextImg=r.img in FX_TITLES;
  const title=r.title||(noTextImg?FX_TITLES[r.img]:'');
  const im=$('fxim');
  im.hidden=!IMG[r.img];
  im.onerror=()=>{im.hidden=true};
  if(IMG[r.img])im.src=IMG[r.img];
  else im.removeAttribute('src');
  im.className=r.card&&!noTextImg?'card':'';im.style.filter='none';
  im.style.setProperty('--g',r.glow||'168,129,46');
  const caption=title||(r.img==='kyngo'?'Thu hoạch kỳ ngộ':'');
  $('fxt').hidden=!caption;$('fxt').textContent=caption;$('fxt').className=r.bad?'bad':'';
  const lines=[...(r.lines||[])];
  if(!S.dead&&(S.ev!=null||EventEngine.isEnabled()&&EventEngine.hasPending(S))){
    lines.push('Có cơ duyên đang chờ ngươi.');
  }
  $('fxl').textContent=lines.join('\n');
  $('fxok').textContent=r.okText||'Tiếp tục';fxOnClose=r.onClose||null;
  if(r.boom&&!['burst','ash'].includes(endingPlayed)&&!reducedEffects())$('fx').classList.add('shake');
  render();
}
function fxClose(){
  const cb=fxOnClose;fxOnClose=null;
  $('fx').hidden=true;$('fx').className='';fxBusy=false;
  if(cb)cb();
  render();save();startAuto();
  if(S.dead)deathCard();
}
// Màn hình Luân Hồi: hiện khi nhân vật chết (tọa hóa, hết thọ nguyên) hoặc phi thăng. Đóng thẻ = chuyển thế sang kiếp sau.
function deathCard(){
  if(!S.dead||S.deathShown||fxBusy||(typeof tribuOn!=='undefined'&&tribuOn))return;
  S.deathShown=true;
  const asc=S.realm>=TOP;
  const isTmDeath=!!(S.dmsg&&S.dmsg.indexOf('tâm ma')>=0);
  fxCard({img:asc?null:(isTmDeath?'dpFail':'bequan'),card:false,bad:!asc,glow:asc?'255,215,120':'255,70,60',title:asc?'Phi Thăng Tiên Giới':'Đạo Lộ Kết Thúc',okText:asc?'Xem lại hành trình':'Chuyển thế luân hồi',onClose:asc?reviewAscension:reborn,
    lines:[S.dmsg||'',asc?'':'Cảnh giới đạt được: '+REALMS[S.realm],'Kiếp thứ '+fmtNum(S.gen)+' · '+fmtNum(age())+' tuổi',asc?'Thời gian tu hành đã ghi nhận: '+fmtT((S.previousMonths||0)+S.m-192):'',asc?'Đột phá thất bại đã ghi nhận: '+fmtNum(S.totalFailures||0)+' · Phi thăng: '+fmtNum(S.ascensions||1):'','Đạo Duyên nhận được: +'+fmtNum(S.pts||0)+' (tổng: '+fmtNum(S.legacy)+')','Mỗi điểm Đạo Duyên tăng 5% tốc độ tu luyện ở kiếp sau.'].filter(Boolean)});
}
function reviewAscension(){
  S.ascensionReviewed=true;
  setTimeout(()=>$("journeySummary").focus(),0);
}
