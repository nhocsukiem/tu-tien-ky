'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {loadGame}=require('./harness');

const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true};
function session(extra={}){
  const game=loadGame({storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');
  return game;
}

test('world screen uses the same state and navigation costs no time or resources',()=>{
  const game=session();
  const before=game.val('({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)})');
  game.click('openWorld');
  assert.equal(game.run('ScreenManager.current()'),'world');
  assert.equal(game.visible('worldScreen'),true);
  assert.equal(game.visible('roll'),false);
  assert.equal(game.el('worldCharacter').textContent,'An');
  assert.equal(game.el('worldLocations').children.length,5);
  assert.deepEqual(game.val('({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)})'),before);
  game.el('worldLocations').children[0].children[2].click();
  assert.equal(game.run('S.world.currentLocationId'),'location:coctu');
  assert.equal(game.run('load().world.currentLocationId'),'location:coctu');
  assert.deepEqual(game.val('({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)})'),before);
  game.click('worldBack');
  assert.equal(game.run('ScreenManager.current()'),'cultivation');
  assert.equal(game.visible('worldScreen'),false);
});

test('pending event blocks world navigation without changing its pending choice',()=>{
  const game=session({ee:{pending:'ee_closed_smooth',pendingActivity:'quan'}});
  game.click('openWorld');
  assert.equal(game.run('ScreenManager.current()'),'cultivation');
  assert.equal(game.run('S.ee.pending'),'ee_closed_smooth');
});

test('world theme control updates shared theme preference',()=>{
  const game=session();
  game.click('openWorld');
  game.el('worldThemeChoice').value='light';
  game.el('worldThemeChoice').onchange();
  assert.equal(game.el('themeChoice').value,'light');
});

test('local candidate labels identify V2.5.2 Optimization & Stability',()=>{
  const game=session();
  assert.equal(game.run('APP_VERSION'),'v2.5.2');
  assert.equal(game.el('verBadge').textContent,'v2.5.2');
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  assert.match(html,/<meta name="application-name" content="Tu Tiên Ký V2\.5\.2 · Optimization & Stability">/);
});
