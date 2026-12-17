// ===== TÚI ĐỒ =====
// Mở túi để xem linh thảo, linh thạch, đan dược và dùng đan từ đây. Trong lúc mở túi game tạm dừng tự chạy.
let bagOpen=false;
const HERB_TRADE_COST=25;
function tradeGenericHerbs(){
  if(S.dead)return false;
  const generic=S.herb-(S.garden?.lots||[]).reduce((sum,lot)=>sum+lot.n,0);
  if(generic<HERB_TRADE_COST)return false;
  const preference=S.ingredientPreference;
  S.ingredientPreference='generic';
  const plan=LinhDuoc.planIngredients(S,HERB_TRADE_COST);
  S.ingredientPreference=preference;
  if(!plan||!LinhDuoc.consumePlan(S,plan))return false;
  S.stone++;
  say('Đổi '+HERB_TRADE_COST+' gốc linh thảo chung lấy 1 linh thạch.','g','treasure');
  return true;
}
function renderEventStatuses(){
  const list=$('eventStatusList');
  const statuses=EventEngine.isEnabled()?EventEngine.statusRows(S):[];
  $('eventStatuses').hidden=!statuses.length;
  list.replaceChildren();
  const activities={cultivation:'Tu luyện',quan:'Bế quan',explore:'Thám hiểm',plant:'Trồng linh thảo',alchemy:'Luyện đan',general:'Mọi hoạt động'};
  for(const status of statuses){
    const row=document.createElement('li');
    row.className=status.kind;
    const title=document.createElement('strong');
    title.textContent=(status.kind==='buff'?'Trợ lực':'Bất lợi')+' · '+status.name;
    const detail=document.createElement('div');
    const activity=activities[status.activity]||status.activity;
    const magnitude=(status.percent>0?'+':'')+fmtDecimal(status.percent)+'%';
    detail.textContent=activity+' '+magnitude+' tu vi · Còn '+fmtT(status.remaining);
    row.append(title,detail);
    const source=EventEngine.get(status.source);
    if(source){
      const origin=document.createElement('div');
      origin.textContent='Nguồn: '+source.title;
      row.appendChild(origin);
    }
    list.appendChild(row);
  }
}
function renderBag(focusId){
  const box=$('bagl'),filter=$('bagFilter'),sort=$('bagSort');
  const rows=inventoryRows(), categories=[...new Set(rows.map(r=>r.category))];
  const selected=categories.includes(filter.dataset.category)?filter.dataset.category:'';
  filter.dataset.category=selected;
  filter.replaceChildren();
  for(const category of rows.length?['',...categories]:[]){
    const tab=document.createElement('button');
    tab.dataset.category=category;
    tab.setAttribute('aria-pressed',String(category===selected));
    const art=rows.find(row=>row.category===category)?.art;
    if(IMG[art]){
      const icon=document.createElement('img');
      icon.src=IMG[art];icon.alt='';
      tab.append(icon);
    }
    tab.append(inventoryCategories[category]||category||'Tất cả');
    tab.onclick=()=>{
      filter.dataset.category=category;
      renderBag();
      [...filter.children].find(el=>el.dataset.category===category)?.focus();
    };
    filter.append(tab);
  }
  sort.disabled=rows.length<2;
  const visible=rows.filter(r=>!selected||r.category===selected);
  if(sort.value==='count')visible.sort((a,b)=>b.c-a.c||a.n.localeCompare(b.n,'vi'));
  else if(sort.value==='name')visible.sort((a,b)=>a.n.localeCompare(b.n,'vi'));
  $('bagTotal').textContent=fmtNum(visible.length)+' loại vật phẩm · Tổng số lượng: '+fmtNum(visible.reduce((sum,row)=>sum+row.c,0));
  box.replaceChildren();
  if(!rows.length)box.textContent='Túi trữ vật đang trống.';
  let focus;
  for(const r of visible){
    const detail=document.createElement('details'),summary=document.createElement('summary');
    detail.className='storage-item';
    summary.innerHTML=itemCard(r);
    summary.querySelector('img').onerror=e=>e.currentTarget.remove();
    const description=document.createElement('p');
    description.textContent=r.d;
    const metadata=document.createElement('p');
    metadata.textContent=[inventoryCategories[r.category],r.stackable?'Có thể cộng dồn':'Độc nhất',r.source&&'Có thể nhận từ: '+r.source].filter(Boolean).join(' · ');
    detail.append(summary,description,metadata);
    if(r.id==='herb'&&r.quality?.length){
      const heading=document.createElement('strong');heading.className='herb-breakdown-heading';heading.textContent='Phân bố phẩm chất';
      const breakdown=document.createElement('dl');breakdown.className='herb-quality-breakdown';
      for(const grade of r.quality){
        const term=document.createElement('dt'),count=document.createElement('dd');
        term.dataset.herbGrade=grade.id;term.textContent=grade.name;
        count.textContent='×'+fmtNum(grade.quantity);breakdown.append(term,count);
      }
      detail.append(heading,breakdown);
    }else if(r.quality?.length){
      const quality=document.createElement('p');
      quality.textContent=r.quality.map(g=>g.name+' ×'+fmtNum(g.quantity)).join(' · ');
      detail.append(quality);
    }
    if(r.use){
      const use=document.createElement('button');
      use.textContent='Dùng '+r.n;use.disabled=!r.use.ok;
      use.onclick=()=>{r.use.f();render();save();renderBag(r.id)};
      detail.append(use);
    }
    if(r.id==='herb'){
      const trade=document.createElement('button');
      trade.textContent='Đổi 25 thảo chung lấy 1 linh thạch';
      const generic=S.herb-(S.garden?.lots||[]).reduce((sum,lot)=>sum+lot.n,0);
      trade.disabled=generic<HERB_TRADE_COST;
      trade.onclick=()=>{if(tradeGenericHerbs()){render();save();renderBag(r.id)}};
      detail.append(trade);
    }
    if(Number.isInteger(r.obsoleteRealm)){
      const discard=document.createElement('button');
      discard.textContent='Bỏ đan hết công dụng';
      discard.onclick=()=>askConfirm('Bỏ toàn bộ '+fmtNum(r.c)+' '+r.n+' đã quá cảnh giới? Không thể lấy lại.',()=>{
        if(discardObsoletePills(r.obsoleteRealm,r.c)){render();save();renderBag(r.id)}
      },'Bỏ '+fmtNum(r.c)+' viên','Giữ lại','Bỏ đan hết công dụng');
      detail.append(discard);
    }
    box.append(detail);
    if(r.id===focusId){detail.open=true;focus=summary}
  }
  if(focusId)(focus||$('bCloseBag')).focus();
}
function openBag(){
  if(S.dead||fxBusy||bagOpen)return;
  bagOpen=true;
  $('bagFilter').dataset.category='';
  $('bagSort').onchange=()=>renderBag();
  renderBag();$('bag').hidden=false;
}
function closeBag(){$('bag').hidden=true;bagOpen=false;render();startAuto()}
for(const id of ['bagTitleClose','bCloseBag'])document.getElementById(id).onclick=closeBag;
document.getElementById('bBag').onclick=openBag;
