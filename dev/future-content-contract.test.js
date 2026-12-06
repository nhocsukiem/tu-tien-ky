'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame,htmlInfo}=require('./harness');

const scripts=htmlInfo().scripts.flatMap(file=>file==='js/game.js'
  ?['dev/fixtures/future-content-catalog.js',file]:[file]);
const base={root:'Chân linh căn',m:192,qi:0,life:120,realm:0,log:[],name:'An',paused:true};
const session=()=>loadGame({scripts,storage:{tutien_save_v2:JSON.stringify(base)}});

test('future content types register as data without changing core modules',()=>{
  const game=session();
  assert.equal(game.run('ContentRegistry.validateRefs()'),true);
  assert.deepEqual(game.val("['secret-realm','race','sect','artifact','technique','combat-encounter'].map(t=>ContentRegistry.list(t).length)"),
    [1,1,1,1,1,1]);
  assert.equal(game.run("ContentRegistry.get('secret-realm:thachmon').refs[0]"),'location:coctu');
  assert.equal(game.run("WorldEngine.locations().length"),2);
  game.click('continueGame');
  assert.equal(game.run('S.systems'),undefined);
  assert.equal(game.run('S.m'),192);
  assert.equal(game.run('S.world.v'),1);
});

test('duplicate ID and missing reference are rejected before use',()=>{
  const game=session();
  assert.throws(()=>game.run("ContentRegistry.register({id:'race:nhantoc',type:'race',name:'Trùng'})"),/duplicate/);
  game.run("ContentRegistry.register({id:'artifact:loi',type:'artifact',name:'Lỗi',refs:['location:khongco']})");
  assert.throws(()=>game.run('ContentRegistry.validateRefs()'),/missing reference/);
});
