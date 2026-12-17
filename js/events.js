// ===== SỰ KIỆN =====
// EVENTS: sự kiện đơn giản khi bấm Thám hiểm (chỉ ra kết quả, không cho chọn).
// EV: sự kiện cho người chơi chọn. Mỗi sự kiện có dạng:
//   {c:()=>điều kiện (không bắt buộc), t:'nội dung', o:[ {l:'tên nút', ok:()=>điều kiện được bấm (không bắt buộc), f:()=>{kết quả}} ]}
//   Trong kết quả dùng say('chữ','g|b|y') để ghi nhật ký (g xanh, b đỏ, y vàng).
// PASS: biến cố nhỏ tự xảy ra, không cần chọn.
// nextEv/nextP: thời gian chờ ngẫu nhiên giữa các sự kiện (tính theo tháng).
// Only routine passive/exploration outcomes use this time-equivalent cap.
const ORDINARY_QI_LOSS_YEARS=120;
function ordinaryQiLoss(retained){
  const before=S.qi,uncapped=before-Math.floor(before*retained);
  const cap=Math.floor(stableGain()*ORDINARY_QI_LOSS_YEARS*12);
  const loss=Math.min(before,Math.round(Math.min(uncapped,cap)*100)/100);
  S.qi=Math.max(0,before-loss);
  return fmtDecimal(loss);
}
const EVENTS=[
 ()=>{const q=grantLegacyQi(6);say("Ngươi hấp thụ linh khí từ dược thảo."+qiGainText(q),"g")},
 ()=>{const n=1+rnd(3);S.stone+=n;say("Nhặt được "+n+" khối linh thạch bên khe suối.","g")},
 ()=>{if(Math.random()<.5+S.realm*.05){S.stone+=2;say("Chém giết yêu thú, thu được 2 linh thạch.","g")}else{const lost=ordinaryQiLoss(.8);hurtUp(1);say("Bị yêu thú tấn công, mất "+lost+" tu vi và chịu thêm thương tích.","b")}},
 ()=>{explorationLongevity(10,'Gặp cao nhân chỉ điểm')},
 ()=>{const q=grantLegacyQi(20);say("Ngươi khám phá một bí cảnh."+qiGainText(q),"y")},
 ()=>{if(S.stone>0){S.stone--;say("Bị tu sĩ cướp đường, mất 1 linh thạch.","b")}else{S.m+=12;say("Bị truy sát, phải ẩn náu suốt một năm.","b")}},
 ()=>say("Đi cả tháng trời, chỉ thấy núi non trùng điệp."),
 ()=>{const n=1+rnd(2);addHerb(n,1);say(LinhDuoc.reward(S,Math.random()<.5?'seed':'wild'),'g','herb');say("Phát hiện linh thảo mọc trên vách núi, hái được "+n+" gốc.","g")},
 ()=>{if(Math.random()<.75){S.stone+=3;say("Bắt gặp một tu sĩ lạc đơn, ra tay đoạt túi trữ vật: 3 linh thạch và 1 viên "+giveDan()+".","y")}else{const lost=ordinaryQiLoss(.7);S.m+=12;say("Tưởng là con mồi, hóa ra là kẻ có chống lưng. Ngươi trốn chạy suốt một năm, mất "+lost+" tu vi.","b")}}
];
const EV=[
 {title:'Linh dược vách đá',t:'Ngươi phát hiện một gốc linh dược trăm năm mọc bên vách đá, nhưng có yêu thú canh giữ gần đó.',o:[
  {l:'Liều mạng đoạt lấy',f:()=>{if(Math.random()<.55){addHerb(4,1);say('Ngươi liều mạng hạ yêu thú, hái được 4 gốc linh thảo quý.','g')}else{S.qi=Math.floor(S.qi*.6);S.m+=12;hurtUp(2);say('Yêu thú quá mạnh, ngươi trọng thương, mất 40% tu vi và nằm dưỡng thương một năm.','b')}}},
  {l:'Dùng 1 linh thạch bày trận dụ yêu thú đi (thành công 85%)',requirement:'1 linh thạch',ok:()=>S.stone>=1,f:()=>{S.stone--;if(Math.random()<.85){addHerb(4,1);say('Trận pháp dụ được yêu thú đi, ngươi hái được 4 gốc linh thảo quý.','g')}else say('Kế hoạch bại lộ, ngươi bỏ chạy và mất trắng 1 linh thạch.','b')}},
  {l:'Bỏ qua, giữ mạng quan trọng hơn',f:()=>say('Ngươi lặng lẽ rời đi. Sống sót mới là trên hết.')}]},
 {title:'Tu sĩ qua đường',t:'Một tu sĩ đi một mình ngang qua, túi trữ vật căng phồng, chưa nhận ra ngươi.',o:[
  {l:'Ra tay giết người đoạt bảo',f:()=>{if(Math.random()<.75){S.stone+=3;say('Ngươi ra tay dứt khoát, thu được 3 linh thạch và 1 viên '+giveDan()+'.','y')}else{S.qi=Math.floor(S.qi*.7);S.m+=12;hurtUp(1);say('Đối phương có người chống lưng. Ngươi trốn chạy một năm, mất 30% tu vi và bị thương nhẹ.','b')}}},
  {l:'Kết giao làm quen',f:()=>{if(Math.random()<.5){S.stone+=2;say('Vị tu sĩ vui vẻ tặng ngươi 2 linh thạch làm quà gặp mặt.','g')}else say('Vị tu sĩ lạnh nhạt rời đi.')}},
  {l:'Lẳng lặng tránh đi',f:()=>say('Ngươi đi đường vòng, tránh rước họa vào thân.')}]},
 {title:'Bí cảnh hé mở',img:'bicanh',t:'Một bí cảnh cổ xưa hé mở, linh khí cuồn cuộn, nhưng nghe nói nhiều người vào không có ra.',o:[
  {l:'Tiến vào thám hiểm',f:()=>{const x=Math.random();setTimeout(()=>{if(x<.7&&!S.dead)fxCard({img:'kyngo',card:true,glow:'255,200,70',lines:[S.log[0].t]})},0);if(x<.5){const q=grantLegacyQi(30);say('Ngươi tham ngộ trong bí cảnh.'+qiGainText(q),'y')}else if(x<.7){explorationLongevity(10,'Khám phá di tích cổ')}else{S.qi=Math.floor(S.qi*.75);S.m+=36;say('Ngươi lạc trong bí cảnh ba năm, thoát ra được nhưng mất 25% tu vi.','b')}}},
  {l:'Không vào, ở lại tĩnh tu',f:()=>{S.qi=Math.min(need(),S.qi+kyngo(2));say('Ngươi từ bỏ cơ duyên, ở lại tĩnh tu, tu vi tăng nhẹ.')}}]},
 {title:'Công pháp ven đường',t:'Một lão giả bày quán ven đường, rao bán một bộ công pháp cổ.',o:[
  {l:'Bỏ 2 linh thạch mua công pháp (thật 70%)',requirement:'2 linh thạch',ok:()=>S.stone>=2,f:()=>{S.stone-=2;if(Math.random()<.7){S.mult=Math.round(S.mult*115)/100;say('Công pháp là thật, tốc độ tu luyện vĩnh viễn tăng 15% (x'+S.mult+').','y')}else say('Công pháp là đồ giả, ngươi mất 2 linh thạch.','b')}},
  {l:'Không mua',f:()=>say('Ngươi lắc đầu bỏ đi.')}]},
 {title:'Phường thị đan dược',t:'Ngươi ghé phường thị, có người rao mua bán đan dược.',o:[
  {l:'Mua 1 Tụ Linh Đan (2 linh thạch)',requirement:'2 linh thạch',ok:()=>S.stone>=2,f:()=>{S.stone-=2;S.pill++;say('Ngươi mua được 1 viên Tụ Linh Đan.','g')}},
  {l:'Mua 1 Hồi Thương Đan (2 linh thạch)',requirement:'2 linh thạch',ok:()=>S.stone>=2,f:()=>{S.stone-=2;S.heal++;say('Ngươi mua được 1 viên Hồi Thương Đan.','g')}},
  {l:'Bán 1 Tụ Linh Đan (được 2 linh thạch)',nb:1,requirement:'1 Tụ Linh Đan',ok:()=>S.pill>=1,f:()=>{S.pill--;S.stone+=2;say('Ngươi bán Tụ Linh Đan, được 2 linh thạch.','g')}},
  {l:'Chỉ xem rồi đi',f:()=>say('Ngươi dạo một vòng rồi rời phường thị.')}]},
 {title:'Cao nhân gặp nạn',c:()=>S.heal>=1,t:'Ngươi gặp một lão giả bị thương nặng bên đường, thều thào xin một viên đan chữa thương.',o:[
  {l:'Cho ông ta 1 Hồi Thương Đan',requirement:'1 Hồi Thương Đan',ok:()=>S.heal>=1,f:()=>{S.heal--;if(Math.random()<.5){explorationLongevity(15,'Lão giả chỉ điểm')}else say('Ông ta uống đan rồi lặng lẽ đi mất, ngươi chẳng nhận được gì.')}},
  {l:'Làm ngơ',f:()=>say('Ngươi bước qua, không ngoảnh lại.')}]},
 {title:'Hang động bí ẩn',t:'Ngươi tình cờ phát hiện một hang động bí ẩn, từ bên trong tỏa ra linh khí nhàn nhạt. Có vào khám phá hay không?',o:[
  {l:'Vào khám phá',f:()=>{const x=Math.random();if(x<.4){const q=grantLegacyQi(12);S.stone+=2;say('Ngươi tìm thấy di vật và nhận 2 linh thạch.'+qiGainText(q),'y')}else if(x<.7){addHerb(3,1);say('Cuối hang mọc đầy linh thảo, ngươi hái được 3 gốc.','g')}else{S.qi=Math.floor(S.qi*.7);S.m+=24;say('Hang động có độc trùng và cấm chế, ngươi thoát ra sau hai năm, mất 30% tu vi.','b')}}},
  {l:'Không vào',f:()=>say('Ngươi nhìn hang động một lúc rồi quay đi. Cẩn thận mới sống lâu.')}]},
 {title:'Ngôi miếu hoang',t:'Ngươi thấy một ngôi miếu cổ đổ nát, bên trong có bức tượng đá tỏa ánh sáng lạ. Có vào bái lạy không?',o:[
  {l:'Vào bái lạy',f:()=>{const x=Math.random();if(x<.5){explorationLongevity(8,'Tượng đá phát sáng')}else if(x<.8){S.stone+=1;say('Ngươi nhặt được 1 linh thạch dưới chân tượng.','g')}else{S.qi=Math.floor(S.qi*.85);S.m+=12;say('Miếu có tà khí, ngươi bị ám và phải dưỡng thương một năm, mất 15% tu vi.','b')}}},
  {l:'Không vào',f:()=>say('Ngươi chắp tay vái một cái rồi đi tiếp.')}]},
 {title:'Chuyến buôn đường xa',t:'Một đoàn thương nhân mời ngươi đi cùng một chuyến buôn đường xa, hứa chia lợi. Có tham gia không?',o:[
  {l:'Tham gia',f:()=>{if(Math.random()<.6){S.stone+=4;say('Chuyến đi suôn sẻ, ngươi chia được 4 linh thạch.','g')}else{const lostS=S.stone>0;if(lostS){S.stone--;}S.m+=12;say(lostS?'Đoàn bị cướp giữa đường, ngươi mất 1 linh thạch và mất một năm.':'Đoàn bị cướp giữa đường, ngươi trốn chạy mất một năm.','b')}}},
  {l:'Không tham gia',f:()=>say('Ngươi từ chối, ở lại tu luyện.')}]},
 {title:'Kiếm tu chặn đường',c:()=>S.realm>=1,t:'Một nữ kiếm tu có cảnh giới cao hơn chặn đường, đòi ngươi nộp linh thạch mua mạng.',o:[
  {l:'Nộp 2 linh thạch',requirement:'2 linh thạch',ok:()=>S.stone>=2,f:()=>{S.stone-=2;say('Ngươi nuốt giận nộp 2 linh thạch. Kiếm tu thu kiếm, nhường đường.','b')}},
  {l:'Liều chiến (thắng 40%)',f:()=>{if(Math.random()<.4){S.stone+=4;say('Ngươi liều mạng phản kích, đánh bại kiếm tu và thu 4 linh thạch cùng 1 viên '+giveDan()+'.','y')}else{S.qi=Math.floor(S.qi*.5);hurtUp(2);say('Ngươi bại trận, mất 50% tu vi và bị trọng thương.','b')}}},
  {l:'Bỏ chạy (thoát 60%)',f:()=>{if(Math.random()<.6)say('Ngươi dùng thân pháp thoát được.');else{S.qi=Math.floor(S.qi*.8);hurtUp(1);say('Ngươi bị đuổi kịp, bị thương nhẹ và mất 20% tu vi.','b')}}}]},
 {title:'Lời mời khách khanh',c:()=>S.realm>=1,t:'Một tông môn nhỏ mời ngươi làm khách khanh, bù lại ngươi phải làm việc cho họ hai năm.',o:[
  {l:'Nhận lời',f:()=>{S.stone+=3;S.m+=24;say('Ngươi làm việc cho tông môn hai năm, nhận 3 linh thạch và 1 viên '+giveDan()+'.','g')}},
  {l:'Từ chối',f:()=>say('Ngươi khéo léo từ chối, vẫn một mình tu hành.')}]},
 {title:'Đạo hữu luận pháp',c:()=>S.realm>=2,t:'Một tu sĩ cùng cảnh giới mời ngươi luận đạo, hẹn chỉ điểm lẫn nhau.',o:[
  {l:'Nhận lời luận đạo',f:()=>{if(Math.random()<.6){const q=grantLegacyQi(10);say('Ngươi luận đạo ba ngày.'+qiGainText(q),'y')}else{S.qi=Math.floor(S.qi*.9);hurtUp(1);say('Đối phương thử sức quá nặng, ngươi bị thương nhẹ và mất 10% tu vi.','b')}}},
  {l:'Từ chối khéo',f:()=>say('Ngươi viện cớ bế quan, khéo léo từ chối.')}]},
 {title:'Ngọc giản cổ',c:()=>S.realm>=3,t:'Ngươi tìm thấy một ngọc giản cổ ghi công pháp thất truyền, nhưng cần ba năm tham ngộ mới hiểu hết.',o:[
  {l:'Dành ba năm tham ngộ (thành công 70%)',f:()=>{S.m+=36;if(Math.random()<.7){S.mult=Math.round(S.mult*110)/100;say('Tham ngộ thành công, tốc độ tu luyện vĩnh viễn tăng 10% (x'+S.mult+').','y')}else say('Ba năm trôi qua, ngươi chẳng ngộ ra được gì.','b')}},
  {l:'Cất đi, để dành lúc khác',f:()=>say('Ngươi cất ngọc giản vào túi trữ vật.')}]},
 {title:'Thiên địa dị tượng',c:()=>S.realm>=5,t:'Thiên địa dị tượng: linh khí trời đất bỗng bạo động, cuồn cuộn đổ về quanh ngươi.',o:[
  {l:'Nhân cơ hội hấp thụ linh khí',f:()=>{const q=grantLegacyQi(40);if(Math.random()<.25){hurtUp(2);say('Linh khí bạo liệt khiến kinh mạch tổn thương.'+qiGainText(q),'b')}else say('Ngươi dẫn linh khí qua kinh mạch.'+qiGainText(q),'y')}},
  {l:'Tránh xa, chờ yên',f:()=>say('Ngươi lùi ra xa, đợi dị tượng tan đi.')}]},
 {title:'Truy đuổi bảo vật',c:()=>S.realm>=6,t:'Một tu sĩ cường đại phát hiện ngươi mang bảo vật quý và đuổi theo.',o:[
  {l:'Dốc toàn lực chống trả (thắng 50%)',f:()=>{if(Math.random()<.5){addHerb(3,3);S.stone+=5;say('Ngươi đánh lui kẻ địch, thu được 3 linh thảo cực phẩm và 5 linh thạch.','y')}else{S.qi=Math.floor(S.qi*.6);hurtUp(2);say('Ngươi bại trận, mất 40% tu vi và bị trọng thương.','b')}}},
  {l:'Bỏ chạy (thoát 70%)',f:()=>{if(Math.random()<.7)say('Ngươi thi triển độn thuật, thoát khỏi truy sát.');else{S.qi=Math.floor(S.qi*.85);hurtUp(1);say('Bị đuổi kịp, ngươi bị thương nhẹ và mất 15% tu vi.','b')}}}]},
 {title:'Hội đấu giá',t:'Phường thị mở hội đấu giá, vé vào cửa 3 linh thạch.',o:[
  {l:'Mua vé vào xem (3 linh thạch)',requirement:'3 linh thạch',ok:()=>S.stone>=3,nb:1,f:()=>{S.stone-=3;const x=Math.random();if(x<.5){S.heal++;S.pill++;say('Ngươi đấu giá thành công, mua được 1 Hồi Thương Đan và 1 Tụ Linh Đan giá hời.','g')}else if(x<.8){addHerb(2,2);say('Ngươi mua được 2 linh thảo thượng phẩm.','g')}else say('Món đồ ưng ý bị người khác mua mất, ngươi ra về tay không.')}},
  {l:'Không đi',f:()=>say('Ngươi tiết kiệm linh thạch, không tham gia.')}]},
 {title:'Suối linh chữa thương',c:()=>S.hurt>0,t:'Ngươi nghe đồn gần đây có một dòng suối linh giúp lành thương thế.',o:[
  {l:'Tìm đến ngâm mình (mất 3 tháng)',f:()=>{S.m+=3;if(S.hurt>0){S.hurt--;S.hm=0;}say('Ngươi ngâm mình trong suối linh, thương thế giảm một bậc.','g')}},
  {l:'Mặc kệ, tự dưỡng thương',f:()=>say('Ngươi bỏ qua lời đồn, tự dưỡng thương.')}]}
];
// Phần thưởng đan dược ngẫu nhiên: 50% Tụ Linh Đan (tăng tu vi), 50% Hồi Thương Đan (chữa thương). Trả về tên đan.
function giveDan(){if(Math.random()<.5){S.heal++;return 'Hồi Thương Đan'}S.pill++;return 'Tụ Linh Đan'}
// Cảnh giới càng cao, linh thạch kiếm được từ sự kiện càng nhiều: cộng thêm floor(cảnh giới/2) lần số nhận được.
function stoneBonus(s0,state=S){const d=state.stone-s0,k=Math.floor(state.realm/2);if(d>0&&k>0){const x=d*k;state.stone+=x;if(state===S)say('Cơ duyên ở cảnh giới cao dày hơn: nhận thêm '+fmtNum(x)+' linh thạch.','y')}}
function raiseEvent(){const ok=[];EV.forEach((e,i)=>{if(!e.c||e.c())ok.push(i)});S.ev=ok[rnd(ok.length)];S.evT=nextEv();stopAuto()}
function pick(i){
  const title=EV[S.ev].title,option=EV[S.ev].o[i];
  if(option.ok&&!option.ok())return;
  const prior=S.log[0],stone=S.stone;
  S.ev=null;
  option.f();
  normalizePillGrades(S);
  if(!option.nb)stoneBonus(stone);
  recordBatchEncounter(option.l,prior);
  if(!S.dead&&age()>=S.life)die();
  render();showEventResult(title,S.log[0]?.t);save();startAuto();
}
// Phần thưởng tu vi từ kỳ ngộ: tính theo % thanh tu vi, cảnh giới càng cao kỳ ngộ càng quan trọng.
function kyngo(n,state=S){return Math.floor(need(state)*n*0.0015*(1+.4*state.realm))}
function qiGainText(q){return q>0?' Tu vi tăng '+fmtQiAmount(q)+'.':''}
function grantLegacyQi(scale){
  const before=S.qi;
  S.qi=Math.min(need(),before+kyngo(scale));
  return Math.max(0,S.qi-before);
}
const nextEv=()=>Math.max(S.realm===0?24:6,Math.round(-Math.log(1-Math.random())*72*STEP()));
const nextP=()=>Math.max(2,Math.round(-Math.log(1-Math.random())*30*STEP()));
const PASS=[
 ()=>{const q=grantLegacyQi(3);say('Linh khí quanh núi bất chợt dồi dào.'+qiGainText(q),'g','cultivation')},
 ()=>{const lost=ordinaryQiLoss(.97);say('Năm nay đại hạn, linh khí loãng đi, mất '+lost+' tu vi.','b','adverse')},
 ()=>{S.stone++;say('Ngươi nhặt được 1 linh thạch bên đường.','g','treasure')},
 ()=>say('Nghe tin một tông môn nhỏ bị diệt môn, ngươi càng thêm cẩn trọng.','','encounter'),
 ()=>{if(!S.hurt){hurtUp(1);say('Trúng phải độc khí nơi đầm lầy, ngươi bị thương nhẹ.','b','injury')}else say('Trời đổ mưa suốt nửa tháng, thương thế của ngươi nhức nhối.','','injury')},
 ()=>{const q=grantLegacyQi(2);say('Nhìn sao băng vụt qua, tâm cảnh thông suốt.'+qiGainText(q),'g','fortune')},
 ()=>say('Một đạo hữu quen biết năm xưa đã qua đời, ngươi lặng người nhìn trời.','','encounter')
];
function passive(){
  const s0=S.stone,seen=S.passiveCooldowns||(S.passiveCooldowns={});
  const ids=PASS.map((_,i)=>i),gap=12*STEP();
  const ready=ids.filter(i=>!Number.isFinite(seen[i])||S.m-seen[i]>=gap);
  // Keep the passive-event clock intact; if every entry is cooling down,
  // choose the one that has been absent longest.
  const pool=ready.length?ready:ids.filter(i=>seen[i]===Math.min(...ids.map(j=>seen[j])));
  const id=pool[rnd(pool.length)];
  seen[id]=S.m;
  PASS[id]();stoneBonus(s0);
}
