/* Views read the live save. LinhDuoc validates and applies each garden action once. */
const gardenTabs=['Linh Điền','Kho Linh Dược','Hạt giống','Bình Dưỡng Linh'];
let gardenTab=0,gardenSlot=0,gardenSeed='',gardenSort='potency',gardenSearch='',gardenElement='',gardenQuality='';
const seedLabel=k=>(k.startsWith('ancient:')?'Hạt cổ ':'Hạt ')+LinhDuoc.seedSpecies(k).name;
const gardenGrowth=ratio=>Math.min(1,.25+ratio*.65);
const GARDEN_SEED_ART='img/cinema/spirit-seed.webp';
function gardenStageArt(stage){
  if(stage.ratio<.25)return GARDEN_SEED_ART;
  if(stage.ratio<.55)return 'img/linh-duoc/seedling.webp';
  return stage.sp.art;
}
const searchKey=value=>value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').trim();

function gardenNode(tag,text,cls){
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function gardenArt(src,cls=''){
  const image=gardenNode('img',undefined,cls);
  image.alt='';image.src=src;
  return image;
}
function gardenButton(title,action,disabled=false){
  const button=gardenNode('button',title);
  button.type='button';button.disabled=disabled;button.onclick=action;
  return button;
}
function gardenMeter(label,value,max,cls){
  const meter=gardenNode('progress',undefined,cls);
  meter.max=max;meter.value=value;meter.setAttribute('aria-label',label);
  return meter;
}
function gardenFacts(pairs,cls='garden-facts'){
  const list=gardenNode('dl',undefined,cls);
  for(const [label,value] of pairs){
    const item=gardenNode('div');
    item.append(gardenNode('dt',label),gardenNode('dd',value));
    list.append(item);
  }
  return list;
}
function gardenEmpty(art,title,description,action){
  const state=gardenNode('section',undefined,'garden-empty');
  state.append(gardenArt(art),gardenNode('h3',title),gardenNode('p',description));
  if(action)state.append(action);
  return state;
}
function focusGardenPlot(){
  $('gardenBody').querySelector('.plot[aria-pressed=true]')?.focus({preventScroll:true});
}
function gardenAct(action,index,key){
  if(!gardenOpen||fxBusy||activeBatch||pendingEncounter())return;
  const before=LinhDuoc.stage(S,index);
  let text,captions,rareHarvest=false;
  if(action==='sowing'){
    if(!LinhDuoc.sow(S,index,key))return;
    text='Đã gieo '+seedLabel(key)+' vào ô '+(index+1)+'.';
    captions=['Đặt hạt xuống luống đất…','Phủ đất quanh hạt…',text];
  }else if(action==='nurturing'){
    if(!LinhDuoc.nurture(S,index))return;
    text='Đã dùng '+before.cost+' linh dịch · Rút ngắn chờ thêm '+fmtT(before.boost/LinhDuoc.growthRate)+'.';
    captions=['Nghiêng Bình Dưỡng Linh…','Linh dịch thấm vào rễ…',text];
  }else{
    const crop=LinhDuoc.harvest(S,index);
    if(!crop)return;
    rareHarvest=crop.q===3||crop.mut;
    text='Thu 1 gốc '+before.sp.name+' · '+QN[crop.q]+(crop.mut?' · Biến dị':'')+' · '+fmtNum(crop.age)+' năm'+(crop.seed?' · nhận lại 1 hạt':'')+'.';
    captions=['Thu cây khỏi luống đất…','Cất dược liệu vào kho…',text];
    say(text,'g','herb');
  }
  const after=LinhDuoc.stage(S,index);
  const fromSeeds=gardenTab===2;
  gardenSlot=index;gardenTab=0;
  save();render();drawGarden();
  if(fromSeeds)$('gardenBody').scrollTop=0;
  $('gardenMessage').textContent=text;
  if(reducedEffects()||!rareHarvest){
    focusGardenPlot();return;
  }
  fxShow('garden',captions,{title:action==='sowing'?'Gieo hạt':action==='nurturing'?'Dưỡng linh thảo':'Thu hoạch',
    art:action==='sowing'?GARDEN_SEED_ART:gardenStageArt(after||before),
    lines:[action==='sowing'?'Đã gieo hạt vào ô '+(index+1)+'.':action==='nurturing'?text:text.replace('Thu 1 gốc '+before.sp.name+' · ','')],
    garden:{action,name:action==='sowing'?LinhDuoc.seedSpecies(key).name:before.sp.name},
    onClose:()=>setTimeout(focusGardenPlot,0)},{gardenScene:{action,
      before:before?gardenStageArt(before):null,after:after?gardenStageArt(after):null,
      from:gardenGrowth(before?.ratio||0),to:gardenGrowth(after?.ratio||0)}});
}
function gardenBatch(action,key){
  if(!gardenOpen||fxBusy||activeBatch||pendingEncounter())return;
  const slots=LinhDuoc.slots(S);
  let done=0;
  for(let i=0;i<slots;i++){
    if(action==='sowing'){
      if(LinhDuoc.sow(S,i,key))done++;
    }else if(LinhDuoc.stage(S,i)?.ready){
      if(LinhDuoc.harvest(S,i))done++;
    }
  }
  if(!done)return;
  const message=action==='sowing'?'Đã gieo '+done+' hạt vào các ô trống.':'Đã thu hoạch '+done+' gốc linh thảo.';
  if(action!=='sowing')say(message,'g','herb');
  save();render();drawGarden();
  $('gardenMessage').textContent=message;
}
function drawPlot(grid,index,unlocked){
  const a=LinhDuoc.stage(S,index),locked=index>=unlocked;
  const state=locked?'locked':!a?'empty':a.ready?'mature':'growing';
  const status=locked?'Chưa mở':!a?'Trống':a.ready?'Có thể thu hoạch':a.label;
  const note=locked?'Mở khi đạt '+REALMS[(index-1)*2]:!a?'Gieo hạt':a.sp.name;
  const button=gardenButton('',()=>{
    gardenSlot=index;$('gardenMessage').textContent='';drawGarden();focusGardenPlot();
  },locked);
  button.className='plot';button.dataset.state=state;
  button.setAttribute('aria-pressed',String(index===gardenSlot));
  button.setAttribute('aria-label','Ô '+(index+1)+' · '+status+' · '+note);
  const art=gardenNode('span',undefined,'plot-art');
  if(a){
    art.append(gardenArt(gardenStageArt(a)));
    art.style.setProperty('--growth',gardenGrowth(a.ratio));
  }else art.append(gardenNode('span',locked?'◇':'+','plot-mark'));
  art.setAttribute('aria-hidden','true');
  button.append(gardenNode('strong','Ô đất '+(index+1),'plot-number'),art,
    gardenNode('span',status,'plot-state'),gardenNode('small',note,'plot-note'));
  if(a&&!a.ready)button.append(gardenMeter('Tiến độ trưởng thành',a.ratio,1,'plot-progress'));
  grid.append(button);
}
function drawPlanting(details,d){
  const keys=Object.keys(d.seeds).filter(k=>LinhDuoc.seedSpecies(k).realm<=S.realm);
  details.append(gardenNode('h3','Gieo hạt'),gardenNode('p','Chọn hạt giống để gieo vào ô đất '+(gardenSlot+1)+'.'));
  if(!keys.length){
    details.append(gardenNode('p','Chưa có hạt phù hợp với cảnh giới hiện tại. Có thể tìm hạt khi Ngoại du hoặc khi gặp thương nhân trong lúc Ngoại du.'),
      gardenButton('Xem hạt giống',()=>switchGardenTab(2,true)));
    return;
  }
  const select=gardenNode('select'),preview=gardenNode('div',undefined,'plant-preview');
  select.setAttribute('aria-label','Chọn hạt giống');
  for(const key of keys)select.add(new Option(seedLabel(key)+' ×'+fmtNum(d.seeds[key]),key));
  gardenSeed=keys.includes(gardenSeed)?gardenSeed:keys[0];
  select.value=gardenSeed;
  const paint=()=>{
    const sp=LinhDuoc.seedSpecies(gardenSeed),text=gardenNode('div');
    const time=(gardenSeed.startsWith('ancient:')?sp.months*.75:sp.months)/LinhDuoc.growthRate;
    text.append(gardenNode('h4',sp.name),gardenNode('small',sp.element+' · '+sp.rarity),
      gardenFacts([['Trưởng thành sau',fmtT(time)],['Thu hoạch','1 gốc']]));
    preview.replaceChildren(gardenArt(sp.art),text);
  };
  select.onchange=()=>{gardenSeed=select.value;paint()};
  const sow=gardenButton('Gieo vào ô '+(gardenSlot+1),()=>gardenAct('sowing',gardenSlot,select.value));
  sow.className='main';
  const actions=gardenNode('div',undefined,'garden-actions');
  actions.append(sow,gardenButton('Gieo mọi ô trống',()=>gardenBatch('sowing',select.value)));
  details.append(select,preview,actions);paint();
}
function drawGrowing(details,d,a){
  const header=gardenNode('div',undefined,'plant-preview'),text=gardenNode('div');
  text.append(gardenNode('h3',a.sp.name),gardenNode('small',a.sp.element+' · '+a.sp.rarity),
    gardenNode('p',a.ready?a.label+' · '+fmtNum(a.age)+' năm dược tính':a.label+' · Chín sau '+fmtT(Math.max(0,a.sp.months-d.plots[gardenSlot].g)/LinhDuoc.growthRate)));
  header.append(gardenArt(gardenStageArt(a)),text);details.append(header);
  const level=Math.min(a.level+1,3),grown=d.plots[gardenSlot].g,target=level*a.sp.months;
  const progress=a.level===3?1:(grown-a.level*a.sp.months)/a.sp.months;
  const remaining=Math.max(0,target-grown);
  const next=[100,500,1000][level-1]*(a.sp.realm+1);
  details.append(gardenNode('p',remaining?'Mốc '+fmtNum(next)+' năm · còn '+fmtT(remaining/LinhDuoc.growthRate):'Đã đạt niên đại tối đa.','garden-progress-label'),
    gardenMeter('Tiến độ tới mốc niên đại',progress,1));
  const care=d.plots[gardenSlot].care,shift=.07*care+.06*(Math.max(1,a.level)-1),bound=x=>Math.max(0,Math.min(1,x-shift));
  const probabilities=[bound(.43),bound(.78)-bound(.43),bound(1.02)-bound(.78),1-bound(1.02)];
  details.append(gardenNode('p','Đã dưỡng '+care+'/3 · Phẩm dự kiến: '+probabilities.map((p,i)=>QN[i]+' '+Math.round(p*100)+'%').join(' · ')));
  if(a.level>=2)details.append(gardenNode('p','Thu hoạch nhận thêm 1 hạt giống.'));
  if(a.ready)details.append(gardenNode('p','Thu 1 gốc · Dược lực tối thiểu '+fmtNum(LinhDuoc.potency({age:a.age,q:0,mut:false}))+'.'));
  const buttons=gardenNode('div',undefined,'garden-actions');
  const nurtureLabel=!a.boost?'Đã đạt trần tuổi':d.liquid<a.cost?'Thiếu '+fmtDecimal(a.cost-d.liquid)+' linh dịch':'Tưới · '+a.cost+' dịch';
  const nurture=gardenButton(nurtureLabel,()=>gardenAct('nurturing',gardenSlot),!a.boost||d.liquid<a.cost);
  if(a.boost&&d.liquid>=a.cost)nurture.append(gardenNode('small','Rút ngắn chờ '+fmtT(a.boost/LinhDuoc.growthRate)));
  const harvest=gardenButton('Thu hoạch',()=>gardenAct('harvesting',gardenSlot),!a.ready);
  harvest.className='main';
  buttons.append(nurture,harvest);details.append(buttons);
}
function drawField(body,d){
  const grid=gardenNode('div',undefined,'garden-grid'),details=gardenNode('aside',undefined,'garden-detail');
  const unlocked=LinhDuoc.slots(S);
  gardenSlot=Math.min(gardenSlot,unlocked-1);
  const ready=Array.from({length:unlocked},(_,i)=>LinhDuoc.stage(S,i)).filter(stage=>stage?.ready).length;
  if(ready>1){
    const toolbar=gardenNode('div',undefined,'garden-field-toolbar');
    toolbar.append(gardenButton('Thu hoạch tất cả ('+ready+')',()=>gardenBatch('harvesting')));
    body.append(toolbar);
  }
  body.append(grid,details);
  for(let i=0;i<d.plots.length;i++)drawPlot(grid,i,unlocked);
  if(unlocked<d.plots.length){
    const remaining=d.plots.length-unlocked;
    grid.append(gardenNode('p',remaining+' ô đất sẽ mở ở '+
      Array.from({length:remaining},(_,i)=>REALMS[(unlocked+i-1)*2]).join(', ')+'.','plot-locked-summary'));
  }
  const a=LinhDuoc.stage(S,gardenSlot);
  if(a)drawGrowing(details,d,a);
  else drawPlanting(details,d);
}
function gardenLot(lot){
  const sp=LinhDuoc.byId.get(lot.id),row=gardenNode('details',undefined,'garden-lot');
  const head=gardenNode('summary'),text=gardenNode('span',undefined,'lot-description');
  text.append(gardenNode('strong',sp.name),gardenNode('small',QN[lot.q]+(lot.mut?' · Biến dị':'')+' · '+fmtNum(lot.age)+' năm'),
    gardenNode('small','Dược lực '+fmtNum(LinhDuoc.potency(lot))));
  head.append(gardenArt(sp.art),text,gardenNode('strong','×'+fmtNum(lot.n),'lot-count'));
  const bonus=LinhDuoc.lotBonus(lot);
  row.append(head,gardenNode('p',sp.element+' · '+sp.rarity+'. Nếu cả lần luyện dùng lô này: +'+fmtDecimal(100*bonus)+
    ' điểm % thành công (tối đa 92%) và '+fmtDecimal(2+50*bonus)+'% Cực phẩm khi thành đan.','lot-details'));
  const lock=gardenButton(lot.locked?'Mở khóa lô':'Khóa lô',()=>{
    lot.locked=!lot.locked;
    if(lot.locked&&S.ingredientPreference==='lot:'+LinhDuoc.lotKey(lot))S.ingredientPreference='auto';
    LinhDuoc.sync(S).lots=LinhDuoc.sync(S).lots.filter(b=>b.n>0);
    drawGarden();save();
  });
  lock.setAttribute('aria-pressed',String(!!lot.locked));
  row.append(lock);
  return row;
}
function gardenStore(body,d){
  if(!S.herb){
    body.append(gardenEmpty('img/linh-duoc/thanh-nguyen.webp','Kho đang trống',
      'Thu hoạch trong Linh Điền, thu nhanh ven núi hoặc tìm dược liệu khi Ngoại du.',
      gardenButton('Về Linh Điền',()=>switchGardenTab(0,true))));
    return;
  }
  const bar=gardenNode('div',undefined,'garden-search'),list=gardenNode('div',undefined,'garden-list');
  const input=gardenNode('input');
  input.type='search';input.value=gardenSearch;input.placeholder='Tìm linh thảo…';input.setAttribute('aria-label','Tìm linh thảo');
  const sort=gardenNode('select');sort.setAttribute('aria-label','Sắp xếp dược liệu');
  for(const [v,n] of [['potency','Dược lực'],['age','Niên đại'],['q','Phẩm chất'],['n','Số lượng']])sort.add(new Option(n,v));
  sort.value=gardenSort;
  const element=gardenNode('select');element.setAttribute('aria-label','Lọc thuộc tính');element.add(new Option('Mọi thuộc tính',''));
  for(const e of new Set(d.lots.map(b=>LinhDuoc.byId.get(b.id).element)))element.add(new Option(e,e));
  element.value=gardenElement;if(!element.value)gardenElement='';
  const quality=gardenNode('select');quality.setAttribute('aria-label','Lọc phẩm chất');quality.add(new Option('Mọi phẩm chất',''));
  for(let q=0;q<4;q++)quality.add(new Option(QN[q],String(q)));
  quality.value=gardenQuality;
  const reset=()=>{
    gardenSearch=gardenElement=gardenQuality='';
    input.value=element.value=quality.value='';paint();input.focus();
  };
  const paint=()=>{
    list.replaceChildren();
    const query=searchKey(gardenSearch),value=b=>gardenSort==='potency'?LinhDuoc.potency(b):b[gardenSort];
    const filtered=d.lots.filter(b=>{
      const sp=LinhDuoc.byId.get(b.id);
      return (!gardenElement||sp.element===gardenElement)&&(!gardenQuality||String(b.q)===gardenQuality)&&searchKey(sp.name).includes(query);
    }).sort((a,b)=>value(b)-value(a));
    const other=S.herb-d.lots.reduce((sum,b)=>sum+b.n,0);
    if(other>0&&!gardenElement&&!gardenQuality&&searchKey('Linh thảo chung').includes(query)){
      const row=gardenNode('article',undefined,'garden-lot common-lot');
      row.append(gardenArt(IMG.itemHerb),gardenNode('span','Linh thảo chung'),gardenNode('strong','×'+fmtNum(other),'lot-count'),
        gardenNode('small','Chưa phân loài và niên đại'));
      list.append(row);
    }
    if(!filtered.length&&!list.children.length){
      list.append(gardenEmpty('img/linh-duoc/thanh-nguyen.webp','Không tìm thấy dược liệu',
        'Thử từ khóa khác hoặc bỏ bộ lọc để xem lại kho.',gardenButton('Xóa bộ lọc',reset)));
      return;
    }
    let shown=0;
    const next=gardenButton('',()=>appendPage());
    const appendPage=()=>{
      next.remove();
      const start=shown,end=Math.min(start+24,filtered.length);
      for(;shown<end;shown++)list.append(gardenLot(filtered[shown]));
      if(shown<filtered.length){next.textContent='Xem thêm · còn '+fmtNum(filtered.length-shown)+' lô';list.append(next)}
      if(start)list.querySelectorAll('summary')[start]?.focus();
    };
    appendPage();
  };
  input.oninput=()=>{gardenSearch=input.value;paint()};
  sort.onchange=()=>{gardenSort=sort.value;paint()};
  element.onchange=()=>{gardenElement=element.value;paint()};
  quality.onchange=()=>{gardenQuality=quality.value;paint()};
  bar.append(input,element,quality,sort);body.append(bar,list);paint();
}
function drawSeeds(body,d){
  const list=gardenNode('div',undefined,'seed-list'),index=d.plots.slice(0,LinhDuoc.slots(S)).indexOf(null);
  for(const key of Object.keys(d.seeds)){
    const sp=LinhDuoc.seedSpecies(key),row=gardenNode('article',undefined,'seed-row');
    const info=gardenNode('div'),name=gardenNode('div',undefined,'seed-name');
    const locked=sp.realm>S.realm,blocked=locked||index<0;
    name.append(gardenNode('h3',seedLabel(key)),gardenNode('strong','×'+fmtNum(d.seeds[key]),'lot-count'));
    info.append(name,gardenNode('small',sp.element+' · '+sp.rarity),
      gardenNode('p','Cảnh giới yêu cầu · '+REALMS[sp.realm]),
      gardenNode('small',key.startsWith('ancient:')?'Hạt cổ · Bắt đầu ở 25% chu kỳ':'Trưởng thành sau '+fmtT(sp.months)));
    const button=gardenButton(locked?'Cần đạt '+REALMS[sp.realm]:index<0?'Các ô đang có cây':'Gieo vào ô '+(index+1),
      ()=>gardenAct('sowing',index,key),blocked);
    row.append(gardenArt(sp.art),info,button);list.append(row);
  }
  if(list.children.length)body.append(list);
  else body.append(gardenEmpty(GARDEN_SEED_ART,'Chưa có hạt giống','Tìm hạt khi Ngoại du hoặc khi gặp thương nhân trong lúc Ngoại du.'));
  if(S.ee?.items?.mysterySeed)body.append(gardenNode('p','Hạt giống bí ẩn nằm trong Túi trữ vật và được gieo qua cơ duyên riêng.','garden-note'));
}
function drawBottle(body,d){
  const panel=gardenNode('section',undefined,'bottle-view'),content=gardenNode('div');
  const max=LinhDuoc.capacity(S),missing=LinhDuoc.springRoom(S);
  panel.dataset.state=missing?'recharging':'full';
  content.append(gardenNode('div',fmtDecimal(d.liquid)+' / '+fmtNum(max),'bottle-value'),
    gardenMeter('Linh dịch hiện có',d.liquid,max),gardenNode('strong',missing?'Đang tích linh dịch':'Đã đầy','bottle-state'),
    gardenFacts([['Hồi phục','+1 linh dịch / 2 tháng trong game'],
      ...(missing?[['Để đầy bình','Cần '+fmtDecimal(missing)+' linh dịch · '+fmtT(missing*2)]]:[]),
      ['Nguồn bổ sung','Tự tích theo thời gian trong game hoặc nhận từ cơ duyên linh tuyền.'],
      ['Cách dùng','Chọn cây trong Linh Điền rồi bấm Tưới để thúc sinh trưởng và tăng cơ hội thu dược liệu tốt.']]));
  panel.append(gardenArt('img/cinema/gourd.webp'),content);body.append(panel);
}
function drawGarden(){
  const d=LinhDuoc.sync(S),body=$('gardenBody'),unlocked=LinhDuoc.slots(S);
  body.replaceChildren();body.className=gardenTab===0?'garden-field':'';
  body.setAttribute('aria-labelledby','gardenTab'+gardenTab);
  for(let i=0;i<gardenTabs.length;i++){
    const tab=$('gardenTab'+i);
    tab.setAttribute('aria-selected',String(i===gardenTab));
    tab.setAttribute('tabindex',i===gardenTab?'0':'-1');
  }
  $('gardenTitle').textContent=gardenTabs[gardenTab];
  const occupied=d.plots.slice(0,unlocked).filter(Boolean).length;
  $('gardenOccupied').textContent=occupied+'/'+unlocked;
  $('gardenAvailable').textContent=String(unlocked-occupied);
  $('gardenLiquid').textContent=fmtDecimal(d.liquid)+'/'+fmtNum(LinhDuoc.capacity(S));
  if(gardenTab===0)drawField(body,d);
  if(gardenTab===1)gardenStore(body,d);
  if(gardenTab===2)drawSeeds(body,d);
  if(gardenTab===3)drawBottle(body,d);
}
let gardenTabAnimation;
function switchGardenTab(index,focus=false){
  if(!gardenOpen||fxBusy||index===gardenTab)return;
  gardenTab=index;$('gardenMessage').textContent='';drawGarden();
  const body=$('gardenBody');body.scrollTop=0;
  gardenTabAnimation?.cancel();
  if(!reducedEffects())gardenTabAnimation=body.animate([{opacity:.55},{opacity:1}],{duration:170,easing:'ease-out'});
  if(focus)$('gardenTab'+index).focus({preventScroll:true});
}
for(let i=0;i<gardenTabs.length;i++)$('gardenTab'+i).onclick=()=>switchGardenTab(i,true);
$('gardenTabs').onkeydown=e=>{
  let index=({ArrowLeft:(gardenTab+3)%4,ArrowRight:(gardenTab+1)%4,Home:0,End:3})[e.key];
  if(index===undefined)return;
  e.preventDefault();switchGardenTab(index,true);
};
function closeGarden(){
  if(fxBusy)return;
  gardenTabAnimation?.cancel();
  gardenOpen=false;$('gardenDialog').hidden=true;startAuto();
}
$('openGarden').onclick=()=>{
  if(pendingEncounter()){announceActivity('Hãy giải quyết cơ duyên đang chờ trước khi vào Linh Điền.');return}
  if(S.dead||S.rolling||fxBusy||activeBatch)return;
  stopAuto();gardenOpen=true;gardenSlot=0;gardenTab=0;gardenSeed='';gardenSearch=gardenElement=gardenQuality='';
  $('gardenMessage').textContent='';drawGarden();$('gardenBody').scrollTop=0;$('gardenDialog').hidden=false;
};
$('closeGarden').onclick=closeGarden;
