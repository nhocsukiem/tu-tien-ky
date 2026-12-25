// ===== KHUNG HIỆU ỨNG + MÀN HÌNH KẾT QUẢ DÙNG CHUNG =====
// fxShow(ending,caps,res,options): chạy hoạt cảnh rồi hiện kết quả.
// fxCard(res): hiện thẳng một thẻ kết quả (đột phá, bí cảnh...).
// res = {img:'khóa trong IMG', card:true nếu ảnh đã có chữ, glow:'r,g,b', filter, title, lines:[...], bad, boom}
let fxBusy=false,fxOnClose=null,fxTransient=null;
function reducedEffects(){
  return $("reduceFx").checked||window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
}
let activityToastTimer;
function announceActivity(message){
  if(!message||!S)return;
  if(S.log?.[0]?.t!==message){
    say(message,'','activity');
  }
  renderJournal();
}
function fxShow(ending,caps,res,{pillArt,gardenScene,grade}={}){
  fxBusy=true;stopAuto();
  const overlay=$('fx'),skip=$('fxskip'),stage=$('fxart');
  overlay.hidden=false;overlay.className=gardenScene?'garden-cinematic':'';$('fxres').hidden=true;
  const garden=ending==='garden';
  const layer=name=>'<img class="cin-'+name+'" src="img/cinema/'+name+'.webp" alt="">';
  const pill=pillArt?'<span class="cin-pill"><img src="'+pillArt+'" alt=""></span>':'';
  const particles=Array.from({length:14},(_,i)=>'<i class="cin-spark" style="--a:'+i*26+'deg;--n:'+i+'"></i>').join('');
  const action=gardenScene?.action;
  let layers;
  if(action==='sowing'){
    layers='<img class="cin-seed" src="'+GARDEN_SEED_ART+'" alt=""><i class="cin-fill"></i><i class="cin-breath"></i>';
  }else if(gardenScene){
    const {before,after,from,to}=gardenScene;
    const changed=after&&before!==after;
    const herb=(art,cls)=>'<img class="cin-herb '+cls+'" src="'+art+'" alt="" style="--growth-from:'+from+';--growth-to:'+to+'">';
    layers='<i class="cin-ground-shadow"></i>'+herb(before,changed?'cin-growth-before':'');
    if(changed)layers+=herb(after,'cin-growth-after');
    if(action==='nurturing')layers+=layer('gourd')+'<i class="cin-drop"></i><i class="cin-wet-soil"></i>';
    else layers+='<i class="cin-harvest-soil"></i>';
  }else if(ending==='forage'){
    layers='<i class="cin-forage-dust"></i>';
  }else{
    const flames=Array.from({length:5},(_,i)=>'<i class="cin-flame" style="--f:'+i+'"></i>').join('');
    const embers=[['33','43'],['39','34'],['45','54'],['51','29'],['57','51'],['63','37'],['69','47'],['42','42'],['60','43']]
      .map(([x,y],i)=>'<i class="cin-ember" style="--x:'+x+'%;--y:'+y+'%;--n:'+i+'"></i>').join('');
    layers='<i class="cin-shadow"></i><i class="cin-aura"></i><i class="cin-ring cin-ring-back"></i>'+
      '<div class="cin-fire">'+flames+'</div><i class="cin-beam"></i>'+layer('furnace')+
      '<i class="cin-runes"><b>✦</b><b>◇</b><b>✦</b><b>◇</b><b>✦</b></i>'+layer('lid')+layer('herb')+
      '<i class="cin-pill-halo"></i>'+pill+'<i class="cin-ring cin-ring-front"></i>'+embers+'<i class="cin-smoke"></i>';
  }
  const scene=garden?'garden':ending==='forage'?'forage':'forge';
  const fire=scene==='forge'?Math.max(0,Math.min(4,DanDao.progression(S).rank.fire)):0;
  stage.innerHTML='<div aria-hidden="true" class="cine '+scene+'" data-ending="'+ending+'"'+
    (action?' data-action="'+action+'"':'')+(scene==='forge'?' data-fire="'+fire+'" data-grade="'+(grade||'none')+'"':'')+'><div class="cin-camera">'+layers+
    (scene==='forage'?'':particles)+'</div></div>';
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
function fxTransientCard(res,focusAfterClose){
  const resumeAuto=!!auto;
  fxCard(res);
  $('fx').setAttribute('aria-labelledby','fxt');
  $('fx').setAttribute('aria-describedby','fxl');
  fxTransient={resumeAuto,focusAfterClose};
}
const FX_TITLES={dpOk:'Đột Phá Thành Công',dpFail:'Đột Phá Thất Bại',bequan:'Bế Quan Tu Luyện',thamhiem:'Thám Hiểm Bí Cảnh'};
const resultTiers={dpOk:'major',dpFail:'major',kyngo:'significant',bicanh:'major',ok:'significant',herb:'significant'};
function fxResult(r,endingPlayed){
  $('fx').dataset.tier=r.presentation||resultTiers[r.img]||'standard';
  $('fxcap').hidden=true;$('fxart').innerHTML='';$('fxres').hidden=false;
  $('deathShare').hidden=true;
  $('deathSharePreview').removeAttribute('src');
  $('deathShareStatus').textContent='';
  if(r.garden)$('fxres').dataset.gardenResult=r.garden.action;
  else delete $('fxres').dataset.gardenResult;
  const motion=endingPlayed||r.img;
  if(!reducedEffects()&&motion)$('fxres').dataset.resultMotion=motion;
  else delete $('fxres').dataset.resultMotion;
  const noTextImg=r.img in FX_TITLES;
  const title=r.title||(noTextImg?FX_TITLES[r.img]:'');
  const im=$('fxim');
  const resultArt=r.art||IMG[r.img];
  im.hidden=!resultArt;
  im.onerror=()=>{im.hidden=true};
  if(resultArt)im.src=resultArt;
  else im.removeAttribute('src');
  im.className=r.card&&!noTextImg?'card':'';im.style.filter='none';
  im.style.setProperty('--g',r.glow||'168,129,46');
  const caption=title||(r.img==='kyngo'?'Thu hoạch kỳ ngộ':'');
  $('fxt').hidden=!caption;$('fxt').textContent=caption;$('fxt').className=r.bad?'bad':'';
  const lines=[...(r.lines||[])];
  if(!S.dead&&(S.ev!=null||EventEngine.isEnabled()&&EventEngine.hasPending(S))){
    lines.push('Có cơ duyên đang chờ ngươi.');
  }
  if(r.garden){
    const name=document.createElement('strong');name.className='garden-result-name';name.textContent=r.garden.name;
    const detail=document.createElement('span');detail.textContent=lines.join('\n');
    $('fxl').replaceChildren(name,detail);
  }else if(r.itemArt){
    const item=document.createElement('strong');item.className='result-item';
    const icon=document.createElement('img');icon.alt='';icon.src=r.itemArt;
    item.append(icon,lines.shift());
    $('fxl').replaceChildren(item,document.createTextNode(lines.join('\n')));
  }else if(r.details)$('fxl').replaceChildren(r.details);
  else $('fxl').textContent=lines.join('\n');
  $('fxok').textContent=r.okText||'Tiếp tục';fxOnClose=r.onClose||null;
  if(r.boom&&!['burst','ash'].includes(endingPlayed)&&!reducedEffects())$('fx').classList.add('shake');
  render();
}
function fxClose(){
  const transient=fxTransient;fxTransient=null;
  const cb=fxOnClose;fxOnClose=null;
  $('fx').hidden=true;$('fx').className='';fxBusy=false;
  if(transient){
    delete $('fx').dataset.tier;
    $('fx').removeAttribute('aria-labelledby');
    $('fx').removeAttribute('aria-describedby');
    $('fxim').removeAttribute('src');
    render();
    if(transient.resumeAuto)startAuto();
    return;
  }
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
  fxCard({img:asc?'dpOk':isTmDeath?'dpFail':'bequan',card:false,bad:!asc,glow:asc?'255,215,120':'255,70,60',title:asc?'Phi Thăng Tiên Giới':'Đạo Lộ Kết Thúc',okText:asc?'Xem lại hành trình':'Chuyển thế luân hồi',onClose:asc?reviewAscension:reborn,
    lines:[S.dmsg||'',asc?'':'Cảnh giới đạt được: '+REALMS[S.realm],'Kiếp thứ '+fmtNum(S.gen)+' · '+fmtNum(age())+' tuổi',asc?'Thời gian tu hành đã ghi nhận: '+fmtT((S.previousMonths||0)+S.m-192):'',asc?'Đột phá thất bại đã ghi nhận: '+fmtNum(S.totalFailures||0)+' · Phi thăng: '+fmtNum(S.ascensions||1):'','Đạo Duyên nhận được: +'+fmtNum(S.pts||0)+' (tổng: '+fmtNum(S.legacy)+')','Mỗi điểm Đạo Duyên tăng 5% tốc độ tu luyện ở kiếp sau.'].filter(Boolean)});
  if(!asc)showDeathShare(S);
}
function reviewAscension(){
  S.ascensionReviewed=true;
  ScreenManager.navigate('cultivation',{force:true});
  render();save();
  setTimeout(()=>$("journeySummary").focus(),0);
}
