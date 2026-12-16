'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

test('future-dated journal entries are isolated from the current life and retained across save and reincarnation',()=>{
  const save={root:'Chân linh căn',m:240,qi:100,life:120,realm:0,gen:2,
    name:'An',paused:true,rolling:false,rolled:true,log:[
      {t:'Ghi chép từ kiếp cũ',c:'y',m:1337},
      {t:'Tu vi tăng trong kiếp này',c:'g',m:236},
      {t:'Ghi chép chưa có ngày',c:'y'}]};
  const game=loadGame({storage:{tutien_save_v2:JSON.stringify(save)}});
  game.click('continueGame');
  assert.deepEqual(game.val('S.log.map(entry=>entry.t)'),
    ['Tu vi tăng trong kiếp này','Ghi chép chưa có ngày']);
  assert.deepEqual(game.val('S.historicalLog.map(entry=>entry.t)'),['Ghi chép từ kiếp cũ']);
  assert.equal(game.run('S.log.every(entry=>!Number.isFinite(entry.m)||entry.m<=S.m)'),true);
  game.run('save()');
  assert.deepEqual(game.val('load().historicalLog.map(entry=>entry.t)'),['Ghi chép từ kiếp cũ']);
  game.run('reborn()');
  assert.equal(game.run('S.gen'),3);
  assert.deepEqual(game.val('S.historicalLog.map(entry=>entry.t)'),['Ghi chép từ kiếp cũ']);
  assert.equal(game.run('S.log.some(entry=>entry.t.includes("Ghi chép từ kiếp cũ"))'),false);
});

test('migration keeps the complete existing historical archive',()=>{
  const historicalLog=Array.from({length:150},(_,i)=>({t:'Kiếp cũ '+i,c:'y',m:1200+i}));
  const save={root:'Chân linh căn',m:240,qi:0,life:120,realm:0,gen:3,
    name:'An',paused:true,rolling:false,rolled:true,log:[],historicalLog};
  const game=loadGame({storage:{tutien_save_v2:JSON.stringify(save)}});
  game.click('continueGame');
  assert.equal(game.run('S.historicalLog.length'),150);
  game.run('save()');
  assert.equal(game.run('load().historicalLog.length'),150);
});
