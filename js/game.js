// ===== VÒNG LẶP GAME: tu luyện, đột phá, luyện đan, lưu, hiển thị, nút bấm =====
const KEY="tutien_save_v2";
const APP_VERSION="v2.1.0";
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
  const numbers=['stone','herb','pill','heal','alch','boost','legacy','gen','mult','hurt','hqs','fails','hm','restM','rolls','ascensions','totalFailures','previousMonths'];
  if(!numbers.every(k=>!(k in o)||(Number.isFinite(o[k])&&o[k]>=0)))return false;
  if(o.hurt!=null&&(!Number.isInteger(o.hurt)||o.hurt>2))return false;
  if(o.bdp!=null&&(typeof o.bdp!=='object'||Array.isArray(o.bdp)||
    !Object.values(o.bdp).every(n=>Number.isInteger(n)&&n>=0)))return false;
  return ['name','tname','dmsg'].every(k=>!(k in o)||typeof o[k]==='string')&&
    ['rolling','rolled','paused','dead','tl'].every(k=>!(k in o)||typeof o[k]==='boolean');
}
function load(){
  try{
    const v=localStorage.getItem(KEY);if(!v)return null;
    const o=JSON.parse(v);if(!sane(o))return null;
    const s={...newLife(o.legacy||0,o.gen||1),...o};
    // Lưu game cũ có thể không có trường rolling (newLife mặc định true) -> coi là đã qua màn hình roll.
    if(!('rolling'in o))s.rolling=false;
    if(!s.bdp||typeof s.bdp!=='object')s.bdp={};
    if(s.realm<TOP)s.qi=Math.min(s.qi,24*Math.pow(3,s.realm)*NEEDT[s.realm]);
    if(s.ev!=null&&!(Number.isInteger(s.ev)&&s.ev>=0&&s.ev<EV.length))s.ev=null;
    if(typeof EventEngine!=='undefined')EventEngine.restoreState(s);
    return s;
  }catch(e){return null}
}
// While previewing a new character, the existing journey owns the save slot.
let previewingNewLife=false;
function save(){if(previewingNewLife)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function say(t,c){S.log.unshift({t:t,c:c||""});S.log=S.log.slice(0,120)}
function advance(months, idle=false){
  S.m+=months;
  if(typeof EventEngine!=='undefined')EventEngine.pruneStatuses(S);
  if(S.hurt>0){
    S.hm=(S.hm||0)+months*(S.tname==='Tự Trị Chi Thể'?2:1);
    if(S.hm>=(S.hurt==2?60:36)){S.hurt--;S.hm=0;say('Thương thế đã thuyên giảm theo thời gian.','g')}
  }
  S.evT=(S.evT===undefined?nextEv():S.evT)-months;
  if(!idle){
    S.pT=(S.pT===undefined?nextP():S.pT)-months;
    if(S.pT<=0&&age()<S.life){S.pT=nextP();passive()}
  }
  if(age()>=S.life)die();
}
function finishActivity(activity, exploreOpportunity=false){
  if(S.dead||S.ev!=null)return;
  const enabled=typeof EventEngine!=='undefined'&&EventEngine.isEnabled();
  if(enabled&&EventEngine.hasPending(S))return;
  if(!exploreOpportunity&&S.evT>0)return;
  if(!enabled){raiseEvent();return}
  const timed=S.evT<=0;
  if(timed&&!exploreOpportunity)S.evT=nextEv();
  const event=EventEngine.trigger(S,activity);
  // A successful exploration leaves an overdue timer for the next action, as before.
  if(timed&&exploreOpportunity&&!event)S.evT=nextEv();
}
function die(msg){if(S.dead)return;S.ev=null;
  stopAuto();
  S.dead=true;
  const pts=S.realm*3+1;
  S.pts=pts;S.dmsg=msg||('Thọ nguyên cạn kiệt, ngươi tọa hóa.');
  say(S.dmsg+' Cảnh giới: '+REALMS[S.realm]+'. Nhận '+pts+' đạo duyên.','b');
  S.legacy+=pts;
  setTimeout(()=>deathCard(),0);
}
function reborn(){
  const L=S.legacy,G=S.gen+1;
  const previous=S;
  S=newLife(L,G);S.name=previous.name;
  $("nameIn").value=S.name;
  S.previousMonths=(previous.previousMonths||0)+previous.m-192;
  S.totalFailures=previous.totalFailures||0;
  S.ascensions=previous.ascensions||0;
  say("Chuyển thế luân hồi, kiếp thứ "+G+".","y");
  render();save();
}
function cultivationGain(months,activity){
  return gain()*(typeof EventEngine==='undefined'?months:EventEngine.effectiveMonths(S,activity,months));
}
function cult(months,activity='cultivation'){
  if(S.dead)return;
  const max=need();
  if(S.realm>=TOP)return;
  if(S.qi>=max){say("Tu vi đã viên mãn, hãy thử đột phá.","y");stopAuto();return}
  S.qi=Math.min(max,S.qi+cultivationGain(months,activity));
  advance(months);
  if(!S.dead&&S.qi>=max)say("Linh khí đã đầy, có thể đột phá "+REALMS[S.realm+1]+".","g");
  if(activity==='quan'&&!S.dead)restTrack(months);
  finishActivity(activity);
}
function explore(){
  if(S.dead)return;
  const noEv=S.ev==null&&!(typeof EventEngine!=='undefined'&&EventEngine.hasPending(S));
  const opportunity=noEv&&Math.random()<.5;
  if(opportunity){
    if(typeof EventEngine==='undefined'||!EventEngine.isEnabled())raiseEvent();
  }else{const s0=S.stone;EVENTS[rnd(EVENTS.length)]();stoneBonus(s0)}
  advance(3);
  finishActivity('explore',opportunity);
}
function useStone(){
  const c=ptCost();
  if(S.dead||S.realm>=TOP||S.stone<c||S.boost>=3)return;
  S.stone-=c;S.boost++;
  say("Bày "+PT[Math.min(S.realm,8)]+" (tầng "+S.boost+"/3), tốn "+c+" linh thạch, xác suất đột phá +10%.","g");
}
const fatalRisk=()=>S.realm<=3?0:S.realm<=5?(.05+S.realm*.025):S.realm===6?.20:(.15+S.realm*.025);
function breakthrough(){
  if(S.dead||!canBreak())return;
  S.bdp[S.realm]--;
  const p=(S.tl&&S.realm===1)?1:Math.max(.05,Math.min(.95,CHANCE[S.realm]+.1*S.boost+Math.min(.01*S.legacy,.3)-.15*(S.hurt||0)));
  S.boost=0;
  if(Math.random()<p){
    S.realm++;S.qi=0;S.fails=0;
    S.life=S.life+LIFE[S.realm]-LIFE[S.realm-1];
    if(S.realm===TOP){
      S.ascensions=(S.ascensions||0)+1;
      const pts=TOP*3+1+15;S.legacy+=pts;S.pts=pts;S.dmsg='Ngươi vượt qua thiên kiếp cuối cùng và phi thăng tiên giới!'; // = phần thưởng chết ở cảnh giới cao nhất + 15 thưởng phi thăng
      say("Thiên kiếp giáng xuống, ngươi vượt qua tất cả và phi thăng tiên giới! Nhận "+pts+" đạo duyên. Bắt đầu kiếp mới để tiếp tục.","y");
      S.dead=true;stopAuto();
    }else say("Đột phá thành công! Ngươi đã đạt cảnh giới "+REALMS[S.realm]+".","y");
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

    // Tâm ma: cảnh giới càng cao, nguy hiểm càng lớn.
    // realm 0-3: không có tâm ma đột tử, chỉ tích lũy fails.
    // realm 4-5 (Hóa Thần, Luyện Hư): 10-15% tâm ma nhập thể → chết ngay.
    // realm 6 (Hợp Thể): 20% tâm ma.
    // realm 7-8 (Đại Thừa, Độ Kiếp): 25-35% tâm ma → chết ngay.
    const tmChance=fatalRisk();
    const tmDeath=tmChance>0&&Math.random()<tmChance;

    if(tmDeath){
      die('💀 Đột phá thất bại! Lôi kiếp phản phệ, tâm ma nhập thể, thần hồn câu diệt! Ngươi tọa hóa tại cảnh giới '+REALMS[S.realm]+'.');
    }else{
      let msg='💥 Đột phá thất bại! Lôi kiếp phản phệ, kinh mạch trọng thương, tổn hao '+lostYears+' năm thọ nguyên!';
      if(S.realm>=4)msg+=' Tâm ma rung động, đạo tâm bất ổn!';
      msg+=' Mất '+Math.round((1-qiLoss)*100)+'% tu vi và 1 '+BDAN[S.realm]+'. Thương thế: '+['không','nhẹ','nặng'][S.hurt||0]+'. Lần thứ ba sẽ tử vong.';
      msg+=' (Thất bại lần '+S.fails+'/3)';
      say(msg,'b');
      if(S.fails>=3)die('Lôi kiếp giáng thế, kinh mạch đan điền vỡ vụn, tâm ma thôn phệ, thân vẫn đạo tiêu!');
      else if(age()>=S.life)die();
    }
  }
}
function eatPill(){
  if(S.dead||S.pill<1||S.realm>=TOP||S.qi>=need())return;
  S.pill--;
  const q=Math.min(Math.floor(need()*0.15),need()-S.qi); // 15% lượng tu vi tối đa của cảnh giới hiện tại
  S.qi+=q;
  say("Uống Tụ Linh Đan, tu vi tăng "+q.toLocaleString('vi-VN')+".","g");
}
let rt=null;
function stopRoll(){if(rt){clearInterval(rt);rt=null}}
function toggleRoll(){
  if(rt){stopRoll();render();return}if(S.rolled)return;
  S.rolled=true;
  reroll();
  render();save();   // lưu ngay: F5 không thể chọn lại linh căn
}
function startLife(){
  S.name=$("nameIn").value.trim().slice(0,20);if(!S.name)return;stopRoll();S.rolling=false;setTimeout(startAuto,0);
  say(S.name+" là thiếu niên 16 tuổi, sinh ra với "+S.root+", thể chất "+S.tname+" (x"+S.mult+"). Trong tay có chiếc bình nhỏ màu xanh kỳ lạ, có thể thúc linh thảo mau lớn. Hãy sống sót và tu tiên.","y");
  render();save();
}
function stopAuto(){if(auto){clearInterval(auto);auto=null}}
function startAuto(){
  if((EventEngine.isEnabled()&&EventEngine.hasPending(S))||auto||S.dead||S.rolling||S.ev!=null||fxBusy||(typeof bagOpen!=='undefined'&&bagOpen)||(typeof tribuOn!=='undefined'&&tribuOn)||S.realm>=TOP)return;
  auto=setInterval(()=>{
    if(S.paused||S.qi>=need()){
      advance(STEP(),true);
      finishActivity('general');
    }else cult(STEP());
    render();save();
  },AUTOMS());
  render();
}
function toggleAuto(){
  S.paused=!S.paused;
  startAuto();
  save();
  render();
}
function render(){
  const dead=S.dead,max=S.realm<TOP?need():1;
  let eeEv=(typeof EventEngine!=='undefined'&&EventEngine.isEnabled()&&EventEngine.hasPending(S))?EventEngine.get(S.ee.pending):null;
  if(eeEv&&!EventEngine.isEventEligible(eeEv,S,S.ee.pendingActivity||undefined)){
    EventEngine.clearPending(S);
    eeEv=null;
  }
  const hasLeg=S.ev!=null&&!S.dead;
  const hasEv=(hasLeg||!!eeEv)&&!S.dead&&!fxBusy;
  $("ev").hidden=!hasEv;
  if(hasEv){
    const im=$("evim"),box=$("evO");
    const imageKey=hasLeg?EV[S.ev].img:eeEv.img;
    const src=Object.hasOwn(IMG,imageKey)?IMG[imageKey]:null;
    if(src!==im.dataset.k){
      im.hidden=true;
      if(src){
        im.dataset.k=src;
        im.onload=()=>{im.hidden=false};
        im.onerror=()=>{im.hidden=true};
        im.src=src;
      }else{
        delete im.dataset.k;im.onload=null;im.onerror=null;im.removeAttribute('src');
      }
    }
    const description=$("evDesc");
    description.textContent=hasLeg?'':eeEv.description;
    description.hidden=!description.textContent||description.textContent===eeEv?.title;
    if(hasLeg){
      const e=EV[S.ev];$("evT").textContent=e.t;
      box.innerHTML='';e.o.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o.l;b.disabled=!!(o.ok&&!o.ok());b.onclick=()=>pick(i);box.appendChild(b)});
    }else{
      $("evT").textContent=eeEv.title;
      box.innerHTML='';EventEngine.getChoicesFor(eeEv,S).forEach(c=>{const b=document.createElement('button');b.textContent=c.label+(c.def.failure?.effects?.hurt?" · Có thể bị thương":"");b.disabled=!c.enabled;b.onclick=()=>{EventEngine.choose(S,c.id);if(!S.dead&&age()>=S.life)die();render();save();startAuto()};box.appendChild(b)});
    }
  }
  $("roll").hidden=!S.rolling;
  $("continueGame").hidden=!previewingNewLife;
  $("emptySlot").hidden=previewingNewLife||S.gen>1||!S.rolling;
  $("rCont").hidden=!S.legacy;
  $("rCont").textContent=S.legacy+" Đạo duyên mang theo · tốc độ ×"+Math.min(10,1+.05*S.legacy).toFixed(2);
  $("rGen").textContent=S.gen;$("rN").textContent=S.rolls;
  $("rRoot").textContent=S.rolled?S.root:"Linh căn chưa xác định";$("rTal").textContent=S.rolled?"Thể chất: "+S.tname:"Thể chất chưa xác định";
  $("rMult").textContent=S.rolled?"Tốc độ tu luyện x"+S.mult+(NOTE[S.tname]?". "+NOTE[S.tname]:"")+(S.tl?". Kết Đan không có bình cảnh.":""):"Hãy chọn linh căn và thể chất của ngươi.";
  $("rAuto").textContent=S.rolled?"Đã chọn":"Chọn linh căn và thể chất";
  $("rAuto").disabled=S.rolled;
  const roots=["Ngụy","Chân","Biến dị","Thiên"];
  const rarity=roots.findIndex(prefix=>S.root.startsWith(prefix));
  $("rRoot").dataset.rarity=S.rolled?rarity:"";
  if(S.rolled)$("rMult").textContent+=" · Tỉ lệ linh căn "+[60,33,5,2][rarity]+"%.";
  if(S.rolled&&rarity===0)$("rMult").textContent+=" Kiếp đầu khó vượt Trúc Cơ. Đạo duyên sẽ giúp kiếp sau tu luyện nhanh hơn.";
  $("rGo").disabled=!S.rolled||!$("nameIn").value.trim();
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
  $("qi").textContent=S.realm<TOP?"Tu vi "+Math.floor(S.qi).toLocaleString("vi-VN")+" / "+max.toLocaleString("vi-VN"):"Đã phi thăng";
  $("ring").style.setProperty("--p",S.realm<TOP?Math.min(100,S.qi/max*100):100);
  $("pname").textContent=S.name||"";
  $("root").textContent=S.root+", thể chất "+S.tname+" · Tu luyện thường: "+cultivationGain(1,'cultivation').toLocaleString("vi-VN",{maximumFractionDigits:2})+" tu vi/tháng";
  $("age").textContent=age()+" / "+(S.life>=99999?"∞":S.life);
  $("stone").textContent=S.stone;
  if(typeof renderEventStatuses==='function')renderEventStatuses();
  $("legacy").textContent=S.legacy;
  $("gen").textContent=S.gen;
  $("lifebar").style.width=Math.min(100,age()/S.life*100)+"%";
  const warn=!dead&&S.life<99999&&S.life-age()<=5;
  $("lifebar").classList.toggle("warn",warn);$("age").classList.toggle("warn",warn);
  const full=S.qi>=max&&S.realm<TOP;
  $("bCult").disabled=dead||full||S.realm>=TOP;
  $("bYear").disabled=dead||full||S.realm>=TOP;
  $("bCult").textContent="Tu luyện ("+fmtT(STEP())+")";
  $("bAuto").disabled=dead||full;
  $("bAuto").textContent=full?"Tu vi viên mãn · chờ đột phá":S.paused?"Bật lại tự tu luyện · tuổi vẫn tăng":"Tạm dừng tự tu luyện";
  $("ring").classList.toggle("active",!!auto);
  $("bYear10").textContent="Bế quan ("+fmtT(retreatMonths()*2)+")";
  $("bYear").textContent="Bế quan ("+fmtT(retreatMonths())+")";
  $("bYear10").hidden=S.realm<1;
  $("bYear10").disabled=dead||full||S.realm>=TOP;
  $("bExp").disabled=dead;
  $("bPlant").disabled=dead;
  $("bAlch").disabled=dead||S.herb<3;
  $("inv").innerHTML='<span class="inv-chip">Linh thảo <b>'+S.herb+'</b>'+(S.herb?' <em>('+QN[Math.round(avgQ())]+')</em>':'')+'</span>'
    +'<span class="inv-chip">Tụ Linh Đan <b>'+S.pill+'</b></span>'
    +'<span class="inv-chip">Hồi Thương Đan <b>'+S.heal+'</b></span>'
    +'<span class="inv-chip">Kinh nghiệm luyện đan <b>'+S.alch+'</b></span>'
    +'<span class="inv-chip'+(S.hurt?' hurt':'')+'">Thương thế <b>'+["không","nhẹ","nặng"][S.hurt||0]+'</b></span>';
  $("bAlchH").disabled=dead||S.herb<3;
  $("bAlchB").hidden=S.realm>=TOP;
  $("bAlchB").disabled=dead||S.realm>=TOP||S.herb<bdHerbs();
  const recipes=[["bAlch","Tụ Linh Đan","qi",3,"tăng tu vi"],["bAlchH","Hồi Thương Đan","heal",3,"chữa thương"]];
  if(S.realm<TOP)recipes.push(["bAlchB",BDAN[S.realm],"bd",bdHerbs(),"dùng khi đột phá"]);
  for(const [id,name,type,cost,effect] of recipes){
    $(id).textContent=name+" ("+effect+"): "+cost+" linh thảo · "+Math.round(alchP(type)*100)+"% thành công"+(S.herb<cost?" · thiếu "+(cost-S.herb):"")+".";
  }
  $("bPlant").textContent="Thúc linh thảo bằng bình ("+fmtT(plantT())+")";
  $("bHealS").disabled=dead||!S.hurt||S.stone<2;
  $("bBag").disabled=S.rolling||S.dead;
  
  
  
  $("bStone").disabled=dead||S.realm>=TOP||S.stone<ptCost()||S.boost>=3;
  $("bStone").textContent=S.realm>=TOP?"Pháp trận":"Bày "+PT[Math.min(S.realm,8)]+" · "+ptCost()+" linh thạch · "+S.boost+"/3";
  const p=S.realm<TOP?(S.tl&&S.realm===1?100:Math.max(5,Math.min(95,Math.round((CHANCE[S.realm]+.1*S.boost+Math.min(.01*S.legacy,.3)-.15*(S.hurt||0))*100)))):0;
  $("bBreak").textContent=dead?"Chuyển thế luân hồi":"Đột phá"+(S.realm<TOP?" ("+p+"%)":"")+(S.fails?" - thất bại "+S.fails+"/3"+(S.fails>=2?", nguy hiểm!":""):"");
  $("bBreak").disabled=!dead&&!canBreak();
  const hint=$("brkHint");
  const seeking=!dead&&needsInsight(S);
  $("bInsight").hidden=!seeking;
  $("bStudy").hidden=!seeking||!EventEngine.isEnabled();
  $("bStudy").disabled=!(S.ee?.items?.scrollFragment>0);
  if(dead||S.realm>=TOP)hint.textContent="";
  else{const okp=bdHave()>=1,okt=!needPT()||S.boost>=1;
    hint.textContent="Điều kiện đột phá: tu vi "+(full?"đủ":"chưa đủ")+"; "+BDAN[S.realm]+" "+bdHave()+"/1"+(needPT()?"; "+PT[S.realm]+(S.boost>=1?" đã đủ":" tầng "+S.boost+"/1"):"");
    if(S.realm>=3)hint.textContent+=seeking?" · Chưa ngộ đạo. Bế quan tự ngộ, dùng 1 mảnh tàn quyển hoặc tìm cao nhân chỉ điểm.":" · Đã ngộ đạo.";
    hint.style.color=(full&&okp&&okt&&!seeking)?"var(--jade)":"var(--seal)"}
  if(!dead&&fatalRisk())hint.textContent+=". Nếu thất bại, nguy cơ tử vong vì tâm ma: "+Number((fatalRisk()*100).toFixed(1))+"%.";
  if(!dead&&S.fails>=2)hint.textContent+=" Thất bại lần nữa sẽ tử vong.";
  document.querySelector(".col-right").classList.toggle("ascended",S.realm===TOP);
  $("actionTitle").textContent=S.realm===TOP?"Đắc đạo · Kiếp thứ "+S.gen:"Tu luyện";
  $("bHealS").textContent=!S.hurt?"Chữa thương · Không có thương thế":S.stone<2?"Chữa thương · Thiếu "+(2-S.stone)+" linh thạch":"Chữa thương · 2 linh thạch";
  if(fxBusy&&$("fxres").hidden)return;
  if($("log")._last===S.log[0])return;
  $("log")._last=S.log[0];
  $("log").innerHTML=S.log.map(l=>'<p class="'+(['g','b','y'].includes(l.c)?l.c:'')+'">'+l.t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')+'</p>').join("");
}
$("bCult").onclick=()=>{cult(STEP());render();save()};
function retreatMonths(){return Math.max(12,STEP()*5)}
function requestRetreat(months){
  const go=()=>bequan(months);
  if(S.m+months>=S.life*12)askConfirm("Bế quan "+fmtT(months)+" có thể khiến ngươi hết thọ nguyên. Tiếp tục?",go,"Vẫn bế quan","Hủy");
  else go();
}
$("bAuto").onclick=toggleAuto;
function seekInsight(study){
  const months=study?12:36;
  const go=()=>{
    if(S.dead||!needsInsight(S)||(study&&!(S.ee?.items?.scrollFragment>0)))return;
    if(study&&!--S.ee.items.scrollFragment)delete S.ee.items.scrollFragment;
    advance(months,true);
    if(!S.dead){
      S.insightRealm=S.realm;
      say((study?"Nhờ tham ngộ tàn quyển":"Sau ba năm bế quan tự ngộ")+", ngươi đã ngộ đạo ở cảnh giới "+REALMS[S.realm]+".","g");
      finishActivity('quan');
    }
    render();save();
  };
  if(S.m+months>=S.life*12)askConfirm("Tham ngộ lần này có thể khiến ngươi hết thọ nguyên. Tiếp tục?",go,"Tiếp tục","Hủy");
  else go();
}
$("bInsight").onclick=()=>seekInsight(false);
$("bStudy").onclick=()=>seekInsight(true);
$("bYear").onclick=()=>requestRetreat(retreatMonths());
$("bYear10").onclick=()=>requestRetreat(retreatMonths()*2);
$("bExp").onclick=()=>thamhiem();
$("bPlant").onclick=()=>{plant();render();save()};
$("rAuto").onclick=toggleRoll;
$("rGo").onclick=requestStart;
$("fxok").onclick=fxClose;
$("nameIn").onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&!$("rGo").disabled)requestStart()};
$("nameIn").oninput=render;
$("bHealS").onclick=()=>{healStone();render();save()};
$("bAlch").onclick=()=>{alchemy("qi");render();save()};
$("bAlchH").onclick=()=>{alchemy("heal");render();save()};
$("bAlchB").onclick=()=>{alchemy("bd");render();save()};
$("bStone").onclick=()=>{useStone();render();save()};
$("bBreak").onclick=()=>{if(S.dead)reborn();else if(!tribuOn&&canBreak()){tribuOn=true;stopAuto();tribulation()}};
function showMenu(){
  stopAuto();
  const saved=load();
  const playable=saved&&!saved.rolling&&!saved.dead;
  const slot=$("continueGame");
  slot.disabled=!playable;
  $("saveInfo").textContent=playable?[saved.name,REALMS[saved.realm],"Kiếp "+saved.gen].join(" · "):"Chưa có lưu game";
  previewingNewLife=!!playable;
  S=playable||!saved?newLife(0,1):saved;
  $("nameIn").value=S.name||"";
  render();
  if(S.dead){S.deathShown=false;deathCard()}
}
function requestStart(){
  if($("rGo").disabled)return;
  const saved=previewingNewLife&&load();
  const begin=()=>{previewingNewLife=false;startLife()};
  if(saved)askConfirm("Thay thế bản lưu của "+saved.name+" để bắt đầu từ kiếp 1?",begin,"Thay thế","Hủy");
  else begin();
}
$("continueGame").onclick=()=>{
  const saved=load();
  if(!saved||saved.dead||saved.rolling){showMenu();return}
  previewingNewLife=false;
  S=saved;
  $("nameIn").value=S.name;
  render();startAuto();
};
$("backToMenu").onclick=()=>{
  save();
  $("reduceFx").closest("details").open=false;
  showMenu();
};
$("verBadge").textContent=APP_VERSION;
addEventListener("pagehide",save);
document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});
showMenu();
