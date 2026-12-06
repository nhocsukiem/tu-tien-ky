// One LocalStorage slot for the existing game state and additive world progress.
(function(global){
  const key='tutien_save_v2';
  const maxLocations=512;
  const idPattern=/^[a-z][a-z0-9-]*:[a-z0-9][a-z0-9-]*$/;
  const isObject=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  function freshWorld(gen){
    return {v:1,lifeGen:gen,currentLocationId:null,discoveredLocationIds:[],visitedLocationIds:[],progress:{}};
  }
  function assertSupportedWorld(raw){
    if(raw.world===undefined)return;
    if(!isObject(raw.world)||raw.world.v!==1)throw new Error('unsupported world save');
  }
  function read(validate){
    const value=localStorage.getItem(key);
    if(!value)return null;
    const raw=JSON.parse(value);
    if(!validate(raw))throw new Error('invalid save');
    assertSupportedWorld(raw);
    return raw;
  }
  function normalizeIds(value){
    if(!Array.isArray(value))return [];
    return [...new Set(value.filter(id=>typeof id==='string'&&idPattern.test(id)&&
      global.ContentRegistry?.get(id)?.type==='location'))].slice(0,maxLocations);
  }
  function boundedProgress(value){
    if(!isObject(value)||Object.keys(value).length>128)return {};
    const valid=(entry,depth)=>{
      if(depth>4)return false;
      if(entry===null||typeof entry==='boolean')return true;
      if(typeof entry==='number')return Number.isFinite(entry);
      if(typeof entry==='string')return entry.length<=1024;
      if(Array.isArray(entry))return entry.length<=128&&entry.every(item=>valid(item,depth+1));
      if(!isObject(entry)||Object.keys(entry).length>128)return false;
      return Object.entries(entry).every(([key,item])=>
        key.length<=100&&!['__proto__','constructor','prototype'].includes(key)&&valid(item,depth+1));
    };
    if(!valid(value,0))return {};
    try{return JSON.stringify(value).length<=16384?value:{}}catch(e){return {}}
  }
  function restoreWorld(state){
    const source=state.world;
    if(source===undefined){
      state.world=freshWorld(state.gen);
      return state.world;
    }
    assertSupportedWorld(state);
    if(source.lifeGen!==undefined&&source.lifeGen!==state.gen){
      state.world=freshWorld(state.gen);
      return state.world;
    }
    const world={...source,lifeGen:state.gen};
    world.discoveredLocationIds=normalizeIds(source.discoveredLocationIds);
    world.visitedLocationIds=normalizeIds(source.visitedLocationIds)
      .filter(id=>world.discoveredLocationIds.includes(id));
    world.currentLocationId=typeof source.currentLocationId==='string'&&
      world.discoveredLocationIds.includes(source.currentLocationId)?source.currentLocationId:null;
    world.progress=boundedProgress(source.progress);
    state.world=world;
    return world;
  }
  function write(state,prepare){
    restoreWorld(state);
    prepare?.();
    localStorage.setItem(key,JSON.stringify(state));
    return true;
  }
  function patchStored(validate,mutate){
    const raw=read(validate);
    if(!raw)return false;
    mutate(raw);
    if(!validate(raw))throw new Error('invalid patched save');
    localStorage.setItem(key,JSON.stringify(raw));
    return true;
  }
  global.SaveManager={key,read,write,patchStored,freshWorld,restoreWorld};
})(typeof window!=='undefined'?window:globalThis);
