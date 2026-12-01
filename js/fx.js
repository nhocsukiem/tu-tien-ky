// ===== KHUNG HIỆU ỨNG + MÀN HÌNH KẾT QUẢ DÙNG CHUNG =====
// fxShow(art,caps,res): chạy hiệu ứng nhiều giai đoạn rồi hiện kết quả (thúc linh thảo, luyện đan).
// fxCard(res): hiện thẳng một thẻ kết quả (đột phá, bí cảnh...).
// res = {img:'khóa trong IMG', card:true nếu ảnh đã có chữ, glow:'r,g,b', filter, title, lines:[...], bad, boom}
let fxBusy=false,fxOnClose=null;
function fxShow(art,caps,res){
  const reduce=$("reduceFx").checked||window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  fxBusy=true;stopAuto();
  $('fx').hidden=false;$('fx').className='';$('fxres').hidden=true;$('fxcap').hidden=false;
  $('fxart').innerHTML=art(0);$('fxcap').textContent=caps[0];
  let i=0;
  const t=setInterval(()=>{
    i++;
    if(i<caps.length){$('fxart').innerHTML=art(i);$('fxcap').textContent=caps[i]}
    else{clearInterval(t);fxResult(res)}
  },reduce?500:750);
}
function fxCard(res){
  fxBusy=true;stopAuto();
  $('fx').hidden=false;$('fx').className='';$('fxart').innerHTML='';$('fxcap').hidden=true;
  fxResult(res);
  $('fx').classList.toggle('reincarnation',!!S.dead);
}
const FX_TITLES={dpOk:'Đột Phá Thành Công',dpFail:'Đột Phá Thất Bại',bequan:'Bế Quan Tu Luyện',thamhiem:'Thám Hiểm Bí Cảnh'};
const resultTiers={dpOk:'major',dpFail:'major',kyngo:'significant',bicanh:'major',ok:'significant',herb:'significant'};
function fxResult(r){
  $('fx').dataset.tier=r.presentation||resultTiers[r.img]||'standard';
  $('fxcap').hidden=true;$('fxart').innerHTML='';$('fxres').hidden=false;
  const noTextImg=r.img in FX_TITLES;
  const title=r.title||(noTextImg?FX_TITLES[r.img]:'');
  const im=$('fxim');
  im.hidden=false;im.onerror=()=>{im.hidden=true};im.src=IMG[r.img];im.className=r.card&&!noTextImg?'card':'';im.style.filter='none';
  im.style.setProperty('--g',r.glow||'168,129,46');
  const caption=title||(r.img==='kyngo'?'Thu hoạch kỳ ngộ':'');
  $('fxt').hidden=!caption;$('fxt').textContent=caption;$('fxt').className=r.bad?'bad':'';
  const lines=[...(r.lines||[])];
  if(!S.dead&&(S.ev!=null||EventEngine.isEnabled()&&EventEngine.hasPending(S))){
    lines.push('Đóng thẻ để xem cơ duyên đang chờ.');
  }
  $('fxl').textContent=lines.join('\n');
  $('fxok').textContent=r.okText||'Tiếp tục';fxOnClose=r.onClose||null;
  if(r.boom)$('fx').classList.add('shake');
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
  fxCard({img:asc?'thamhiem':(isTmDeath?'dpFail':'bequan'),card:false,bad:!asc,glow:asc?'255,215,120':'255,70,60',title:asc?'Phi Thăng Tiên Giới':'Đạo Lộ Kết Thúc',okText:asc?'Xem lại hành trình':'Chuyển thế luân hồi',onClose:asc?null:reborn,
    lines:[S.dmsg||'',asc?'':'Cảnh giới đạt được: '+REALMS[S.realm],'Kiếp thứ '+S.gen+' · '+age()+' tuổi',asc?'Thời gian tu hành đã ghi nhận: '+fmtT((S.previousMonths||0)+S.m-192):'',asc?'Đột phá thất bại đã ghi nhận: '+(S.totalFailures||0)+' · Phi thăng: '+(S.ascensions||1):'','Đạo Duyên nhận được: +'+(S.pts||0)+' (tổng: '+S.legacy+')','Mỗi điểm Đạo Duyên tăng 5% tốc độ tu luyện ở kiếp sau.'].filter(Boolean)});
}
