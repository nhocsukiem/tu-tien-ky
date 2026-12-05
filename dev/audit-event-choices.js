// Chỉ chạy trong trang fixture của Playwright.
async () => {
  const base=JSON.stringify(S), rows=[];
  const catalog=[...EV.map((event,index)=>({event,index})),...EventEngine.list().map(event=>({event}))];
  function prepare(condition,ee){
    if(!condition)return;
    (condition.and||[]).forEach(c=>prepare(c,ee));
    const chain=condition.chain;
    if(chain && chain.started!==false)ee.chains[chain.id]={step:chain.step,branch:chain.branch||null,visited:[],ended:false};
    for(const id of condition.history?.seen||[])ee.history[id]={count:1};
    for(const id of condition.choices?.picked||[])ee.choices[id]=true;
    if(condition.flags?.rescuedCultivator)ee.choices['ee_explore_rogue_cultivator.rescue']=1;
  }
  for(const {event,index} of catalog){
    const legacy=index!==undefined, options=legacy?event.o:event.choices;
    for(const [n,option] of options.entries()){
      for(const roll of (legacy?[.01,.51,.95]:option.chance===undefined?[.48]:[.001,.999])){
        let hit=false;
        for(const realm of [2,0,4]){
          stopAuto();S=JSON.parse(base);fxBusy=false;$('fx').hidden=true;
          Object.assign(S,{realm,herb:60,hqs:60,stone:60,pill:8,heal:3,hurt:1,life:400,root:'Ngụy linh căn',m:960});
          S.qi=Math.floor(need()*.6);
          if(legacy)S.ev=index;
          else {
            const ee=EventEngine.ensureState(S);
            prepare(event.conditions,ee);prepare(option.conditions,ee);
            for(const [id,delta] of Object.entries(option.effects?.eventItems||{}))ee.items[id]=delta<0?-delta:0;
            ee.pending=event.id;
          }
          Math.random=()=>roll;render();
          const button=$('evO').children[n];
          if($('ev').hidden||!button||button.disabled)continue;
          await $('evim').decode();
          const im=$('evim'),box=im.getBoundingClientRect();
          const art={src:im.getAttribute('src'),w:box.width,h:box.height,fit:getComputedStyle(im).objectFit};
          button.click();await new Promise(resolve=>setTimeout(resolve,0));
          rows.push({id:event.id||event.title,n,roll,art,done:S.ev==null&&S.ee.pending!==event.id,log:S.log[0]?.t});
          hit=true;break;
        }
        if(!hit)rows.push({id:event.id||event.title,n,roll,locked:true});
      }
    }
  }
  return rows;
}
