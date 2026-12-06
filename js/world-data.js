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
    summary:'Linh khí tụ nơi đáy cốc, dấu chân đầu tiên trên lộ trình.',explorationHint:'Linh tuyền · hạt giống · linh khí',mapPosition:{x:34,y:62},thumbnailSrc:'img/world/coc-tu-linh.webp',capabilities:[],requirements:{realmMin:0}});
  registry.register({id:'location:sonmon',type:'location',parentId:'region:thanhson',name:'Sơn Môn',
    summary:'Đường núi dẫn tới cổng môn phái giữa mây sớm.',explorationHint:'Đạo hữu · tàn quyển · thương nhân',mapPosition:{x:76,y:30},thumbnailSrc:'img/world/son-mon.webp',capabilities:[],requirements:{realmMin:0}});
  registry.validateRefs();
})(ContentRegistry);
