// Thiên Địa is a view over the existing S. It never owns a clock or game state.
(function(global){
  const view=document.getElementById('worldScreen');
  ScreenManager.registerWorldView(view);
  const byId=id=>document.getElementById(id);
  const worldRoot='world:phamtien';
  let mode='map';
  const actionButtons=new Map();
  const actionIcons={
    'action:coctu-explore':'<circle cx="12" cy="12" r="8"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/>',
    'action:coctu-herbs':'<path d="M5 18c0-8 5-12 14-12 0 9-4 14-12 14"/><path d="M5 20c3-6 7-9 12-11"/>',
    'action:coctu-spring':'<path d="M12 3c-3 4-5 7-5 10a5 5 0 0 0 10 0c0-3-2-6-5-10Z"/><path d="M3 20c3-1 5-1 9 0s6 1 9 0"/>',
    'action:sonmon-meet':'<circle cx="8" cy="8" r="2"/><circle cx="16" cy="8" r="2"/><path d="M3 18c0-4 2-6 5-6s5 2 5 6M11 18c0-4 2-6 5-6s5 2 5 6"/>',
    'action:sonmon-seek':'<path d="M6 4h11v15H6a2 2 0 0 0 0 2h12V6"/><path d="m11 9 .8 1.8L14 11l-2.2.7L11 14l-.8-2.3L8 11l2.2-.2L11 9Z"/>',
    'action:sonmon-scout':'<path d="M4 20V8l8-4 8 4v12M8 20v-8h8v8M3 20h18"/>'
  };
  function feedback(message,tone='quiet'){
    const line=byId('worldExploreFeedback');
    line.textContent=message||'';
    line.dataset.tone=tone;
    line.hidden=!message;
  }
  function choose(place){
    if(S.ev!=null||EventEngine.hasPending(S))return;
    if(!WorldEngine.enter(S,place.id))return;
    mode='place';
    const saved=save();
    render();
    byId('worldCurrentName').focus();
    if(saved)feedback('');
    else feedback('Chưa lưu được vị trí. Hãy thử lại khi bộ nhớ trình duyệt khả dụng.','warning');
  }
  function render(){
    if(!S||S.rolling)return;
    const location=WorldEngine.current(S);
    if(!location)mode='map';
    view.dataset.location=mode==='place'?location.id:'';
    view.dataset.mode=mode;
    byId('worldHero').hidden=mode!=='map';
    byId('worldMapView').hidden=mode!=='map';
    byId('worldPlaceView').hidden=mode!=='place';
    byId('worldTitle').textContent='Một thế giới đang mở';
    byId('worldHeroDescription').textContent='Chọn một địa điểm trên bản đồ để bắt đầu khám phá.';
    const path=mode==='place'?WorldEngine.ancestors(location.id):WorldEngine.ancestors('region:thanhson');
    const crumbs=byId('worldBreadcrumb');
    crumbs.replaceChildren();
    path.forEach((part,index)=>{
      const span=document.createElement('span');
      span.textContent=part.name;
      if(index===path.length-1)span.setAttribute('aria-current','location');
      crumbs.append(span);
    });
    byId('worldCharacter').textContent=S.name||'Vô danh';
    byId('worldRealm').textContent=REALMS[S.realm];
    byId('worldAge').textContent='Kiếp '+S.gen+' · '+Math.floor(S.m/12)+' tuổi';
    byId('worldCurrentName').textContent=location?.name||'';
    byId('worldCurrentHint').textContent=location?.description||'';
    byId('worldPlaceImage').src=location?.backgroundSrc||'img/world/world-hero.webp';
    byId('worldPlaceImage').alt=location?'Phong cảnh '+location.name:'';
    const pending=S.ev!=null||EventEngine.hasPending(S);
    byId('worldMapBack').disabled=pending;
    const eligible=location&&!pending&&!S.dead&&WorldActionRegistry.forLocation(location.id)
      .some(action=>EventEngine.hasEligibleEvent(S,'explore',{locationId:location.id,actionId:action.id}));
    const status=byId('worldExploreStatus');
    status.textContent=pending?'Đang chờ cơ duyên':!location?'Chưa chọn vị trí':S.dead?'Kiếp đã kết thúc':
      eligible?'Sẵn sàng khám phá':'Cơ duyên tạm lắng';
    status.dataset.state=pending?'pending':eligible?'ready':'inactive';
    const actions=byId('worldActionList');
    actions.replaceChildren();
    actionButtons.clear();
    if(location){
      byId('worldActionIntro').textContent=pending?'Xử lý cơ duyên đang chờ trước khi tiếp tục.':
        '3 tháng/lượt · 0 linh thạch · 50% gặp cơ duyên · '+REALMS[location.requirements.realmMin||0];
      for(const action of WorldActionRegistry.forLocation(location.id)){
        const available=WorldActionRegistry.isEligible(S,action);
        const item=document.createElement('article');
        item.className='world-action-item';
        const button=document.createElement('button');
        button.setAttribute('type','button');
        button.disabled=!available;
        button.setAttribute('aria-label',action.label+' tại '+location.name);
        button.onclick=()=>exploreWorld(action.id);
        const icon=document.createElement('span');
        icon.className='world-action-icon';
        icon.setAttribute('aria-hidden','true');
        icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(actionIcons[action.id]||'<circle cx="12" cy="12" r="8"/>')+'</svg>';
        const copy=document.createElement('span');
        copy.className='world-action-copy';
        const title=document.createElement('strong');title.textContent=action.label;
        const description=document.createElement('small');description.textContent=action.description;
        copy.append(title,description);
        const arrow=document.createElement('span');arrow.className='world-action-arrow';arrow.setAttribute('aria-hidden','true');
        arrow.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
        button.append(icon,copy,arrow);
        item.append(button);
        actions.append(item);
        actionButtons.set(action.id,button);
      }
    }
    byId('worldThemeChoice').value=byId('themeChoice').value||'dark';
    const list=byId('worldLocations');
    list.replaceChildren();
    const markers=byId('worldMapMarkers');
    markers.replaceChildren();
    const places=WorldEngine.locations().filter(item=>WorldEngine.ancestors(item.id)[0]?.id===worldRoot);
    byId('worldMapCount').textContent=places.length+' địa điểm';
    for(const place of places){
      const card=document.createElement('article');
      card.className='world-location';
      if(location?.id===place.id)card.classList.add('is-current');
      const thumbnail=document.createElement('div');
      thumbnail.className='world-location-thumb';
      thumbnail.setAttribute('aria-hidden','true');
      if(place.thumbnailSrc){
        const image=document.createElement('img');
        image.setAttribute('src',place.thumbnailSrc);
        image.setAttribute('width','640');
        image.setAttribute('height','480');
        image.setAttribute('alt','');
        image.setAttribute('loading','lazy');
        thumbnail.classList.add('has-image');
        thumbnail.append(image);
      }
      const copy=document.createElement('div');
      const label=document.createElement('span');
      label.className='world-location-state';
      label.textContent=location?.id===place.id?'Vị trí hiện tại':
        S.world?.visitedLocationIds?.includes(place.id)?'Đã ghé qua':'Chưa ghé qua';
      const title=document.createElement('h3');title.textContent=place.name;
      const note=document.createElement('p');note.textContent=place.summary||'Một địa điểm trên đạo lộ.';
      const activity=document.createElement('p');
      activity.className='world-location-activity';
      activity.textContent=S.realm<(place.requirements.realmMin||0)?
        'Cần cảnh giới '+REALMS[place.requirements.realmMin]:(place.explorationHint||'Khám phá địa điểm');
      copy.append(label,title,note,activity);
      const button=document.createElement('button');
      button.textContent=location?.id===place.id?'Tiến vào lại':'Tiến vào';
      button.disabled=pending||!WorldEngine.canAccess(S,place.id);
      button.setAttribute('aria-label','Chọn vị trí '+place.name);
      button.onclick=()=>choose(place);
      card.append(thumbnail,copy,button);
      list.append(card);
      const point=place.mapPosition;
      if(point&&Number.isFinite(point.x)&&Number.isFinite(point.y)&&point.x>=0&&point.x<=100&&point.y>=0&&point.y<=100){
        const marker=document.createElement('button');
        marker.setAttribute('type','button');
        marker.className='world-map-marker';
        if(location?.id===place.id)marker.classList.add('is-current');
        marker.style.left=point.x+'%';
        marker.style.top=point.y+'%';
        marker.textContent=place.name;
        marker.setAttribute('aria-label','Chọn vị trí '+place.name+' trên bản đồ');
        marker.disabled=pending||!WorldEngine.canAccess(S,place.id);
        marker.onclick=()=>choose(place);
        markers.append(marker);
      }
    }
  }
  function open(){
    if(!ScreenManager.navigate('world',{focus:true}))return false;
    mode='map';
    render();
    feedback('');
    return true;
  }
  function back(){
    return ScreenManager.navigate('cultivation',{focus:true});
  }
  function backToMap(){
    if(S.ev!=null||EventEngine.hasPending(S))return false;
    mode='map';
    render();
    feedback('');
    byId('worldMapView').focus();
    return true;
  }
  function focusAction(id){(actionButtons.get(id)||byId('worldMapBack')).focus()}
  byId('openWorld').onclick=open;
  byId('worldBack').onclick=back;
  byId('worldReturn').onclick=back;
  byId('worldMapBack').onclick=backToMap;
  byId('worldThemeChoice').onchange=()=>{
    const choice=byId('themeChoice');
    choice.value=byId('worldThemeChoice').value;
    choice.onchange();
  };
  global.WorldUI={render,open,back,backToMap,feedback,focusAction};
})(typeof window!=='undefined'?window:globalThis);
