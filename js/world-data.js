// Minimal map for exercising the hierarchy. IDs are save contracts; do not rename.
(function(registry){
  registry.defineType('world');
  registry.defineType('plane',{parentType:'world'});
  registry.defineType('continent',{parentType:'plane'});
  registry.defineType('region',{parentType:'continent'});
  registry.defineType('location',{parentType:'region'});
  registry.register({id:'world:phamtien',type:'world',name:'Phàm Tiên Giới'});
  registry.register({id:'plane:nhangioi',type:'plane',parentId:'world:phamtien',name:'Nhân Giới'});
  registry.register({id:'continent:dongchau',type:'continent',parentId:'plane:nhangioi',name:'Đông Châu'});
  registry.register({id:'region:thanhson',type:'region',parentId:'continent:dongchau',name:'Thanh Sơn'});
  registry.register({id:'location:coctu',type:'location',parentId:'region:thanhson',name:'Cốc Tụ Linh',
    summary:'Linh khí tụ nơi đáy cốc, dấu chân đầu tiên trên lộ trình.',
    description:'Linh cốc ẩn giữa Thanh Sơn, nơi linh khí quẩn quanh suối ngọc và dược thảo mọc ven vách đá.',
    explorationHint:'Linh tuyền · hạt giống · linh khí',mapPosition:{x:34,y:62},
    thumbnailSrc:'img/world/coc-tu-linh.webp',backgroundSrc:'img/world/coc-tu-linh.webp',
    actionIds:['action:coctu-explore','action:coctu-herbs','action:coctu-spring'],
    eventPool:['ee_world_coctu_spring_anomaly','ee_explore_spirit_vein','ee_seed_found'],
    capabilities:[],requirements:{realmMin:0}});
  registry.register({id:'location:sonmon',type:'location',parentId:'region:thanhson',name:'Sơn Môn',
    summary:'Đường núi dẫn tới cổng môn phái giữa mây sớm.',
    description:'Bậc đá quanh Sơn Môn đưa khách lữ hành tới những cuộc gặp và dấu vết cơ duyên dưới chân núi.',
    explorationHint:'Đạo hữu · tàn quyển · thương nhân',mapPosition:{x:76,y:30},
    thumbnailSrc:'img/world/son-mon.webp',backgroundSrc:'img/world/son-mon.webp',
    actionIds:['action:sonmon-meet','action:sonmon-seek','action:sonmon-scout'],
    eventPool:['ee_world_sonmon_fellow_cultivator','ee_cult_master_advice','ee_explore_opportunity','ee_explore_merchant','ee_explore_ruins'],
    capabilities:[],requirements:{realmMin:0}});
  registry.validateRefs();
})(ContentRegistry);
