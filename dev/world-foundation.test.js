'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true,gen:2};
const session=extra=>{
  const game=loadGame({storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');
  return game;
};

test('world hierarchy has stable IDs, parents and breadcrumb',()=>{
  const game=session();
  assert.deepEqual(game.val("WorldEngine.ancestors('location:coctu').map(x=>x.id)"),
    ['world:phamtien','plane:nhangioi','continent:dongchau','region:thanhson','location:coctu']);
  assert.deepEqual(game.val("WorldEngine.children('region:thanhson').map(x=>x.id)"),
    ['location:coctu','location:sonmon','location:loirung','location:vanhai','location:quantinh']);
  assert.equal(game.run('ContentRegistry.validateRefs()'),true);
});

test('registry accepts a data-only location and rejects bad hierarchy and references',()=>{
  const game=session();
  game.run("ContentRegistry.register({id:'location:thuquan',type:'location',parentId:'region:thanhson',name:'Thư Quán'})");
  assert.equal(game.run("WorldEngine.node('location:thuquan').name"),'Thư Quán');
  assert.throws(()=>game.run("ContentRegistry.register({id:'location:thuquan',type:'location',parentId:'region:thanhson',name:'Trùng'})"),/duplicate/);
  assert.throws(()=>game.run("ContentRegistry.register({id:'location:sai',type:'location',parentId:'continent:dongchau',name:'Sai'})"),/parent/);
  game.run("ContentRegistry.register({id:'location:thieuref',type:'location',parentId:'region:thanhson',name:'Thiếu',refs:['location:khongco']})");
  assert.throws(()=>game.run('ContentRegistry.validateRefs()'),/missing reference/);
});

test('registered location metadata stays immutable without restricting future data fields',()=>{
  const game=session();
  game.run("ContentRegistry.register({id:'location:thuquan',type:'location',parentId:'region:thanhson',name:'Thư Quán',facilities:{alchemy:{slots:[1,2]}}})");
  assert.equal(game.run("Object.isFrozen(ContentRegistry.get('location:coctu').mapPosition)"),true);
  assert.equal(game.run("Object.isFrozen(ContentRegistry.get('location:coctu').actionIds)"),true);
  assert.equal(game.run("Object.isFrozen(ContentRegistry.get('location:thuquan').facilities.alchemy.slots)"),true);
  assert.equal(game.run("ContentRegistry.get('location:thuquan').facilities.alchemy.slots[0]"),1);
  assert.throws(()=>game.run("ContentRegistry.get('location:coctu').actionIds.push('action:changed')"),/not extensible/);
  assert.equal(game.run("WorldEngine.locations().length"),6);
});

test('an invalid in-memory current world node is not treated as a location',()=>{
  const game=session();
  game.run("S.world.currentLocationId='region:thanhson'");
  assert.equal(game.run('WorldEngine.current(S)'),null);
  assert.equal(game.run('S.m'),192);
  assert.equal(game.run('S.stone'),7);
});

test('entering a location changes only per-life world progress',()=>{
  const game=session();
  const before=game.val('({m:S.m,qi:S.qi,stone:S.stone,gen:S.gen,ee:JSON.stringify(S.ee)})');
  assert.equal(game.run("WorldEngine.enter(S,'location:coctu')"),true);
  assert.equal(game.run("WorldEngine.enter(S,'location:coctu')"),true);
  assert.equal(game.run('WorldEngine.current(S).id'),'location:coctu');
  assert.deepEqual(game.val('S.world.visitedLocationIds'),['location:coctu']);
  assert.deepEqual(game.val('({m:S.m,qi:S.qi,stone:S.stone,gen:S.gen,ee:JSON.stringify(S.ee)})'),before);
  assert.equal(game.run('save()'),true);
  assert.equal(game.run('load().world.currentLocationId'),'location:coctu');
});

test('save restore filters unknown locations and bounds progress without discarding legacy state',()=>{
  const game=session({world:{v:1,lifeGen:2,currentLocationId:'location:missing',
    discoveredLocationIds:['location:coctu','location:missing'],
    visitedLocationIds:['location:missing','location:coctu'],progress:{tooLarge:'x'.repeat(17000)}}});
  assert.deepEqual(game.val('S.world.discoveredLocationIds'),['location:coctu']);
  assert.deepEqual(game.val('S.world.visitedLocationIds'),['location:coctu']);
  assert.equal(game.run('S.world.currentLocationId'),null);
  assert.deepEqual(game.val('S.world.progress'),{});
  assert.equal(game.run('S.m'),192);
  assert.equal(game.run('S.stone'),7);
});
