'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

test('early choice events wait at least 24 months while later realms retain their timer',()=>{
  const game=loadGame({seed:42});
  game.run('S.realm=0;Math.random=()=>0');
  assert.equal(game.run('nextEv()'),24);
  game.run('S.realm=1');
  assert.equal(game.run('nextEv()'),6);
  assert.equal(game.run('nextP()'),2);
});

test('passive event cooldown survives save and prevents an immediate repeat',()=>{
  const game=loadGame({seed:41});
  game.click('rAuto');game.el('nameIn').value='Cooldown';game.run('render()');
  game.click('rGo');game.flush();game.run('stopAuto()');
  game.run('S.m=240;passive()');
  const first=game.val('Object.keys(S.passiveCooldowns).map(Number)')[0];
  game.run('S.m+=3;passive()');
  const seen=game.val('Object.keys(S.passiveCooldowns).map(Number)');
  assert.equal(seen.length,2);
  assert.notEqual(seen[1],first);
  game.run('save()');
  const stored=game.storage.get('tutien_save_v2');
  const reloaded=loadGame({seed:41,storage:{tutien_save_v2:stored}});
  reloaded.click('continueGame');reloaded.run('stopAuto()');
  assert.deepEqual(reloaded.val('S.passiveCooldowns'),game.val('S.passiveCooldowns'));
  reloaded.run('S.m+=3;passive()');
  assert.equal(reloaded.val('Object.keys(S.passiveCooldowns).length'),3);
});
