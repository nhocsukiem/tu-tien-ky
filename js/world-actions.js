// Data-only actions. A location opts into every action and event explicitly.
(function(global){
  'use strict';
  const entries=new Map();
  const content=global.ContentRegistry;
  const events=global.EventEngine;
  function register(def){
    const location=content.get(def?.locationId);
    if(!def||!/^action:[a-z0-9-]+$/.test(def.id)||entries.has(def.id)||location?.type!=='location'||
      !location.actionIds?.includes(def.id)||typeof def.label!=='string'||!def.label.trim()||
      typeof def.description!=='string'||!def.description.trim()||
      def.cost?.months!==3||def.cost?.stone!==0||
      !Number.isInteger(def.eligibility?.realmMin)||def.eligibility.realmMin<0||
      !Array.isArray(def.eventIds)||!def.eventIds.length||new Set(def.eventIds).size!==def.eventIds.length||
      def.eventIds.some(id=>!location.eventPool?.includes(id)||!events.get(id)||
        events.get(id).world&&events.get(id).world.locationId!==location.id))
      throw new Error('WorldActionRegistry: invalid action '+String(def?.id));
    const action=Object.freeze({...def,cost:Object.freeze({...def.cost}),
      eligibility:Object.freeze({...def.eligibility}),eventIds:Object.freeze([...def.eventIds])});
    entries.set(action.id,action);
    return action;
  }
  function get(id){return entries.get(id)||null}
  function forLocation(locationId){
    const location=content.get(locationId);
    return (location?.actionIds||[]).map(get).filter(Boolean);
  }
  function validate(){
    for(const location of content.list('location')){
      if(!location.actionIds&&!location.eventPool)continue;
      if(!Array.isArray(location.actionIds)||!Array.isArray(location.eventPool)||
        new Set(location.actionIds).size!==location.actionIds.length||
        new Set(location.eventPool).size!==location.eventPool.length||
        location.actionIds.some(id=>get(id)?.locationId!==location.id)||
        location.eventPool.some(id=>!events.get(id)||events.get(id).world&&events.get(id).world.locationId!==location.id)||
        location.eventPool.some(id=>!forLocation(location.id).some(action=>action.eventIds.includes(id))))
        throw new Error('WorldActionRegistry: invalid location '+location.id);
    }
    return true;
  }
  function isEligible(state,action){
    if(!state||!action||state.dead||state.rolling||state.realm<action.eligibility.realmMin||
      state.ev!=null||events.hasPending(state))return false;
    return true;
  }
  global.WorldActionRegistry={register,get,forLocation,validate,isEligible};

  register({id:'action:coctu-explore',locationId:'location:coctu',label:'Thám hiểm linh cốc',
    description:'Đi sâu theo dòng linh khí và dấu vết cổ trong cốc.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    eventIds:['ee_explore_spirit_vein','ee_seed_found']});
  register({id:'action:coctu-herbs',locationId:'location:coctu',label:'Tìm kiếm linh dược',
    description:'Lần theo dấu cây thuốc và hạt giống lạ ven vách núi.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    eventIds:['ee_seed_found']});
  register({id:'action:coctu-spring',locationId:'location:coctu',label:'Khảo sát linh tuyền',
    description:'Quan sát dòng suối và linh khí đang hội tụ.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    eventIds:['ee_world_coctu_spring_anomaly','ee_explore_spirit_vein']});
  register({id:'action:sonmon-meet',locationId:'location:sonmon',label:'Gặp gỡ đồng đạo',
    description:'Trò chuyện với người qua đường và bậc tiền bối.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    eventIds:['ee_world_sonmon_fellow_cultivator','ee_cult_master_advice','ee_explore_merchant']});
  register({id:'action:sonmon-seek',locationId:'location:sonmon',label:'Tìm kiếm cơ duyên',
    description:'Tìm dấu vết cũ trên đường núi.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    eventIds:['ee_explore_opportunity','ee_explore_ruins']});
  register({id:'action:sonmon-scout',locationId:'location:sonmon',label:'Thăm dò sơn môn',
    description:'Đi quanh chân núi, quan sát di tích và khách du hành.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    eventIds:['ee_explore_ruins','ee_explore_merchant']});
  validate();
})(typeof window!=='undefined'?window:globalThis);
