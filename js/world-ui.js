// Thiên Địa is a view over the existing S. It never owns a clock or game state.
(function(global){
  const view=document.getElementById('worldScreen');
  ScreenManager.registerWorldView(view);
  const byId=id=>document.getElementById(id);
  const worldRoot='world:phamtien';
  function feedback(message,tone='quiet'){
    const line=byId('worldExploreFeedback');
    line.textContent=message||'';
    line.dataset.tone=tone;
    line.hidden=!message;
  }
  function choose(place){
    if(S.ev!=null||EventEngine.hasPending(S))return;
    if(!WorldEngine.enter(S,place.id))return;
    const saved=save();
    render();
    byId('worldCurrentName').focus();
    if(saved)feedback('Đã chọn '+place.name+'. Khám phá tiêu hao 3 tháng mỗi lượt.');
    else feedback('Chưa lưu được vị trí. Hãy thử lại khi bộ nhớ trình duyệt khả dụng.','warning');
  }
  function render(){
    if(!S||S.rolling)return;
    const location=WorldEngine.current(S);
    const path=location?WorldEngine.ancestors(location.id):WorldEngine.ancestors('region:thanhson');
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
    byId('worldCurrentName').textContent=location?.name||'Chưa chọn địa điểm';
    byId('worldCurrentHint').textContent=location
      ?location.summary||'Địa điểm đã được ghi vào lộ trình của kiếp này.'
      :'Chọn một địa điểm bên dưới để ghi dấu lộ trình.';
    byId('worldStone').textContent='Linh thạch '+fmtNum(S.stone||0);
    byId('worldTime').textContent='Thời gian '+fmtT(S.m-192);
    const pending=S.ev!=null||EventEngine.hasPending(S);
    const explore=byId('worldExplore');
    explore.disabled=!location||pending||S.dead||S.rolling;
    const eligible=location&&!pending&&!S.dead&&EventEngine.isEnabled()&&
      EventEngine.hasEligibleEvent(S,'explore',{locationId:location.id});
    const status=byId('worldExploreStatus');
    status.textContent=pending?'Đang chờ cơ duyên':!location?'Chưa chọn vị trí':S.dead?'Kiếp đã kết thúc':
      eligible?'Sẵn sàng khám phá':'Cơ duyên tạm lắng';
    status.dataset.state=pending?'pending':eligible?'ready':'inactive';
    byId('worldExploreCondition').textContent=location?'Yêu cầu: '+REALMS[location.requirements.realmMin||0]+' · 0 linh thạch cơ bản':'Chọn địa điểm trên bản đồ hoặc danh mục';
    byId('worldExploreHint').textContent=pending?'Hãy xử lý cơ duyên đang chờ trước khi khám phá hoặc đổi vị trí.':
      location?(eligible?'Mỗi lượt 3 tháng; 50% cơ hội gặp event đủ điều kiện.':'Mỗi lượt vẫn trôi 3 tháng; hiện chưa có event đủ điều kiện.'):'Chọn một địa điểm để bắt đầu khám phá.';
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
      button.textContent=location?.id===place.id?'Đang ở đây':'Chọn vị trí';
      button.disabled=pending||location?.id===place.id||!WorldEngine.canAccess(S,place.id);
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
        marker.disabled=pending||location?.id===place.id||!WorldEngine.canAccess(S,place.id);
        marker.onclick=()=>choose(place);
        markers.append(marker);
      }
    }
  }
  function open(){
    if(!ScreenManager.navigate('world',{focus:true}))return false;
    render();
    feedback('');
    return true;
  }
  function back(){
    return ScreenManager.navigate('cultivation',{focus:true});
  }
  byId('openWorld').onclick=open;
  byId('worldBack').onclick=back;
  byId('worldReturn').onclick=back;
  byId('worldExplore').onclick=()=>exploreWorld();
  byId('worldThemeChoice').onchange=()=>{
    const choice=byId('themeChoice');
    choice.value=byId('worldThemeChoice').value;
    choice.onchange();
  };
  global.WorldUI={render,open,back,feedback};
})(typeof window!=='undefined'?window:globalThis);
