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
  assert.equal(game.el('worldPlaceImage').src,'img/world/coc-tu-linh-hd.jpg');
  assert.equal(game.el('worldHudLife').textContent,'16 / 120');
  assert.equal(game.el('worldHudStone').textContent,'7');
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
  assert.equal(game.el('worldPlaceImage').src,'img/world/son-mon-hd.jpg');
  assert.deepEqual(game.val("WorldActionRegistry.forLocation('location:sonmon').map(a=>a.label)"),
    ['Gặp gỡ đồng đạo','Tìm kiếm cơ duyên','Thăm dò sơn môn']);
  assert.deepEqual(game.val('({m:S.m,stone:S.stone,qi:S.qi})'),before);
  game.click('worldMapBack');
  game.el('worldLocations').children[0].children[2].click();
  assert.equal(game.el('worldPlaceImage').src,'img/world/coc-tu-linh-hd.jpg');
  assert.deepEqual(game.val('({m:S.m,stone:S.stone,qi:S.qi})'),before);
});

test('spring action costs four months and gives a capped qi reward without an encounter',()=>{
  const game=session();enter(game);
  game.run('Math.random=()=>0.99');
  actionButton(game,2).click();
  assert.equal(game.run('S.m'),196);
  assert.equal(game.run('S.stone'),7);
  assert.equal(game.run('S.ee.pending'),null);
  assert.ok(game.run('S.qi')>0);
  assert.match(game.el('worldRewardValue').textContent,/\+\d+ tu vi/);
  assert.equal(game.el('worldReward').hidden,false);
  assert.equal(game.el('worldHudLife').textContent,'16 / 120');
});

test('empty eligible action pool has no fallback or encounter draw',()=>{
  const game=session();enter(game);
  game.run('EventEngine.clear();globalThis.qaDraws=0;Math.random=()=>{qaDraws++;return 0.1};WorldUI.render()');
  actionButton(game,0).click();
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.ee.pending'),null);
  assert.equal(game.run('S.ee.turns'),0);
  assert.equal(game.run('qaDraws'),1);
  assert.match(game.el('worldRewardValue').textContent,/\+\d+ tu vi/);
});

test('four quiet world actions grant one stone and persist their progress',()=>{
  const game=session();enter(game);
  game.run('EventEngine.clear();WorldUI.render()');
  for(let i=0;i<4;i++)actionButton(game,0).click();
  assert.equal(game.run('S.world.progress.exploreVisits'),4);
  assert.equal(game.run('S.stone'),8);
  const saved=JSON.parse(game.storage.get(key));
  assert.equal(saved.world.progress.exploreVisits,4);
});

test('a world action updates its state without rebuilding hidden map or action cards',()=>{
  const game=session();
  game.click('openWorld');
  const mapCard=game.el('worldLocations').children[0];
  mapCard.children[2].click();
  const action=actionButton(game,0);
  game.run('EventEngine.clear();Math.random=()=>.99;WorldUI.render()');
  action.click();
  assert.equal(game.el('worldLocations').children[0],mapCard);
  assert.equal(actionButton(game,0),action);
  assert.equal(game.el('worldPlaceImage').src,'img/world/coc-tu-linh-hd.jpg');
  assert.match(game.el('worldHistory').children[0].textContent,/Cốc Tụ Linh/);
  const historyRow=game.el('worldHistory').children[0];
  game.run('WorldUI.render()');
  assert.equal(game.el('worldHistory').children[0],historyRow);
});

test('Lối Rừng offers distinct actions and its own encounters',()=>{
  const game=session();
  assert.equal(game.run("WorldEngine.locations().length"),5);
  assert.equal(game.run("WorldActionRegistry.forLocation('location:loirung').length"),3);
  assert.equal(game.run("EventEngine.get('ee_world_loi_rung_hidden_path').world.locationId"),'location:loirung');
  assert.equal(game.run("EventEngine.get('ee_world_loi_rung_wayfarer').world.locationId"),'location:loirung');
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('ee_world_loi_rung_hidden_path'),S,'explore',{locationId:'location:sonmon'})"),false);
});

test('locations unlock at Trúc Cơ and Kết Đan without changing old location access',()=>{
  const game=session();
  game.click('openWorld');
  assert.deepEqual(game.val("WorldEngine.locations().map(x=>WorldEngine.canAccess(S,x.id))"),
    [true,true,true,false,false]);
  assert.equal(game.el('worldLocations').children[3].children[2].disabled,true);
  assert.match(game.el('worldLocations').children[3].children[2].textContent,/Trúc Cơ/);
  game.run('S.realm=1;WorldUI.render()');
  assert.equal(game.el('worldLocations').children[3].children[2].disabled,false);
  assert.equal(game.el('worldLocations').children[4].children[2].disabled,true);
  game.run('S.realm=2;WorldUI.render()');
  assert.equal(game.el('worldLocations').children[4].children[2].disabled,false);
});

test('action profiles differ while base rewards stay below routine cultivation and harvesting',()=>{
  const game=session();
  const profiles=game.val("WorldEngine.locations().map(loc=>WorldActionRegistry.forLocation(loc.id).map(a=>[a.cost.months,a.reward.qiRate,a.reward.herb,a.encounterChance,a.risk]))");
  assert.deepEqual(profiles.map(group=>group.map(action=>action[0])),
    [[3,2,4],[2,4,3],[2,3,2],[4,5,3],[5,6,4]]);
  assert.ok(profiles.flat().every(([months,qiRate,herb,chance,risk])=>
    qiRate<=.8&&herb/months<=.5&&chance<=.56&&risk<=.25));
});

test('repeated gathering tapers off without farming all stone rewards from one action',()=>{
  const game=session();enter(game);
  game.run('EventEngine.clear();Math.random=()=>.99;WorldUI.render()');
  for(let i=0;i<36;i++)actionButton(game,1).click();
  assert.equal(game.run('S.herb'),4);
  assert.equal(game.run('S.stone'),8);
  assert.equal(game.run('S.world.progress.stoneRewards'),1);
  assert.equal(game.run("S.world.progress.actionVisits['action:coctu-herbs']"),36);
  assert.match(game.el('worldRewardValue').textContent,/Thu hoạch giảm/);
  assert.match(actionButton(game,1).children[1].children[2].textContent,/linh thảo đã cạn/);
  assert.match(game.el('worldHistory').children[0].textContent,/Cốc Tụ Linh/);
  const reload=session(JSON.parse(game.storage.get(key)));
  enter(reload);
  assert.match(reload.el('worldHistory').children[0].textContent,/Cốc Tụ Linh/);
  assert.equal(reload.run('S.world.progress.stoneRewards'),1);
});

test('different world actions can earn the eight stone rewards without travel cost',()=>{
  const game=session();enter(game);
  game.run('EventEngine.clear();Math.random=()=>.99;WorldUI.render()');
  for(let place=0;place<3;place++){
    if(place){game.click('worldMapBack');game.el('worldLocations').children[place].children[2].click()}
    for(let action=0;action<3;action++)for(let visit=0;visit<4;visit++)actionButton(game,action).click();
  }
  assert.equal(game.run('S.world.progress.stoneRewards'),8);
  assert.equal(game.run('S.stone'),15);
  assert.equal(game.run('S.world.progress.exploreVisits'),36);
});

test('older exploration progress derives earned stone count and risky action uses existing wounds',()=>{
  const game=session();enter(game,2);
  game.run('EventEngine.clear();Math.random=()=>0;S.world.progress.exploreVisits=12;WorldUI.render()');
  actionButton(game,1).click();
  assert.equal(game.run('S.m'),195);
  assert.equal(game.run('S.hurt'),1);
  assert.equal(game.run('S.stone'),7);
  assert.equal(game.run('S.world.progress.stoneRewards'),3);
  assert.match(game.el('worldExploreFeedback').textContent,/thương thế tăng/);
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
    assert.equal(game.run('qaDraws'),2);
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

test('resolving a location encounter shows its outcome in the shared reward panel',()=>{
  const game=session();enter(game);
  game.run("S.ee.queue=['ee_world_coctu_spring_anomaly'];Math.random=()=>.1");
  actionButton(game,2).click();
  assert.equal(game.run('S.ee.pending'),'ee_world_coctu_spring_anomaly');
  game.el('evO').children[2].click();
  assert.equal(game.run('S.ee.pending'),null);
  assert.equal(game.el('worldReward').hidden,false);
  assert.ok(game.el('worldRewardValue').textContent.length>0);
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
