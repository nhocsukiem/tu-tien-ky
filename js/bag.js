// ===== TÚI ĐỒ =====
// Mở túi để xem linh thảo, linh thạch, đan dược và dùng đan từ đây. Trong lúc mở túi game tạm dừng tự chạy.
let bagOpen=false;
function bagRows(){
  const full=S.realm>=TOP||S.qi>=need();
  const gain15=S.realm>=TOP?0:Math.min(Math.floor(need()*0.15),Math.max(0,need()-S.qi));
  const heal=S.hurt?'Đang bị thương: chữa khỏi hẳn.':(S.fails>0?'Xua tan tâm ma, giảm 1 lần thất bại lôi kiếp ('+S.fails+'/3).':'Chưa cần dùng (không bị thương, không có tâm ma).');
  const rows=[
    {...EventEngine.itemDefinition('stone'),c:S.stone,d:'Bày pháp trận ('+ptCost()+' mỗi tầng), chữa thương hoặc trao đổi.'},
    {...EventEngine.itemDefinition('herb'),c:S.herb,d:S.herb?'Nguyên liệu luyện đan · '+QN[Math.round(avgQ())]+' trung bình.':'Nguyên liệu luyện đan. Thúc bằng bình nhỏ để có thêm.'},
    {...EventEngine.itemDefinition('pill'),c:S.pill,d:full?'Tu vi đã đầy.':'Tăng đến 15% thanh tu vi'+(gain15?' (+'+gain15.toLocaleString('vi-VN')+' tu vi).':'.'),use:{ok:S.pill>0&&!full,f:eatPill}},
    {...EventEngine.itemDefinition('heal'),c:S.heal,d:heal,use:{ok:S.heal>0&&(S.hurt||S.fails>0),f:healPill}},
  ];
  BDAN.forEach((name,realm)=>{
    const count=S.bdp?.[realm]||0;
    if(count||realm===S.realm)rows.push({...EventEngine.itemDefinition('bdp'),id:'bdp:'+realm,n:name,c:count,
      d:realm===S.realm?'Tự dùng khi đột phá lên '+REALMS[realm+1]+'.':'Dùng để đột phá lên '+REALMS[realm+1]+' ở cảnh giới tương ứng.'});
  });
  return rows.concat(EventEngine.itemRows(S)).map(row=>row.qualityModel==='pill-stock'
    ?{...row,quality:pillQualityRows(S,row.id)}:row);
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
    const magnitude=(status.percent>0?'+':'')+status.percent.toLocaleString('vi-VN')+'%';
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
  const box=$('bagl');box.innerHTML='';
  const st=document.createElement('div');st.className='bags';
  st.textContent='Thương thế: '+['không','nhẹ','nặng'][S.hurt||0]+'. Tâm ma tích lũy: '+(S.fails||0)+'/3.';
  box.appendChild(st);
  const headings={resource:'Tài nguyên',material:'Nguyên liệu',pill:'Đan dược',event:'Vật phẩm cơ duyên'};
  let category,focus;
  for(const r of bagRows()){
    if(category!==r.category){
      category=r.category;
      const heading=document.createElement('h3');
      heading.className='bag-category';
      heading.textContent=headings[category];
      box.appendChild(heading);
    }
    const row=document.createElement('div');row.className='bagr';
    const n=document.createElement('b');n.textContent=r.n;
    if(IMG[r.art]){
      const icon=document.createElement('img');
      icon.alt='';
      icon.width=40;
      icon.height=40;
      icon.onerror=()=>icon.remove();
      icon.src=IMG[r.art];
      row.appendChild(icon);
    }
    const c=document.createElement('span');c.className='c';c.textContent='x'+r.c.toLocaleString('vi-VN');
    const d=document.createElement('span');d.className='d';
    d.textContent=r.d+(r.classification==='spiritual-treasure'?' · Linh vật':'')+(r.stackable?'':' · Vật phẩm duy nhất');
    if(r.quality?.length){
      const grades=document.createElement('span');
      grades.className='bag-grades';
      for(const grade of r.quality){
        const chip=document.createElement('span');
        chip.className='bag-grade grade-'+grade.id;
        chip.textContent=grade.name+' ×'+grade.quantity.toLocaleString('vi-VN');
        grades.appendChild(chip);
      }
      d.appendChild(grades);
    }
    row.appendChild(n);row.appendChild(c);row.appendChild(d);
    if(r.use){
      const b=document.createElement('button');b.textContent='Dùng';b.disabled=!r.use.ok;
      b.title='Dùng '+r.n;
      b.onclick=()=>{r.use.f();render();save();renderBag(r.id)};
      row.appendChild(b);
      if(r.id===focusId&&r.use.ok)focus=b;
    }
    box.appendChild(row);
  }
  if(focusId)(focus||$('bCloseBag')).focus();
}
function openBag(){if(S.dead||fxBusy||bagOpen)return;stopAuto();bagOpen=true;renderBag();$('bag').hidden=false}
function closeBag(){$('bag').hidden=true;bagOpen=false;render();save();startAuto()}
