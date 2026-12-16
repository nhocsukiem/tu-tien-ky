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
      !Number.isInteger(def.cost?.months)||def.cost.months<2||def.cost.months>6||def.cost.stone!==0||
      def.eligibility?.realmMin!==location.requirements.realmMin||
      !Number.isFinite(def.reward?.qiRate)||def.reward.qiRate<0||def.reward.qiRate>1||
      !Number.isInteger(def.reward?.herb)||def.reward.herb<0||def.reward.herb>2||
      def.reward.qiRate===0&&def.reward.herb===0||
      !Number.isFinite(def.encounterChance)||def.encounterChance<0||def.encounterChance>0.75||
      !Number.isFinite(def.risk)||def.risk<0||def.risk>0.3||
      !Array.isArray(def.eventIds)||!def.eventIds.length||new Set(def.eventIds).size!==def.eventIds.length||
      def.eventIds.some(id=>!location.eventPool?.includes(id)||!events.get(id)||
        events.get(id).world&&events.get(id).world.locationId!==location.id))
      throw new Error('WorldActionRegistry: invalid action '+String(def?.id));
    const action=Object.freeze({...def,cost:Object.freeze({...def.cost}),reward:Object.freeze({...def.reward}),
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
    reward:{qiRate:.65,herb:0},encounterChance:.35,risk:.04,
    eventIds:['ee_explore_spirit_vein','ee_seed_found','ee_world_coctu_echo','ee_world_retreat_secret']});
  register({id:'action:coctu-herbs',locationId:'location:coctu',label:'Tìm kiếm linh dược',
    description:'Lần theo dấu cây thuốc và hạt giống lạ ven vách núi.',cost:{months:2,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:0,herb:1},encounterChance:.22,risk:.02,
    eventIds:['ee_seed_found']});
  register({id:'action:coctu-spring',locationId:'location:coctu',label:'Khảo sát linh tuyền',
    description:'Quan sát dòng suối và linh khí đang hội tụ.',cost:{months:4,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:.78,herb:0},encounterChance:.48,risk:.08,
    eventIds:['ee_world_coctu_spring_anomaly','ee_world_coctu_echo','ee_explore_spirit_vein']});
  register({id:'action:sonmon-meet',locationId:'location:sonmon',label:'Gặp gỡ đồng đạo',
    description:'Trò chuyện với người qua đường và bậc tiền bối.',cost:{months:2,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:.3,herb:0},encounterChance:.55,risk:0,
    eventIds:['ee_world_sonmon_fellow_cultivator','ee_cult_master_advice','ee_explore_merchant']});
  register({id:'action:sonmon-seek',locationId:'location:sonmon',label:'Tìm kiếm cơ duyên',
    description:'Tìm dấu vết cũ trên đường núi.',cost:{months:4,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:.5,herb:0},encounterChance:.5,risk:.12,
    eventIds:['ee_explore_opportunity','ee_explore_ruins','ee_world_sonmon_ledger']});
  register({id:'action:sonmon-scout',locationId:'location:sonmon',label:'Thăm dò sơn môn',
    description:'Đi quanh chân núi, quan sát di tích và khách du hành.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:.42,herb:0},encounterChance:.4,risk:.06,
    eventIds:['ee_explore_ruins','ee_explore_merchant']});
  register({id:'action:loirung-forage',locationId:'location:loirung',label:'Tìm cây thuốc',
    description:'Tìm dấu linh thảo dưới tán rừng.',cost:{months:2,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:0,herb:1},encounterChance:.28,risk:.06,
    eventIds:['ee_seed_found','ee_world_loi_rung_hidden_path']});
  register({id:'action:loirung-follow',locationId:'location:loirung',label:'Theo lối mòn',
    description:'Lần theo tiếng nước để tìm đường cũ.',cost:{months:3,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:.35,herb:1},encounterChance:.4,risk:.14,
    eventIds:['ee_world_loi_rung_hidden_path','ee_world_loi_rung_beast']});
  register({id:'action:loirung-meet',locationId:'location:loirung',label:'Gặp lữ khách',
    description:'Hỏi thăm người qua rừng và trao đổi dược liệu.',cost:{months:2,stone:0},eligibility:{realmMin:0},
    reward:{qiRate:.25,herb:0},encounterChance:.5,risk:.03,
    eventIds:['ee_world_loi_rung_wayfarer']});
  register({id:'action:vanhai-breathe',locationId:'location:vanhai',label:'Hấp thu mây linh',
    description:'Điều tức trong luồng khí đậm đặc trên sống núi.',cost:{months:4,stone:0},eligibility:{realmMin:1},
    reward:{qiRate:.8,herb:0},encounterChance:.36,risk:.12,
    eventIds:['ee_world_vanhai_mist']});
  register({id:'action:vanhai-traverse',locationId:'location:vanhai',label:'Vượt cổ đạo',
    description:'Băng qua bậc đá khuất trong mây.',cost:{months:5,stone:0},eligibility:{realmMin:1},
    reward:{qiRate:.48,herb:1},encounterChance:.52,risk:.2,
    eventIds:['ee_world_vanhai_mist','ee_world_vanhai_relic']});
  register({id:'action:vanhai-search',locationId:'location:vanhai',label:'Khảo sát vách đá',
    description:'Tìm dấu khắc cũ nơi vách núi.',cost:{months:3,stone:0},eligibility:{realmMin:1},
    reward:{qiRate:.38,herb:0},encounterChance:.46,risk:.1,
    eventIds:['ee_world_vanhai_relic']});
  register({id:'action:quantinh-observe',locationId:'location:quantinh',label:'Quan sát tinh tượng',
    description:'Đọc vết sáng trên cổ trận.',cost:{months:5,stone:0},eligibility:{realmMin:2},
    reward:{qiRate:.72,herb:0},encounterChance:.42,risk:.14,
    eventIds:['ee_world_quantinh_stars']});
  register({id:'action:quantinh-inspect',locationId:'location:quantinh',label:'Thăm dò cổ trận',
    description:'Khảo sát từng vòng khắc trên đài đá.',cost:{months:6,stone:0},eligibility:{realmMin:2},
    reward:{qiRate:.52,herb:1},encounterChance:.56,risk:.25,
    eventIds:['ee_world_quantinh_guardian','ee_world_quantinh_stars']});
  register({id:'action:quantinh-meditate',locationId:'location:quantinh',label:'Tĩnh tọa dưới sao',
    description:'Gom đạo vận trong lúc trời chuyển đêm.',cost:{months:4,stone:0},eligibility:{realmMin:2},
    reward:{qiRate:.7,herb:0},encounterChance:.26,risk:.08,
    eventIds:['ee_world_quantinh_stars']});
  validate();
})(typeof window!=='undefined'?window:globalThis);
