/* The reader is a view over the live save. All harvest and purchase validation belongs to LinhDuoc. */
const gardenTabs=['Linh Điền','Kho Linh Dược','Hạt giống','Bình Dưỡng Linh'];
let gardenTab=0,gardenSlot=0,gardenSort='potency',gardenSearch='',gardenElement='';
const seedLabel=k=>(k.startsWith('ancient:')?'Hạt cổ ':'Hạt ')+LinhDuoc.seedSpecies(k).name;
function gardenNode(tag,text,cls){
  const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;
}
function gardenArt(src,cls=''){
  const im=gardenNode('img',undefined,cls);im.alt='';im.src=src;return im;
}
function gardenButton(title,action,disabled=false){
  const b=gardenNode('button',title);b.type='button';b.disabled=disabled;b.onclick=action;return b;
}
function gardenUpdate(text,art,kind){
  save();render();drawGarden();$('gardenMessage').textContent=text;
  const target=$('gardenBody').querySelector('.garden-detail');
  const selected=$('gardenBody').querySelector('.plot[aria-pressed=true]');
  if(!art||!target||reducedEffects()){selected?.focus({preventScroll:true});return}
  const stamp=gardenNode('div',undefined,'garden-animation '+kind);
  const finish=()=>{
    if(!stamp.isConnected)return;
    const restoreFocus=stamp.contains(document.activeElement);
    stamp.remove();
    if(restoreFocus)selected?.focus({preventScroll:true});
  };
  const skip=gardenButton('Bỏ qua',finish);
  stamp.append(gardenArt(art),gardenNode('span',text),skip);
  target.append(stamp);skip.focus({preventScroll:true});setTimeout(finish,1400);
}
function drawField(body,d){
  const grid=gardenNode('div',undefined,'garden-grid'),details=gardenNode('aside',undefined,'garden-detail');
  body.append(grid,details);
  for(let i=0;i<6;i++){
    const locked=i>=LinhDuoc.slots(S),a=LinhDuoc.stage(S,i);
    const requirement=locked?'Mở khi đạt '+REALMS[(i-1)*2]:'';
    const b=gardenButton('',()=>{gardenSlot=i;$('gardenMessage').textContent='';drawGarden();$('gardenBody').querySelector('[aria-pressed="true"]')?.focus()},locked);
    b.className='plot';b.setAttribute('aria-pressed',String(i===gardenSlot));b.setAttribute('aria-label','Ô '+(i+1)+' · '+(a?.sp.name|| (locked?requirement:'Trống')));
    if(a){
      b.append(gardenArt(a.ratio<.25?'img/mysterySeed.png':a.sp.art,'growth-art'));
      b.style.setProperty('--growth',Math.min(1,.48+a.ratio*.52));b.append(gardenNode('strong',a.sp.name),gardenNode('small',a.ready?'Có thể thu hoạch':a.label+' · còn '+fmtDecimal(a.sp.months-d.plots[i].g)+' tháng'));
    }else b.append(gardenNode('b',locked?'◇':'+'),gardenNode('strong',locked?'Chưa mở':'Ô đất trống'),gardenNode('small',locked?requirement:'Gieo hạt'));
    grid.append(b);
  }
  const a=LinhDuoc.stage(S,gardenSlot);
  if(!a){
    details.append(gardenNode('h3','Gieo hạt'),gardenNode('p','Đất đã sẵn sàng. Chọn hạt từ túi để bắt đầu.'));
    const keys=Object.keys(d.seeds).filter(k=>LinhDuoc.seedSpecies(k).realm<=S.realm);
    if(!keys.length){details.append(gardenNode('p','Tìm hạt trên vách núi khi thám hiểm, hoặc trao đổi với thương nhân.'));return}
    const select=gardenNode('select');select.setAttribute('aria-label','Chọn hạt giống');
    for(const k of keys)select.add(new Option(seedLabel(k)+' ×'+d.seeds[k],k));
    details.append(select,gardenButton('Gieo vào ô '+(gardenSlot+1),()=>{
      if(LinhDuoc.sow(S,gardenSlot,select.value))gardenUpdate('Đã gieo '+seedLabel(select.value)+'.');
    }));return;
  }
  const b={age:a.age,q:0,mut:false};
  details.append(gardenArt(a.sp.art,'specimen'),gardenNode('h3',a.sp.name),gardenNode('small',a.sp.element+' · '+a.sp.rarity),gardenNode('p',a.sp.description),
    gardenNode('p',a.label+' · '+fmtNum(a.age)+' năm dược tính'),
    gardenNode('p',a.ready?'Thu được 1 gốc. Dược lực tối thiểu '+fmtNum(LinhDuoc.potency(b))+'. '+(a.ratio>=3?'Đã đạt niên đại tối đa.':'Có thể chờ thêm để tăng tuổi thuốc.'):'Cần thêm '+fmtDecimal(a.sp.months-d.plots[gardenSlot].g)+' tháng trong game.'));
  if(a.level<3){
    const next=[100,500,1000][a.level]*(a.sp.realm+1),months=(a.level+1)*a.sp.months-d.plots[gardenSlot].g;
    details.append(gardenNode('p','Mốc kế tiếp: '+fmtNum(next)+' năm sau '+fmtDecimal(months)+' tháng trong game.'));
  }else details.append(gardenNode('p','Có thể giữ cây tại đây đến khi thu hoạch trong kiếp này.'));
  const boost=a.boost;
  const nurtureLabel=boost===0?'Đã đạt niên đại tối đa':d.liquid<a.cost?'Thiếu '+fmtDecimal(a.cost-d.liquid)+' linh dịch để tưới':'Dưỡng · '+a.cost+' dịch (+'+fmtDecimal(boost)+' tháng)';
  details.append(gardenButton(nurtureLabel,()=>{
    if(LinhDuoc.nurture(S,gardenSlot))gardenUpdate('Linh dịch đã thấm vào rễ.',a.sp.art,'nurturing');
  },a.ratio>=3||d.liquid<a.cost),gardenButton('Thu hoạch',()=>{
    const crop=LinhDuoc.harvest(S,gardenSlot);if(!crop)return;
    const text='Thu '+a.sp.name+' · '+QN[crop.q]+(crop.mut?' · Biến dị':'')+' · '+fmtNum(crop.age)+' năm.';
    say(text,'g','herb');gardenUpdate(text,a.sp.art,'harvesting');
  },!a.ready));
}
function gardenStore(body,d){
  const bar=gardenNode('div',undefined,'garden-search'),list=gardenNode('div',undefined,'garden-list');
  const input=gardenNode('input');input.type='search';input.value=gardenSearch;input.placeholder='Tìm linh thảo…';input.setAttribute('aria-label','Tìm linh thảo');
  const select=gardenNode('select');select.setAttribute('aria-label','Sắp xếp dược liệu');
  for(const [v,n] of [['potency','Dược lực'],['age','Niên đại'],['q','Phẩm chất'],['n','Số lượng']])select.add(new Option(n,v));
  select.value=gardenSort;
  const element=gardenNode('select');element.setAttribute('aria-label','Lọc thuộc tính');element.add(new Option('Mọi thuộc tính',''));
  for(const e of new Set(d.lots.map(b=>LinhDuoc.byId.get(b.id).element)))element.add(new Option(e,e));element.value=gardenElement;
  const paint=()=>{
    list.replaceChildren();const value=b=>gardenSort==='potency'?LinhDuoc.potency(b):b[gardenSort];
    const filtered=d.lots.filter(b=>{const sp=LinhDuoc.byId.get(b.id);return (!gardenElement||sp.element===gardenElement)&&sp.name.toLocaleLowerCase('vi').includes(gardenSearch.toLocaleLowerCase('vi'))}).sort((a,b)=>value(b)-value(a));
    const appendLot=b=>{
      const sp=LinhDuoc.byId.get(b.id),row=gardenNode('details'),head=gardenNode('summary');
      head.append(gardenArt(sp.art),gardenNode('strong',sp.name+(b.mut?' · Biến dị':'')),gardenNode('span',QN[b.q]+' · ×'+b.n));row.append(head,gardenNode('p',sp.element+' · '+sp.rarity+' · '+fmtNum(b.age)+' năm · Dược lực '+fmtNum(LinhDuoc.potency(b))+'. Nếu cả mẻ dùng lô này: +'+fmtDecimal(100*LinhDuoc.lotBonus(b))+' điểm % thành công (tối đa 92%) và '+fmtDecimal(2+50*LinhDuoc.lotBonus(b))+'% Cực phẩm khi thành đan. '+sp.description));list.append(row);
    };
    let shown=0;
    const more=gardenButton('',()=>appendPage());
    const appendPage=()=>{
      more.remove();
      const start=shown,end=Math.min(start+24,filtered.length);
      for(;shown<end;shown++)appendLot(filtered[shown]);
      if(shown<filtered.length){
        more.textContent='Xem thêm · còn '+fmtNum(filtered.length-shown)+' lô';
        list.append(more);
      }
      if(start)list.querySelectorAll('summary')[start]?.focus();
    };
    appendPage();
    const other=S.herb-d.lots.reduce((sum,b)=>sum+b.n,0);
    if(other&&!gardenSearch&&!gardenElement)list.append(gardenNode('p','Linh thảo chung ×'+fmtNum(other)+' · chưa phân loài, chưa xác định niên đại.'));
    if(!list.children.length)list.append(gardenNode('p','Chưa có dược liệu phù hợp.'));
  };
  input.oninput=()=>{gardenSearch=input.value;paint()};select.onchange=()=>{gardenSort=select.value;paint()};element.onchange=()=>{gardenElement=element.value;paint()};
  bar.append(input,element,select);body.append(bar,list);paint();
}
function drawGarden(){
  const d=LinhDuoc.sync(S),body=$('gardenBody'),tabs=$('gardenTabs');body.replaceChildren();tabs.replaceChildren();
  gardenTabs.forEach((name,i)=>{const b=gardenButton(name,()=>{gardenTab=i;$('gardenMessage').textContent='';body.scrollTop=0;drawGarden();tabs.children[i].focus()});b.setAttribute('aria-pressed',String(i===gardenTab));tabs.append(b)});
  $('gardenTitle').textContent=gardenTabs[gardenTab];body.className=gardenTab===0?'garden-field':'';
  $('gardenStatus').textContent='Ô trồng '+d.plots.filter(Boolean).length+'/'+LinhDuoc.slots(S)+' · Linh dịch '+fmtDecimal(d.liquid)+'/'+LinhDuoc.capacity(S);
  if(gardenTab===0)drawField(body,d);
  if(gardenTab===1)gardenStore(body,d);
  if(gardenTab===2){
    for(const k of Object.keys(d.seeds)){const sp=LinhDuoc.seedSpecies(k),row=gardenNode('article',undefined,'seed-row');
      row.append(gardenArt(sp.art),gardenNode('strong',seedLabel(k)+' ×'+d.seeds[k]),gardenNode('small',sp.element+' · '+sp.rarity+' · '+REALMS[sp.realm]));
      const i=d.plots.slice(0,LinhDuoc.slots(S)).indexOf(null);
      row.append(gardenButton(i<0?'Các ô đang có cây':sp.realm>S.realm?'Cần đạt '+REALMS[sp.realm]:'Gieo hạt',()=>{if(LinhDuoc.sow(S,i,k)){gardenSlot=i;gardenTab=0;gardenUpdate('Đã gieo '+seedLabel(k)+'.')}},i<0||sp.realm>S.realm));body.append(row);
    }
    if(!body.children.length)body.append(gardenNode('p','Chưa có hạt giống. Hãy thám hiểm hoặc tìm thương nhân.'));
    if(S.ee?.items?.mysterySeed)body.append(gardenNode('p','Hạt giống bí ẩn nằm trong Túi trữ vật. Có thể gieo khi gặp cơ duyên của hạt.'));
  }
  if(gardenTab===3){
    const panel=gardenNode('section',undefined,'bottle-view'),meter=gardenNode('progress');meter.max=LinhDuoc.capacity(S);meter.value=d.liquid;meter.setAttribute('aria-label','Linh dịch hiện có');
    panel.append(gardenArt('img/cinema/gourd.webp'),gardenNode('h3','Bình Dưỡng Linh'),meter,gardenNode('p',fmtDecimal(d.liquid)+' / '+meter.max+' linh dịch'),gardenNode('p','Mỗi 2 tháng trong game, bình tích 1 dịch. Có thể lấy thêm ở linh tuyền. Tưới trong Linh Điền để thúc cây và tăng cơ hội thu được dược liệu tốt.'));body.append(panel);
  }
}
function closeGarden(){gardenOpen=false;$('gardenDialog').hidden=true;startAuto()}
$('openGarden').onclick=()=>{
  if(pendingEncounter()){announceActivity('Hãy giải quyết cơ duyên đang chờ trước khi vào Linh Điền.');return}
  if(S.dead||S.rolling||fxBusy)return;
  stopAuto();gardenOpen=true;gardenSlot=0;gardenTab=0;gardenSearch='';gardenElement='';
  $('gardenMessage').textContent='';$('gardenDialog').hidden=false;drawGarden();
};
$('closeGarden').onclick=closeGarden;
