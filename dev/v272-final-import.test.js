'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {loadGame}=require('./harness');

const key='tutien_save_v2';
const backupKey=key+'_recovery_backup';
const valid={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true,gen:2};
const fixtures=path.join(__dirname,'../qa/fixtures/v272-final');

test('QA-074: repeated FX-12 and FX-20 imports preserve active save and recovery backup',()=>{
  for(const name of ['FX-12-future-version.json','FX-20-seclusion-v.json']){
    const raw=JSON.stringify(valid);
    const backup=JSON.stringify({...valid,name:'Recovery'});
    const game=loadGame({storage:{[key]:raw,[backupKey]:backup}});
    game.ctx.importText=fs.readFileSync(path.join(fixtures,name),'utf8');
    game.ctx.expectedRaw=raw;
    for(let attempt=0;attempt<2;attempt++){
      assert.throws(()=>game.run('SaveManager.importSave(importText,sane,expectedRaw)'),/Bế quan/,name);
      assert.equal(game.storage.get(key),raw,name);
      assert.equal(game.storage.get(backupKey),backup,name);
    }
    game.ctx.importText=JSON.stringify({...valid,name:'New'});
    game.run('SaveManager.importSave(importText,sane,expectedRaw)');
    assert.equal(JSON.parse(game.storage.get(key)).name,'New');
    assert.equal(game.storage.get(backupKey),raw);
    game.ctx.expectedRaw=game.storage.get(key);
    game.run('SaveManager.restoreBackup(sane,expectedRaw)');
    assert.equal(JSON.parse(game.storage.get(key)).name,'An');
  }
});

test('invalid top-level and nested schemas do not change either save slot',()=>{
  const raw=JSON.stringify(valid),backup=JSON.stringify({...valid,name:'Recovery'});
  const game=loadGame({storage:{[key]:raw,[backupKey]:backup}});
  game.ctx.expectedRaw=raw;
  for(const candidate of ['{',JSON.stringify({...valid,saveSchemaVersion:99}),
    JSON.stringify({...valid,qi:-1}),JSON.stringify({...valid,seclusion:{v:999}}),
    JSON.stringify({...valid,danDao:{v:2}}),JSON.stringify({...valid,garden:{v:2}})]){
    game.ctx.importText=candidate;
    assert.throws(()=>game.run('SaveManager.importSave(importText,sane,expectedRaw)'));
    assert.equal(game.storage.get(key),raw);
    assert.equal(game.storage.get(backupKey),backup);
  }
});

test('QA-080: unsupported world version is rejected in Vietnamese without changing saves',()=>{
  const raw=JSON.stringify(valid),backup=JSON.stringify({...valid,name:'Recovery'});
  const game=loadGame({storage:{[key]:raw,[backupKey]:backup}});
  game.ctx.importText=JSON.stringify({...valid,world:{v:999}});
  game.ctx.expectedRaw=raw;
  assert.throws(()=>game.run('SaveManager.importSave(importText,sane,expectedRaw)'),/Phiên bản Thiên Địa chưa được hỗ trợ/);
  assert.equal(game.storage.get(key),raw);
  assert.equal(game.storage.get(backupKey),backup);
});

test('failed storage writes leave the active save and prior backup intact',()=>{
  for(const blocked of [key,backupKey]){
    const raw=JSON.stringify(valid),backup=JSON.stringify({...valid,name:'Recovery'});
    const game=loadGame({storage:{[key]:raw,[backupKey]:backup}});
    game.ctx.importText=JSON.stringify({...valid,name:'Replacement'});
    game.ctx.expectedRaw=raw;
    game.ctx.localStorage.setItem=(slot,value)=>{
      if(slot===blocked)throw new Error('storage unavailable');
      game.storage.set(slot,String(value));
    };
    assert.throws(()=>game.run('SaveManager.importSave(importText,sane,expectedRaw)'),/storage unavailable/);
    assert.equal(game.storage.get(key),raw);
    assert.equal(game.storage.get(backupKey),backup);
  }
});
