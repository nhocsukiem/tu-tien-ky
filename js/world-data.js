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
    thumbnailSrc:'img/world/coc-tu-linh.webp',backgroundSrc:'img/world/coc-tu-linh-hd.jpg',
    actionIds:['action:coctu-explore','action:coctu-herbs','action:coctu-spring'],
    eventPool:['ee_world_coctu_spring_anomaly','ee_world_coctu_echo','ee_world_retreat_secret','ee_explore_spirit_vein','ee_seed_found'],
    capabilities:[],requirements:{realmMin:0}});
  registry.register({id:'location:sonmon',type:'location',parentId:'region:thanhson',name:'Sơn Môn',
    summary:'Đường núi dẫn tới cổng môn phái giữa mây sớm.',
    description:'Bậc đá quanh Sơn Môn đưa khách lữ hành tới những cuộc gặp và dấu vết cơ duyên dưới chân núi.',
    explorationHint:'Đạo hữu · tàn quyển · thương nhân',mapPosition:{x:76,y:30},
    thumbnailSrc:'img/world/son-mon.webp',backgroundSrc:'img/world/son-mon-hd.jpg',
    actionIds:['action:sonmon-meet','action:sonmon-seek','action:sonmon-scout'],
    eventPool:['ee_world_sonmon_fellow_cultivator','ee_world_sonmon_ledger','ee_cult_master_advice','ee_explore_opportunity','ee_explore_merchant','ee_explore_ruins'],
    capabilities:[],requirements:{realmMin:0}});
  registry.register({id:'location:loirung',type:'location',parentId:'region:thanhson',name:'Lối Rừng Thanh Sơn',
    summary:'Lối mòn giữa rừng nối linh cốc với những người buôn dược liệu.',
    description:'Tán rừng che một con đường cũ. Người hái thuốc và lữ khách thỉnh thoảng dừng chân bên dòng suối.',
    explorationHint:'Linh thảo · đường mòn · lữ khách',mapPosition:{x:54,y:43},
    thumbnailSrc:'img/world/loi-rung-thumb.jpg',backgroundSrc:'img/world/loi-rung-hd.jpg',
    actionIds:['action:loirung-forage','action:loirung-follow','action:loirung-meet'],
    eventPool:['ee_world_loi_rung_hidden_path','ee_world_loi_rung_wayfarer','ee_world_loi_rung_beast','ee_seed_found'],
    capabilities:[],requirements:{realmMin:0}});
  registry.register({id:'location:vanhai',type:'location',parentId:'region:thanhson',name:'Vân Hải Cổ Đạo',
    summary:'Đường núi chìm trong mây, chỉ tu sĩ Trúc Cơ mới giữ vững thân pháp.',
    description:'Mây che các bậc đá trên sống núi. Linh khí đậm đặc, nhưng gió xoáy có thể đánh lạc người đi đường.',
    explorationHint:'Linh khí · mây mù · tàn tích',mapPosition:{x:23,y:25},
    thumbnailSrc:'img/world/world-hero.webp',backgroundSrc:'img/world/world-hero.webp',
    actionIds:['action:vanhai-breathe','action:vanhai-traverse','action:vanhai-search'],
    eventPool:['ee_world_vanhai_mist','ee_world_vanhai_relic'],
    capabilities:[],requirements:{realmMin:1}});
  registry.register({id:'location:quantinh',type:'location',parentId:'region:thanhson',name:'Đài Quan Tinh',
    summary:'Đài đá trên đỉnh cao chỉ hiện đường lên khi tu sĩ đạt Kết Đan.',
    description:'Từ đài đá nhìn xuống biển mây, những vết khắc cổ theo ánh sao hé lộ một góc đạo vận.',
    explorationHint:'Đạo vận · tinh tượng · cổ trận',mapPosition:{x:84,y:66},
    thumbnailSrc:'img/world/dong-chau-thanh-son.webp',backgroundSrc:'img/world/dong-chau-thanh-son.webp',
    actionIds:['action:quantinh-observe','action:quantinh-inspect','action:quantinh-meditate'],
    eventPool:['ee_world_quantinh_stars','ee_world_quantinh_guardian'],
    capabilities:[],requirements:{realmMin:2}});
  registry.validateRefs();
})(ContentRegistry);
