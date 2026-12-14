'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

function session(){
  const game=loadGame({seed:42});
  game.click('rAuto');
  game.el('nameIn').value='Cân bằng';
  game.run('render()');
  game.click('rGo');
  game.flush();
  game.run('stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;S.life=1000');
  return game;
}

test('weak first-life root reaches the first cap before old age',()=>{
  const game=session();
  game.run('S.realm=0;S.mult=.6;S.legacy=0');
  assert.equal(game.run('S.mult'),.6);
  assert.equal(game.run('cultivationAptitude()'),.85);
  assert.equal(game.run('stableGain()'),1.7);
  assert.ok(game.run('16+need()/stableGain()/12')<120);
});

test('higher-realm pills lose potency and high toxicity blocks a dose until recovery',()=>{
  const game=session();
  game.run('S.realm=2;S.pill=3;S.danDao.toxicity=90');
  assert.equal(game.run("DanDao.dose(S,'qi').useful"),false);
  game.run('eatPill()');
  assert.deepEqual(game.val('[S.pill,S.qi]'),[3,0]);
  game.run("advance(120,true,'quan')");
  assert.equal(game.run('DanDao.read(S).toxicity'),84);
  assert.equal(game.run("DanDao.dose(S,'qi').useful"),true);
  assert.ok(game.run("DanDao.doseGain(DanDao.dose(S,'qi'),need(),0)")<game.run('need()*.15'));
});

test('herb exchange spends common stock once and preserves registered lots',()=>{
  const game=session();
  game.run("S.herb=25;S.herbGrades={low:25};S.stone=0;LinhDuoc.stock(S,'thanh-nguyen',100,2,false,2)");
  assert.equal(game.run('tradeGenericHerbs()'),true);
  assert.deepEqual(game.val('[S.herb,S.stone,S.garden.lots[0].n]'),[2,1,2]);
  assert.equal(game.run('tradeGenericHerbs()'),false);
  assert.deepEqual(game.val('[S.herb,S.stone]'),[2,1]);
});
