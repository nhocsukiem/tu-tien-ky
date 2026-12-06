// Test-only data definitions. Never load this catalogue in index.html.
(function(registry){
  for(const type of ['secret-realm','race','sect','artifact','technique','combat-encounter'])
    registry.defineType(type);
  registry.register({id:'race:nhantoc',type:'race',name:'Nhân tộc'});
  registry.register({id:'sect:thanhson',type:'sect',name:'Thanh Sơn Tông',
    refs:['location:sonmon'],capabilities:['sectService']});
  registry.register({id:'artifact:ngocboi',type:'artifact',name:'Ngọc Bội',
    capabilities:['equipment']});
  registry.register({id:'technique:thanhkhi',type:'technique',name:'Thanh Khí Quyết',
    requirements:{realmMin:0},capabilities:['cultivationTechnique']});
  registry.register({id:'secret-realm:thachmon',type:'secret-realm',name:'Thạch Môn',
    refs:['location:coctu'],capabilities:['secretRealmEntry']});
  registry.register({id:'combat-encounter:sonthu',type:'combat-encounter',name:'Sơn Thú',
    refs:['location:sonmon'],capabilities:['combatEncounter']});
  registry.validateRefs();
})(ContentRegistry);
