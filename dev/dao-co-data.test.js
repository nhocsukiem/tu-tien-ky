'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

const key='tutien_save_v2';
const base={root:'Chân linh căn',name:'An',m:480,qi:240,life:250,realm:1,log:[],
  stone:17,herb:8,hqs:10,pill:2,bdp:{1:3},legacy:7,gen:2,mult:1.2,
  gender:'female',completedLives:[{gen:1,realm:0,age:80,ending:'Kết thúc'}]};
const open=value=>loadGame({storage:{[key]:JSON.stringify(value)},seed:3});
const snapshot=game=>game.val('load()');

test('legacy save gains defaults while existing progress and inventory survive two round trips',()=>{
  const game=open(base);
  const first=snapshot(game);
  assert.deepEqual(first.daoCo,{v:1,preparation:{realm:1,purity:40,compression:0,meridians:35,instability:0},quality:{},spent:0});
  for(const field of ['root','name','m','qi','life','realm','stone','herb','hqs','pill','bdp','legacy','gen','mult','gender','completedLives'])
    assert.deepEqual(first[field],base[field],field);
  assert.equal(game.run('S=load();previewingNewLife=false;save()'),true);
  const saved=JSON.parse(game.storage.get(key));
  assert.deepEqual(snapshot(game).daoCo,first.daoCo);
  assert.deepEqual(snapshot(game).daoCo,saved.daoCo);
});

test('invalid preparation values, mismatched realm and milestone grades normalize safely',()=>{
  const input={...base,realm:2,daoCo:{v:1,preparation:{realm:2,purity:101.7,compression:-4,meridians:NaN,instability:39.9},spent:-2,
    quality:{trucCo:'dia',kimDan:9,nguyenAnh:'tuPhu'}}};
  const game=open(input),value=snapshot(game).daoCo;
  assert.deepEqual(value,{v:1,preparation:{realm:2,purity:100,compression:0,meridians:35,instability:39},quality:{trucCo:'dia',kimDan:9},spent:0});
  assert.deepEqual(snapshot(open({...input,daoCo:{v:1,preparation:{realm:0,purity:99},quality:{trucCo:'invalid',kimDan:4}}})).daoCo,
    {v:1,preparation:{realm:2,purity:40,compression:0,meridians:35,instability:0},quality:{kimDan:4},spent:0});
  assert.equal(snapshot(open({...input,realm:3})).daoCo.preparation,null);
});

test('unsupported Dao Co version and corrupt core leave original save unreadable and protected',()=>{
  for(const input of [{...base,daoCo:{v:2}},{...base,realm:88}]){
    const raw=JSON.stringify(input),game=open(input);
    assert.equal(game.run('load()'),null);
    assert.equal(game.run('unreadableSlot'),true);
    assert.equal(game.run('save()'),false);
    assert.equal(game.storage.get(key),raw);
  }
});

test('new life and reincarnation receive a fresh Dao Co record',()=>{
  const game=loadGame({seed:3});
  assert.deepEqual(game.val('S.daoCo'),{v:1,preparation:{realm:0,purity:40,compression:0,meridians:35,instability:0},quality:{},spent:0});
  game.run("S.name='An';S.gender='female';S.daoCo.quality.trucCo='thien';S.daoCo.preparation.purity=92;reborn()");
  assert.deepEqual(game.val('S.daoCo'),{v:1,preparation:{realm:0,purity:40,compression:0,meridians:35,instability:0},quality:{},spent:0});
  assert.equal(game.run('S.gender'),'female');
});
