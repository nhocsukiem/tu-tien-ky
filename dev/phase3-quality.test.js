'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {loadGame} = require('./harness');
const key = 'tutien_save_v2';

function journey(options){
  const g=loadGame({seed:58,...options});
  g.click('rAuto');
  g.el('nameIn').value='Phẩm cấp QA';
  g.run('render()');
  g.click('rGo');
  g.flush();
  g.run('stopAuto(); S.evT=1e9; S.pT=1e9');
  return g;
}

test('bốn mốc đan luyện giữ nguyên lượng thưởng và ghi phẩm cấp',()=>{
  for(const [draw,grade,quantity] of [[.5,'low',1],[.2,'medium',1],[.05,'high',2],[.01,'supreme',3]]){
    const g=journey();
    g.run(`S.herb=3; S.hqs=3; let pulls=0; Math.random=()=>++pulls===1?0:${draw}; alchemy('qi')`);
    assert.equal(g.run('S.pill'),quantity);
    assert.equal(g.run('S.herb'),0);
    assert.deepEqual(g.val('S.pillGrades'),{pill:{[grade]:quantity}});
  }
});

test('đan cũ và phần thưởng chưa phân phẩm được tách khỏi phẩm cấp có thật, giữ qua lưu/tải',()=>{
  const g=journey();
  g.run('S.pill=1; save()');
  const old=loadGame({seed:58,storage:Object.fromEntries(g.storage)});
  old.click('continueGame');
  assert.deepEqual(old.val('pillQualityRows(S,"pill")'),[{id:'ungraded',name:'Chưa phân phẩm',quantity:1}]);
  old.run("S.stone=1; S.ee.pending='ee_explore_merchant'; S.ee.pendingActivity='explore'");
  assert.equal(old.run('EventEngine.choose(S,"buy_pill").ok'),false);
  assert.deepEqual(old.val('[S.stone,S.pill]'),[1,1]);
  old.run('S.stone=2');
  assert.equal(old.run('EventEngine.choose(S,"buy_pill").ok'),true);
  assert.equal(old.run('Object.hasOwn(S,"pillGrades")'),false);
  old.run("stopAuto(); S.evT=1e9; S.pT=1e9; S.herb=3; S.hqs=3; Math.random=()=>0; alchemy('qi'); save()");
  const loaded=loadGame({seed:58,storage:Object.fromEntries(old.storage)});
  loaded.click('continueGame');
  assert.deepEqual(loaded.val('S.pillGrades'),{pill:{supreme:3}});
  assert.equal(loaded.run('S.pill'),5);
  assert.deepEqual(loaded.val('inventoryRows().find(r=>r.id==="pill").quality'),[
    {id:'supreme',name:'Cực phẩm',quantity:3},
    {id:'ungraded',name:'Chưa phân phẩm',quantity:2}
  ]);
  loaded.run('eatPill(); S.qi=0; eatPill(); S.qi=0; eatPill()');
  assert.deepEqual(loaded.val('S.pillGrades'),{pill:{supreme:2}});
  assert.equal(loaded.run('S.pill'),2);
});

test('dữ liệu phẩm cấp sai được dọn mà không đổi số đan hay ngăn Tiếp tục',()=>{
  const g=journey();
  const s=g.val('S');
  s.pill=3;
  s.heal=2;
  s.bdp={0:1};
  s.pillGrades={pill:{low:4,high:2,supreme:1,unknown:10},heal:{medium:-2,low:'2'},'bdp:0':{medium:5},'bdp:99':{low:1}};
  const loaded=loadGame({seed:58,storage:{[key]:JSON.stringify(s)}});
  loaded.click('continueGame');
  assert.equal(loaded.run('S.rolling'),false);
  assert.deepEqual(loaded.val('[S.pill,S.heal,S.bdp[0]]'),[3,2,1]);
  assert.deepEqual(loaded.val('S.pillGrades'),{pill:{high:2,supreme:1},'bdp:0':{medium:1}});
});

test('chi phí sự kiện và đột phá đồng bộ phẩm cấp, luân hồi xóa dữ liệu theo kiếp',()=>{
  const g=journey();
  g.run(`S.heal=1; S.pillGrades={heal:{medium:1}}; S.ee.pending='ee_explore_rogue_cultivator'; S.ee.pendingActivity='explore'`);
  assert.equal(g.run('EventEngine.choose(S,"rescue").ok'),true);
  assert.equal(g.run('S.heal'),0);
  assert.equal(g.run('Object.hasOwn(S,"pillGrades")'),false);
  g.run("S.bdp={0:1}; S.pillGrades={'bdp:0':{high:1}}; S.qi=need(); Math.random=()=>0; breakthrough()");
  assert.deepEqual(g.val('[S.realm,S.bdp[0]]'),[1,0]);
  assert.equal(g.run('Object.hasOwn(S,"pillGrades")'),false);
  g.run('S.pill=1; S.pillGrades={pill:{high:1}}; S.legacy=8; die(); reborn()');
  assert.equal(g.run('S.pill'),0);
  assert.equal(g.run('Object.hasOwn(S,"pillGrades")'),false);
  assert.ok(g.run('S.legacy>8'));
});

test('chữa thương, trấn tâm ma và bán đan legacy không làm lệch phẩm cấp',()=>{
  const g=journey({search:'?events=legacy'});
  assert.match(g.run('EventEngine.itemDefinition("heal").d'),/hóa giải một tầng tâm ma/);
  g.run('S.heal=2; S.hurt=2; S.fails=1; S.demon=1; S.restM=37; S.pillGrades={heal:{low:1,supreme:1}}; healPill()');
  assert.deepEqual(g.val('[S.heal,S.hurt,S.fails,S.demon,S.restM,S.pillGrades.heal]'),[1,0,1,1,37,{supreme:1}]);
  assert.equal(g.run('inventoryRows().find(r=>r.id==="heal").use.ok'),true);
  g.run('healPill()');
  assert.deepEqual(g.val('[S.heal,S.fails,S.demon,S.restM,Object.hasOwn(S,"pillGrades")]'),[0,1,0,0,false]);
  g.run('S.heal=1; healPill()');
  assert.equal(g.run('inventoryRows().find(r=>r.id==="heal").use.ok'),false);
  assert.deepEqual(g.val('[S.heal,S.fails]'),[1,1]);
  g.run(`S.pill=1; S.pillGrades={pill:{high:1}};
    S.ev=EV.findIndex(e=>e.o.some(o=>o.l.startsWith('Bán 1 Tụ Linh Đan')));
    pick(EV[S.ev].o.findIndex(o=>o.l.startsWith('Bán 1 Tụ Linh Đan')))`);
  assert.deepEqual(g.val('[S.pill,S.stone,Object.hasOwn(S,"pillGrades")]'),[0,2,false]);
});

test('phần thưởng Đan văn ghi đúng phẩm cấp hiện trong lời sự kiện',()=>{
  const g=journey();
  g.run("S.herb=3; S.ee.pending='ee_alch_dan_pattern'; S.ee.pendingActivity='alchemy'");
  assert.match(g.val('EventEngine.getChoicesFor(EventEngine.get(S.ee.pending),S)[0].details.join(" ")'),/Cực phẩm/);
  assert.equal(g.run('EventEngine.choose(S,"keep_pattern").ok'),true);
  assert.deepEqual(g.val('[S.pill,S.herb,S.pillGrades]'),[1,3,{pill:{supreme:1}}]);
  assert.equal(g.run('EventEngine.choose(S,"keep_pattern").ok'),false);
  assert.equal(g.run('S.pill'),1);
  assert.throws(()=>g.run("EventEngine.register({id:'bad_grade', title:'QA', choices:[{id:'a',label:'QA',effects:{pill:-1,pillGrade:'supreme'}}]})"),/invalid/);
});
