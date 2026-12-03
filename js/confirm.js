// ===== HỘP XÁC NHẬN (thay cho confirm() mặc định của trình duyệt) =====
// askConfirm('nội dung',hàmKhiĐồngÝ,'chữ nút đồng ý','chữ nút hủy'). Game tạm dừng tự chạy trong lúc chờ.
function askConfirm(text,onYes,yesLabel,noLabel,heading=''){
  stopAuto();
  const dialog=$('cf'),title=$('cfTitle'),accept=$('cfy');
  title.textContent=heading||'Xác nhận';
  title.hidden=!heading;
  dialog.classList.toggle('intuition',!!heading);
  accept.className=heading?'main':'seal';
  accept.disabled=!onYes;
  $('cft').textContent=text;$('cfy').textContent=yesLabel||'Đồng ý';$('cfn').textContent=noLabel||'Hủy';
  dialog.hidden=false;
  accept.onclick=()=>{if(dialog.hidden||!onYes)return;dialog.hidden=true;onYes();startAuto()};
  $('cfn').onclick=()=>{dialog.hidden=true;startAuto()};
}
