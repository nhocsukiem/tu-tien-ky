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
  const q0=S.qi,m0=S.m,max=need(),f0=S.fails||0;
  if(S.qi>=max)return;
  cult(monthsUntilFull(months,'quan'),'quan');
  const spent=S.m-m0;
  save();
  if(S.dead){render();return}
  const lines=['Thời gian bế quan: '+fmtT(spent),'Tu vi nhận được: '+fmtQiAmount(S.qi-q0),'Tu vi hiện tại: '+fmtNum(S.qi)+' / '+fmtNum(max)+(S.qi>=max?' (viên mãn)':'')];
  if(f0>(S.fails||0))lines.push('Kinh mạch vững vàng, tâm ma tan đi (thất bại lôi kiếp còn '+(S.fails||0)+'/3).');
  else if(S.fails>0)lines.push('Tĩnh dưỡng tâm ma: '+fmtDecimal((S.restM||0)/12)+'/10 năm (đủ 10 năm giảm 1 lần thất bại).');
  fxCard({img:'bequan',card:false,glow:'120,200,255',title:'Bế Quan Tu Luyện',lines:lines});
}
function thamhiem(){
  if(S.dead||fxBusy)return;
  const first=S.log[0],m0=S.m;
  explore();
  save();
  if(S.dead){render();return}
  const lines=[];
  for(const l of S.log){if(l===first)break;lines.push(l.t)}
  lines.reverse();
  lines.push('Thời gian: '+fmtT(S.m-m0));
  fxCard({img:'thamhiem',card:false,glow:'120,230,170',title:'Thám Hiểm Bí Cảnh',lines:lines});
}
