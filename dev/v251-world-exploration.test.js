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
function enter(game,index=0){
  game.click('openWorld');
  game.el('worldLocations').children[index].children[2].click();
}
function actionButton(game,index){return game.el('worldActionList').children[index].children[0]}

test('map opens a separate location view with exactly three configured actions at Cốc',()=>{
  const game=session();
  game.click('openWorld');
  assert.equal(game.el('worldMapView').hidden,false);
  assert.equal(game.el('worldPlaceView').hidden,true);
  assert.equal(game.el('worldActionList').children.length,0);
  game.el('worldLocations').children[0].children[2].click();
  assert.equal(game.el('worldMapView').hidden,true);
  assert.equal(game.el('worldPlaceView').hidden,false);
  assert.equal(game.el('worldCurrentName').textContent,'Cốc Tụ Linh');
  assert.equal(game.el('worldPlaceImage').src,'img/world/coc-tu-linh.webp');
  assert.deepEqual(game.val("WorldActionRegistry.forLocation('location:coctu').map(a=>a.label)"),
    ['Thám hiểm linh cốc','Tìm kiếm linh dược','Khảo sát linh tuyền']);
  assert.equal(game.el('worldActionList').children.length,3);
  assert.match(actionButton(game,0).children[1].children[0].textContent,/Thám hiểm linh cốc/);
  assert.doesNotMatch(game.el('worldActionList').children.map(item=>item.children[0].children[1].children[0].textContent).join(' '),/đồng đạo/);
  assert.equal(game.run('WorldUI.backToMap()'),true);
  assert.equal(game.el('worldMapView').hidden,false);
  assert.equal(game.run('S.world.currentLocationId'),'location:coctu');
});

test('Sơn Môn shows its own image and three different actions without travel cost',()=>{
  const game=session();
  const before=game.val('({m:S.m,stone:S.stone,qi:S.qi})');
  enter(game,1);
  assert.equal(game.el('worldCurrentName').textContent,'Sơn Môn');
  assert.equal(game.el('worldPlaceImage').src,'img/world/son-mon.webp');
  assert.deepEqual(game.val("WorldActionRegistry.forLocation('location:sonmon').map(a=>a.label)"),
    ['Gặp gỡ đồng đạo','Tìm kiếm cơ duyên','Thăm dò sơn môn']);
  assert.deepEqual(game.val('({m:S.m,stone:S.stone,qi:S.qi})'),before);
  game.click('worldMapBack');
  game.el('worldLocations').children[0].children[2].click();
  assert.equal(game.el('worldPlaceImage').src,'img/world/coc-tu-linh.webp');
  assert.deepEqual(game.val('({m:S.m,stone:S.stone,qi:S.qi})'),before);
});

test('action costs three months, no stone, and miss gives clear feedback',()=>{
  const game=session();enter(game);
  game.reseed(1);
  actionButton(game,2).click();
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.stone'),7);
  assert.equal(game.run('S.ee.pending'),null);
  assert.match(game.el('worldExploreFeedback').textContent,/chưa gặp cơ duyên mới/);
});

test('empty eligible action pool has no fallback or encounter draw',()=>{
  const game=session();enter(game);
  game.run('EventEngine.clear();globalThis.qaDraws=0;Math.random=()=>{qaDraws++;return 0.1};WorldUI.render()');
  actionButton(game,0).click();
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.ee.pending'),null);
  assert.equal(game.run('S.ee.turns'),0);
  assert.equal(game.run('qaDraws'),0);
  assert.match(game.el('worldExploreFeedback').textContent,/chưa gặp cơ duyên mới/);
});

test('strict location and action filtering excludes other pools and unassigned events',()=>{
  const game=session();enter(game);
  game.run("EventEngine.register({id:'qa_other_explore',title:'Other',activity:'explore',priority:999,choices:[{id:'ok',label:'OK'}]});S.ee.queue=['ee_world_sonmon_fellow_cultivator']");
  const context="{locationId:'location:coctu',actionId:'action:coctu-spring'}";
  const allowed=game.val("WorldActionRegistry.get('action:coctu-spring').eventIds");
  for(let seed=0;seed<20;seed++){
    game.reseed(seed);
    const id=game.run("EventEngine.selectNextEvent(S,'explore',"+context+")?.id");
    assert.ok(allowed.includes(id),id);
  }
  assert.equal(game.run("EventEngine.selectNextEvent(S,'explore',{locationId:'location:coctu',actionId:'action:sonmon-meet'})"),null);
  assert.equal(game.run("EventEngine.selectNextEvent(S,'explore',{locationId:'location:sonmon',actionId:'action:sonmon-scout'},'ee_seed_found')"),null);
  assert.equal(game.run("EventEngine.selectNextEvent(S,'explore')?.id"),'qa_other_explore');
});

test('one encounter gate roll, one pending event, action context and pending lock survive reload',()=>{
  for(const [roll,hit] of [[0.9,false],[0.1,true]]){
    const game=session();enter(game);
    game.run("S.ee.queue=['ee_world_coctu_spring_anomaly'];globalThis.qaDraws=0;Math.random=()=>{qaDraws++;return "+roll+"}");
    actionButton(game,2).click();
    assert.equal(game.run('qaDraws'),1);
    assert.equal(game.run('S.ee.turns'),hit?1:0);
    assert.equal(game.run('S.ee.pending'),hit?'ee_world_coctu_spring_anomaly':null);
    if(!hit)continue;
    assert.equal(game.run('S.ee.pendingContext.actionId'),'action:coctu-spring');
    assert.equal(actionButton(game,2).disabled,true);
    assert.equal(game.el('worldMapBack').disabled,true);
    assert.equal(game.run('WorldUI.backToMap()'),false);
    const reload=session(JSON.parse(game.storage.get(key)));
    assert.equal(reload.run('S.ee.pendingContext.actionId'),'action:coctu-spring');
    assert.equal(reload.run("EventEngine.choose(S,'leave').ok"),true);
    assert.equal(reload.run("EventEngine.choose(S,'leave').ok"),false);
    assert.equal(reload.run('S.ee.history.ee_world_coctu_spring_anomaly.count'),1);
    assert.equal(reload.run("EventEngine.isEventEligible(EventEngine.get('ee_world_coctu_spring_anomaly'),S,'explore',{locationId:'location:coctu'})"),false);
  }
});

test('wrong-location action is rejected without time, event or state change',()=>{
  const game=session();enter(game);
  const before=game.val('({m:S.m,stone:S.stone,ee:JSON.stringify(S.ee)})');
  assert.equal(game.run("exploreWorld('action:sonmon-meet')"),false);
  assert.deepEqual(game.val('({m:S.m,stone:S.stone,ee:JSON.stringify(S.ee)})'),before);
});

test('rebirth clears per-life location progress',()=>{
  const game=session();enter(game);
  game.run('reborn()');
  assert.equal(game.run('S.gen'),2);
  assert.equal(game.run('S.world.currentLocationId'),null);
  assert.deepEqual(game.val('S.world.visitedLocationIds'),[]);
});

test('no-context Tu hành and Ngoại du selections match the old catalog',()=>{
  const scripts=htmlInfo().scripts.filter(file=>file!=='js/world-events.js'&&file!=='js/world-actions.js');
  const old=loadGame({scripts,storage:{[key]:JSON.stringify(base)}});old.click('continueGame');
  const now=session();
  for(const activity of ['cultivation','quan','explore'])for(let seed=0;seed<25;seed++){
    old.reseed(seed);now.reseed(seed);
    const expression="EventEngine.selectNextEvent(S,'"+activity+"')?.id||null";
    assert.equal(now.run(expression),old.run(expression),activity+' seed '+seed);
  }
});
