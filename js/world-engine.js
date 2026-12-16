// World queries and per-life navigation; no timer, rewards, event draw or DOM.
(function(global){
  const registry=global.ContentRegistry;
  function node(id){return registry.get(id)}
  function roots(){return registry.list('world')}
  function children(id){return registry.children(id)}
  function ancestors(id){
    const path=[];
    for(let current=node(id);current;current=current.parentId?node(current.parentId):null)path.unshift(current);
    return path;
  }
  function locations(){return registry.list('location')}
  function canAccess(state,id){
    const target=node(id);
    return !!target&&target.type==='location'&&!!state&&!state.dead&&!state.rolling&&
      state.realm>=(target.requirements.realmMin||0);
  }
  function current(state){
    const id=state?.world?.currentLocationId;
    const location=id?node(id):null;
    return location?.type==='location'?location:null;
  }
  function enter(state,id){
    if(!canAccess(state,id))return false;
    const world=global.SaveManager.restoreWorld(state);
    if(!world.discoveredLocationIds.includes(id))world.discoveredLocationIds.push(id);
    if(!world.visitedLocationIds.includes(id))world.visitedLocationIds.push(id);
    world.currentLocationId=id;
    return true;
  }
  const retreatNews=[
    'Tông môn điều chỉnh lịch mở tĩnh thất; linh khí quanh Sơn Môn dần ổn định.',
    'Một nhánh linh mạch đổi dòng, các tu sĩ bàn tán về nơi tụ linh mới.',
    'Một bí cảnh ngắn ngày ở Cốc Tụ Linh lộ diện; lối vào chỉ ổn định trong ba năm.',
    'Linh thảo theo mùa sinh trưởng mạnh sau đợt mưa linh khí.',
    'Thiên tượng hiếm xuất hiện ở phương xa, các đoàn thám hiểm chuẩn bị lên đường.'
  ];
  // Calendar based and saved in the existing world.progress record. No second timer
  // or random draw is needed, so loading a retreat cannot duplicate developments.
  function advanceSeclusion(state,previousMonth){
    const progress=global.SaveManager.restoreWorld(state).progress;
    const saved=progress.retreatWorld;
    const track=saved&&Number.isSafeInteger(saved.nextMonth)&&saved.nextMonth>0&&
      Number.isSafeInteger(saved.serial)&&saved.serial>=0&&Array.isArray(saved.pending)?
      saved:{nextMonth:previousMonth+36,serial:0,pending:[]};
    if(track.nextMonth<=previousMonth)track.nextMonth=previousMonth+36;
    while(state.m>=track.nextMonth&&track.serial<100000){
      track.pending.push({month:track.nextMonth,text:retreatNews[track.serial%retreatNews.length]});
      track.pending=track.pending.slice(-8);
      if(track.serial%retreatNews.length===2)track.opportunityUntil=track.nextMonth+36;
      track.serial++;
      track.nextMonth+=36;
    }
    progress.retreatWorld=track;
  }
  function consumeSeclusion(state){
    const track=state.world?.progress?.retreatWorld;
    if(!track||!Array.isArray(track.pending))return [];
    const entries=track.pending.slice();
    track.pending=[];
    return entries;
  }
  function hasSeclusionOpportunity(state){
    const until=state?.world?.progress?.retreatWorld?.opportunityUntil;
    return Number.isSafeInteger(until)&&until>=state.m;
  }
  global.WorldEngine={node,roots,children,ancestors,locations,canAccess,current,enter,
    advanceSeclusion,consumeSeclusion,hasSeclusionOpportunity};
})(typeof window!=='undefined'?window:globalThis);
