'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame,htmlInfo}=require('./harness');
const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true,pT:999,evT:999};
function session(raw=base){
  const game=loadGame({storage:{[key]:JSON.stringify(raw)}});
  game.click('continueGame');
  return game;
}
function atCoc(game){
  game.click('openWorld');
  game.el('worldLocations').children[0].children[2].click();
}

test('world action costs exactly three months; miss makes no event and no basic stone charge',()=>{
  const game=session();
  atCoc(game);
  assert.equal(game.el('worldExploreStatus').textContent,'Sẵn sàng khám phá');
  assert.match(game.el('worldExploreCondition').textContent,/Luyện Khí.*0 linh thạch/);
  assert.match(game.el('worldLocations').children[0].children[1].children[3].textContent,/Linh tuyền/);
  game.reseed(1); // First draw is above 0.5.
  game.click('worldExplore');
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.stone'),7);
  assert.equal(game.run('S.ee.pending'),null);
  assert.equal(game.el('worldExplore').disabled,false);
  assert.match(game.el('worldExploreFeedback').textContent,/Đã khám phá Cốc Tụ Linh trong 3 tháng/);
});

test('location status explains availability without inventing an event',()=>{
  const game=session();
  game.click('openWorld');
  assert.equal(game.el('worldExploreStatus').textContent,'Chưa chọn vị trí');
  game.el('worldLocations').children[1].children[2].click();
  assert.equal(game.el('worldCurrentName').textContent,'Sơn Môn');
  assert.match(game.el('worldLocations').children[1].children[1].children[3].textContent,/Đạo hữu/);
  game.run('EventEngine.clear();WorldUI.render()');
  assert.equal(game.el('worldExploreStatus').textContent,'Cơ duyên tạm lắng');
  assert.equal(game.el('worldExplore').disabled,false);
  game.reseed(7);
  game.click('worldExplore');
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.ee.pending'),null);
});

test('one successful encounter saves world context, locks actions, and resolves once after reload',()=>{
  const game=session();
  atCoc(game);
  game.run("S.ee.queue=['ee_world_coctu_spring_anomaly']");
  game.reseed(7); // First draw is below 0.5.
  game.click('worldExplore');
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.ee.pending'),'ee_world_coctu_spring_anomaly');
  assert.equal(game.run('S.ee.pendingContext.locationId'),'location:coctu');
  assert.equal(game.visible('ev'),true);
  assert.equal(game.el('worldExplore').disabled,true);
  assert.equal(game.el('worldExploreStatus').textContent,'Đang chờ cơ duyên');
  assert.match(game.el('worldExploreFeedback').textContent,/Gặp cơ duyên: Linh tuyền dị biến/);
  game.el('worldLocations').children[1].children[2].click();
  assert.equal(game.run('S.world.currentLocationId'),'location:coctu');
  const saved=JSON.parse(game.storage.get(key));
  const reload=session(saved);
  assert.equal(reload.run('S.ee.pending'),'ee_world_coctu_spring_anomaly');
  assert.equal(reload.run("EventEngine.choose(S,'leave').ok"),true);
  assert.equal(reload.run("EventEngine.choose(S,'leave').ok"),false);
  assert.equal(reload.run('S.ee.history.ee_world_coctu_spring_anomaly.count'),1);
  assert.equal(reload.run('S.m'),195);
});

test('affinity doubles only contextual selection weight and leaves no-context weight alone',()=>{
  const game=loadGame();
  game.run("EventEngine.clear();EventEngine.register({id:'qa_affinity',title:'A',activity:'explore',choices:[{id:'x',label:'X'}]});EventEngine.register({id:'qa_shared',title:'B',activity:'explore',choices:[{id:'x',label:'X'}]});EventEngine.setWorldAffinity('qa_affinity','location:coctu')");
  const s="{realm:0,m:192,life:120,stone:0,log:[],gen:1}";
  game.reseed(1);
  assert.equal(game.run(`EventEngine.selectNextEvent(${s},'explore',{locationId:'location:coctu'}).id`),'qa_affinity');
  game.reseed(1);
  assert.equal(game.run(`EventEngine.selectNextEvent(${s},'explore').id`),'qa_shared');
});

test('rebirth restores a fresh per-life world progress',()=>{
  const game=session();
  atCoc(game);
  game.run('reborn()');
  assert.equal(game.run('S.gen'),2);
  assert.equal(game.run('S.world.currentLocationId'),null);
  assert.deepEqual(game.val('S.world.visitedLocationIds'),[]);
});

test('shared event keeps world context through save and reload',()=>{
  const game=session();
  game.click('openWorld');
  game.el('worldLocations').children[1].children[2].click();
  game.run("S.ee.queue=['ee_explore_merchant']");
  game.reseed(7);
  game.click('worldExplore');
  assert.equal(game.run('S.ee.pending'),'ee_explore_merchant');
  assert.equal(game.run('S.ee.pendingContext.locationId'),'location:sonmon');
  const reload=session(JSON.parse(game.storage.get(key)));
  assert.equal(reload.run('S.ee.pendingContext.locationId'),'location:sonmon');
  assert.equal(reload.run("EventEngine.choose(S,'just_look').ok"),true);
  assert.equal(reload.run('S.ee.history.ee_explore_merchant.count'),1);
});

test('no-context Tu hành and Ngoại du selections match the old catalog',()=>{
  const scripts=htmlInfo().scripts.filter(file=>file!=='js/world-events.js');
  const old=sessionWithScripts(scripts);
  const now=session();
  for(const activity of ['cultivation','quan','explore']){
    for(let seed=0;seed<25;seed++){
      old.reseed(seed);now.reseed(seed);
      const expression=`EventEngine.selectNextEvent(S,'${activity}')?.id||null`;
      assert.equal(now.run(expression),old.run(expression),activity+' seed '+seed);
    }
  }
});

function sessionWithScripts(scripts){
  const game=loadGame({scripts,storage:{[key]:JSON.stringify(base)}});
  game.click('continueGame');
  return game;
}
