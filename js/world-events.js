// Location catalog loads after world-data. It shares the existing Event Engine and S.ee.
(function(global){
  'use strict';
  const EE=global.EventEngine;
  if(!EE)return;

  EE.register({
    id:'ee_world_coctu_spring_anomaly',
    title:'Linh tuyền dị biến',
    description:'Giữa Cốc Tụ Linh, dòng linh tuyền bất chợt xoáy ngược. Linh khí dâng lên từng đợt, vừa là cơ duyên vừa có thể xung kích kinh mạch.',
    img:'worldCoc',presentation:'significant',category:'explore',group:'spirit_vein',activity:'explore',
    world:{locationId:'location:coctu'},conditions:{realm:{min:0}},
    cooldown:{turns:6,months:36},weight:2,
    choices:[
      {id:'channel',label:'Dẫn khí vào kinh mạch',chance:0.65,
        success:{effects:{qiScale:8,log:'Ngươi theo dòng linh khí điều tức, tu vi tăng tiến.',logColor:'g'}},
        failure:{effects:{hurt:1,log:'Linh tuyền xoáy mạnh, kinh mạch bị xung kích và ngươi bị thương nhẹ.',logColor:'b'}}},
      {id:'observe',label:'Quan sát dòng nước rồi điều tức',
        effects:{qiScale:2,log:'Ngươi quan sát linh tuyền, lĩnh hội được một chút đạo vận.',logColor:'g'}},
      {id:'leave',label:'Rời khỏi tuyền nhãn',
        effects:{log:'Ngươi tránh xa dòng linh tuyền đang dị biến.'}}
    ]
  });

  EE.register({
    id:'ee_world_sonmon_fellow_cultivator',
    title:'Gặp tu sĩ đồng đạo',
    description:'Trước Sơn Môn, một tu sĩ đồng đạo dừng chân trao đổi điều tâm đắc trên đường tu hành.',
    img:'worldSon',presentation:'significant',category:'explore',group:'encounter',activity:'explore',
    world:{locationId:'location:sonmon'},conditions:{realm:{min:0}},
    cooldown:{turns:5,months:30},weight:2,
    choices:[
      {id:'discuss',label:'Cùng luận đạo',chance:0.6,
        success:{effects:{qiScale:6,log:'Cuộc luận đạo giúp ngươi thông suốt một đoạn tâm pháp.',logColor:'g'}},
        failure:{effects:{months:1,log:'Hai người bàn luận hồi lâu nhưng chưa tìm được lời giải.',logColor:'y'}}},
      {id:'ask',label:'Hỏi thăm đạo lộ',
        effects:{log:'Đạo hữu kể về những lối đi quanh Sơn Môn, rồi hai người chắp tay từ biệt.'}},
      {id:'leave',label:'Chào rồi tiếp tục hành trình',
        effects:{log:'Ngươi chào vị đạo hữu và tiếp tục hành trình.'}}
    ]
  });

  // Existing IDs keep their original definitions, choices, rewards and no-context weights.
  for(const [id,locationId] of [
    ['ee_explore_spirit_vein','location:coctu'],
    ['ee_seed_found','location:coctu'],
    ['ee_cult_master_advice','location:sonmon'],
    ['ee_explore_opportunity','location:sonmon'],
    ['ee_explore_merchant','location:sonmon'],
    ['ee_explore_ruins','location:sonmon']
  ])EE.setWorldAffinity(id,locationId);

})(typeof window!=='undefined'?window:globalThis);
