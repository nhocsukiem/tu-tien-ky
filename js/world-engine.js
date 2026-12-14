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
  global.WorldEngine={node,roots,children,ancestors,locations,canAccess,current,enter};
})(typeof window!=='undefined'?window:globalThis);
