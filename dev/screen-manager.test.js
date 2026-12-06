'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

const save={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true};
function resumed(extra={}){
  const game=loadGame({storage:{tutien_save_v2:JSON.stringify({...save,...extra})}});
  game.click('continueGame');
  return game;
}

test('start, continue, and menu use one state without changing time or resources',()=>{
  const game=resumed();
  assert.equal(game.run('ScreenManager.current()'),'cultivation');
  assert.equal(game.visible('roll'),false);
  const before=game.val('({m:S.m,qi:S.qi,stone:S.stone})');
  assert.equal(game.run("ScreenManager.navigate('start')"),false);
  game.click('backToMenu');
  assert.equal(game.run('ScreenManager.current()'),'start');
  assert.equal(game.visible('roll'),true);
  assert.equal(game.run("ScreenManager.navigate('world')"),false);
  game.click('continueGame');
  assert.equal(game.run('ScreenManager.current()'),'cultivation');
  assert.deepEqual(game.val('({m:S.m,qi:S.qi,stone:S.stone})'),before);
});

test('rebirth returns to character selection and world route needs a registered view',()=>{
  const game=resumed();
  game.run('reborn()');
  assert.equal(game.run('ScreenManager.current()'),'start');
  assert.equal(game.visible('roll'),true);
  assert.equal(game.run("ScreenManager.navigate('world')"),false);
  assert.equal(game.run('S.gen'),2);
});

test('pending event blocks a screen transition and stays in the shared state',()=>{
  const game=resumed({ee:{pending:'ee_closed_smooth',pendingActivity:'quan'}});
  assert.equal(game.run('S.ee.pending'),'ee_closed_smooth');
  assert.equal(game.run("ScreenManager.navigate('world')"),false);
  assert.equal(game.run('S.ee.pending'),'ee_closed_smooth');
});
