'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true,gen:2};
const session=raw=>loadGame({storage:{[key]:JSON.stringify(raw)}});

test('V2.4.2 save gets additive per-life world defaults without altering legacy fields',()=>{
  const game=session({...base,extraFutureField:{keep:true}});
  game.click('continueGame');
  assert.equal(game.run('S.world.v'),1);
  assert.equal(game.run('S.world.lifeGen'),2);
  assert.equal(game.run('S.world.currentLocationId'),null);
  assert.equal(game.run('S.m'),192);
  assert.equal(game.run('S.stone'),7);
  assert.equal(game.run('save()'),true);
  const stored=JSON.parse(game.storage.get(key));
  assert.deepEqual(stored.extraFutureField,{keep:true});
  assert.equal(stored.world.v,1);
});

test('world progress round-trips, deduplicates IDs and resets on rebirth',()=>{
  const game=session({...base,world:{v:1,lifeGen:2,currentLocationId:'location:coctu',
    discoveredLocationIds:['location:coctu','location:coctu','bad id'],
    visitedLocationIds:['location:coctu','location:unknown'],progress:{marker:3}}});
  game.click('continueGame');
  assert.deepEqual(game.val('S.world.discoveredLocationIds'),['location:coctu']);
  assert.deepEqual(game.val('S.world.visitedLocationIds'),['location:coctu']);
  assert.equal(game.run('S.world.currentLocationId'),'location:coctu');
  assert.equal(game.run('save()'),true);
  assert.equal(game.run('load().world.progress.marker'),3);
  game.run('reborn()');
  assert.equal(game.run('S.world.lifeGen'),3);
  assert.deepEqual(game.val('S.world.discoveredLocationIds'),[]);
  assert.equal(game.run('S.m'),192);
});

test('future world version is unreadable and cannot be overwritten by autosave',()=>{
  const raw=JSON.stringify({...base,world:{v:2,lifeGen:2}});
  const game=loadGame({storage:{[key]:raw}});
  assert.equal(game.run('unreadableSlot'),true);
  assert.equal(game.run('save()'),false);
  game.fire('pagehide');
  assert.equal(game.storage.get(key),raw);
});

test('portrait patch uses same validation gate and preserves pending event data',()=>{
  const raw={...base,gender:null,ee:{pending:'ee_closed_smooth',pendingActivity:'quan',choices:{},history:{}}};
  const game=session(raw);
  const before=game.storage.get(key);
  game.run("document.querySelectorAll('[data-saved-gender]')[0].onclick()");
  const stored=JSON.parse(game.storage.get(key));
  assert.equal(stored.gender,'male');
  assert.deepEqual(stored.ee,JSON.parse(before).ee);
});

test('a new character keeps the selected portrait across reload without replacing the existing journey',()=>{
  const previous={...base,gender:'female'};
  const game=session(previous);
  const original=game.storage.get(key);
  game.run("$('genderMale').onchange({target:{value:'male'}})");
  assert.ok(game.storage.get(key+'_gender_draft_v1').length<100,'portrait draft stays small');
  const beforeRoll=loadGame({storage:Object.fromEntries(game.storage)});
  assert.equal(beforeRoll.run('S.gender'),'male');
  assert.equal(beforeRoll.el('genderMale').checked,true);
  assert.equal(beforeRoll.storage.get(key),original);
  beforeRoll.run('toggleRoll()');
  beforeRoll.run("$('genderFemale').onchange({target:{value:'female'}})");
  const afterRoll=loadGame({storage:Object.fromEntries(beforeRoll.storage)});
  assert.equal(afterRoll.run('S.gender'),'female');
  assert.equal(afterRoll.el('genderFemale').checked,true);
  assert.equal(afterRoll.run('S.rolled'),true);
  assert.equal(afterRoll.storage.get(key),original);
});

test('portrait draft never overrides the saved character and is discarded after replacement',()=>{
  const game=session({...base,gender:'female'});
  game.run("$('genderMale').onchange({target:{value:'male'}})");
  game.click('continueGame');
  assert.equal(game.run('S.gender'),'female');
  assert.equal(game.run('load().gender'),'female');
  const reopened=loadGame({storage:Object.fromEntries(game.storage)});
  reopened.click('continueGame');
  assert.equal(reopened.run('S.gender'),'female');
  assert.equal(reopened.run('readGenderDraft()'),null);
});

test('stale full save and portrait patch cannot overwrite a newer revision',()=>{
  const game=session({...base,_saveRevision:7});
  game.click('continueGame');
  const newer={...base,qi:99,_saveRevision:8};
  const raw=JSON.stringify(newer);
  game.storage.set(key,raw);
  assert.equal(game.run('SaveManager.isCurrent()'),false);
  assert.equal(game.run("(()=>{try{SaveManager.write(S);return 'wrote'}catch(e){return e.code}})()"),'SAVE_CONFLICT');
  assert.equal(game.run("(()=>{try{SaveManager.patchStored(sane,s=>s.gender='male');return 'wrote'}catch(e){return e.code}})()"),'SAVE_CONFLICT');
  assert.equal(game.storage.get(key),raw);
});

test('legacy save gains a revision without changing its gameplay fields',()=>{
  const game=session(base);
  game.click('continueGame');
  assert.equal(game.run('SaveManager.isCurrent()'),true);
  assert.equal(game.run('save()'),true);
  const stored=JSON.parse(game.storage.get(key));
  assert.equal(stored._saveRevision,1);
  assert.equal(stored.qi,base.qi);
  assert.equal(stored.stone,base.stone);
});
