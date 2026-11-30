// ===== HỘP XÁC NHẬN (thay cho confirm() mặc định của trình duyệt) =====
// askConfirm('nội dung',hàmKhiĐồngÝ,'chữ nút đồng ý','chữ nút hủy'). Game tạm dừng tự chạy trong lúc chờ.
function askConfirm(text,onYes,yesLabel,noLabel,intuition=false){
  stopAuto();
  const dialog=$('cf'),title=$('cfTitle'),accept=$('cfy');
  title.textContent=intuition?'Linh cảm':'Xác nhận';
  title.hidden=!intuition;
  dialog.classList.toggle('intuition',intuition);
  accept.className=intuition?'main':'seal';
  $('cft').textContent=text;$('cfy').textContent=yesLabel||'Đồng ý';$('cfn').textContent=noLabel||'Hủy';
  dialog.hidden=false;
  accept.onclick=()=>{if(dialog.hidden)return;dialog.hidden=true;onYes();startAuto()};
  $('cfn').onclick=()=>{dialog.hidden=true;startAuto()};
}
