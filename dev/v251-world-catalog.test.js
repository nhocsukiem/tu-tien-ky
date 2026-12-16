'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {loadGame,htmlInfo}=require('./harness');
const oldChoices=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/phase0-event-ids.json')));

test('world catalog loads after locations and preserves existing event IDs and choices',()=>{
  const scripts=htmlInfo().scripts;
  assert.ok(scripts.indexOf('js/world-events.js')>scripts.indexOf('js/world-data.js'));
  const game=loadGame();
  const catalog=game.val('EventEngine.list().map(e=>({id:e.id,choices:e.choices.map(c=>c.id)}))');
  assert.equal(catalog.length,87+24+1);
  for(const [id,choices] of Object.entries(oldChoices))
    assert.deepEqual(catalog.find(event=>event.id===id)?.choices,choices,id);
  assert.deepEqual(game.val('[EVENTS.length,EV.length,PASS.length]'),[9,17,7]);
  assert.equal(catalog.filter(event=>event.id.startsWith('ee_world_')).length,12);
});

test('new world events are only eligible at their own location',()=>{
  const game=loadGame();
  const state="{realm:0,m:192,life:120,stone:2,log:[],gen:1}";
  assert.equal(game.run(`EventEngine.isEventEligible(EventEngine.get('ee_world_coctu_spring_anomaly'),${state},'explore',{locationId:'location:coctu'})`),true);
  assert.equal(game.run(`EventEngine.isEventEligible(EventEngine.get('ee_world_coctu_spring_anomaly'),${state},'explore',{locationId:'location:sonmon'})`),false);
  assert.equal(game.run(`EventEngine.isEventEligible(EventEngine.get('ee_world_sonmon_fellow_cultivator'),${state},'explore',{locationId:'location:coctu'})`),false);
  assert.equal(game.run(`EventEngine.isEventEligible(EventEngine.get('ee_world_sonmon_fellow_cultivator'),${state},'explore')`),false);
});
