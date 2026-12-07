'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame,htmlInfo}=require('./harness');

const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true};
const scripts=htmlInfo().scripts.flatMap(file=>file==='js/game.js'
  ?['dev/fixtures/world-event-catalog.js',file]:[file]);
const session=raw=>{const game=loadGame({scripts,storage:{[key]:JSON.stringify(raw)}});game.click('continueGame');return game};

test('unassigned event stays outside strict world pool while old calls keep baseline selection',()=>{
  const game=session(base);
  assert.equal(game.run("EventEngine.isEventEligible(EventEngine.get('qa_world_location'),S,'explore')"),false);
  assert.equal(game.run("EventEngine.selectNextEvent(S,'explore')?.id==='qa_world_location'"),false);
  assert.notEqual(game.run("EventEngine.selectNextEvent(S,'explore',{locationId:'location:coctu'})?.id"),'qa_world_location');
  assert.notEqual(game.run("EventEngine.selectNextEvent(S,'explore',{locationId:'location:coctu',actionId:'action:coctu-spring'})?.id"),'qa_world_location');
  assert.equal(game.run("EventEngine.selectNextEvent(S,'explore',{locationId:'location:missing'})"),null);
  assert.throws(()=>game.run("EventEngine.register({id:'qa_bad_world',title:'Sai',world:{locationId:'location:missing'},choices:[{id:'x',label:'X'}]})"),/world location/);
});

test('pending world context survives save/reload and choice pays once',()=>{
  const game=session(base);
  game.run("S.ee.pending='qa_world_location';S.ee.pendingActivity='explore';S.ee.pendingContext={worldId:'world:phamtien',locationId:'location:coctu'}");
  assert.equal(game.run('S.ee.pending'),'qa_world_location');
  assert.equal(game.run('S.ee.pendingContext.worldId'),'world:phamtien');
  assert.equal(game.run('save()'),true);
  const reloaded=session(JSON.parse(game.storage.get(key)));
  assert.equal(reloaded.run('S.ee.pending'),'qa_world_location');
  assert.equal(reloaded.run("EventEngine.choose(S,'take').ok"),true);
  assert.equal(reloaded.run('S.stone'),9);
  assert.equal(reloaded.run("EventEngine.choose(S,'take').ok"),false);
  reloaded.run('save()');
  const again=session(JSON.parse(reloaded.storage.get(key)));
  assert.equal(again.run('S.stone'),9);
  assert.equal(again.run('S.ee.history.qa_world_location.count'),1);
});

test('invalid saved location context clears pending without reward',()=>{
  const game=session({...base,ee:{pending:'qa_world_location',pendingActivity:'explore',
    pendingContext:{locationId:'location:missing'}}});
  assert.equal(game.run('S.ee.pending'),null);
  assert.equal(game.run('S.stone'),7);
});
