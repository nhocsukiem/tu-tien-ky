'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {loadGame} = require('./harness');
const key = 'tutien_save_v2';

function journey() {
  const g = loadGame({seed: 73});
  g.click('rAuto');
  g.el('nameIn').value = 'Phase 3';
  g.run('render()');
  g.click('rGo');
  g.flush();
  g.run('stopAuto(); S.evT=1e9; S.pT=1e9');
  return g;
}

function choose(g, event, choice, activity) {
  g.run(`S.ee.pending=${JSON.stringify(event)}; S.ee.pendingActivity=${JSON.stringify(activity)}`);
  return g.val(`EventEngine.choose(S,${JSON.stringify(choice)})`);
}

test('danh mục giữ 72 ID gốc và các sự kiện bổ sung', () => {
  const g = journey();
  const catalog = g.val('Object.fromEntries(EventEngine.list().map(e=>[e.id,e.choices.map(c=>c.id)]))');
  const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'phase0-event-ids.json')));
  assert.deepEqual(Object.fromEntries(Object.entries(catalog).filter(([id])=>Object.hasOwn(baseline,id))), baseline);
  assert.deepEqual(Object.keys(catalog).filter(id=>!Object.hasOwn(baseline,id)&&!id.startsWith('ee_seclusion_v27_')).sort(),
    ['ee_breakthrough_preparation','ee_dao_co_cave','ee_dao_co_spring','ee_seclusion_qi_deviation','ee_world_coctu_echo','ee_world_coctu_spring_anomaly',
      'ee_world_loi_rung_beast','ee_world_loi_rung_hidden_path','ee_world_loi_rung_wayfarer',
      'ee_world_quantinh_guardian','ee_world_quantinh_stars','ee_world_retreat_secret','ee_world_sonmon_fellow_cultivator',
      'ee_world_sonmon_ledger','ee_world_vanhai_mist','ee_world_vanhai_relic']);
  assert.deepEqual(catalog.ee_dao_co_cave,['strengthen','leave']);
  assert.deepEqual(catalog.ee_dao_co_spring,['purify','leave']);
  assert.deepEqual(catalog.ee_breakthrough_preparation,['steady','continue']);
  assert.deepEqual(catalog.ee_world_coctu_spring_anomaly,['channel','observe','leave']);
  assert.deepEqual(catalog.ee_world_sonmon_fellow_cultivator,['discuss','ask','leave']);
  assert.equal(Object.keys(catalog).filter(id=>id.startsWith('ee_seclusion_v27_')).length,24);
  assert.equal(Object.keys(catalog).length, 87+24+1);
  assert.equal(Object.values(catalog).flat().length, 201+56+3);
  assert.equal(Object.entries(catalog).filter(([id])=>!id.startsWith('ee_world_')).flatMap(([,choices])=>choices).length,168+56);
  assert.ok(g.run(`EventEngine.list().every(e=>(!e.img||Object.hasOwn(IMG,e.img))&&e.choices.every(c=>
    [c,c.success,c.failure].filter(Boolean).every(o=>[].concat(o.unlock||[],o.next||[]).every(id=>EventEngine.get(id)))))`));
});

test('danh mục túi dùng số lượng hiện có, gồm đan cũ và vật phẩm duy nhất', () => {
  const g = journey();
  g.run('S.realm=2; S.bdp={0:2}; S.herb=3; S.ee.items.mysterySeed=1');
  const rows = g.val('inventoryRows().map(({id,c,category,stackable,art,obsoleteRealm})=>({id,c,category,stackable,art,obsoleteRealm}))');
  assert.deepEqual(rows.find(row => row.id === 'herb'), {id:'herb',c:3,category:'herb',stackable:true,art:'itemHerb'});
  assert.deepEqual(rows.find(row => row.id === 'bdp:0'),
    {id:'bdp:0',c:2,category:'pill',stackable:true,art:'itemBreak',obsoleteRealm:0});
  assert.deepEqual(rows.find(row => row.id === 'mysterySeed'),
    {id:'mysterySeed',c:1,category:'seed',stackable:false,art:'mysterySeed'});
  assert.ok(!rows.some(row => row.id === 'bdp:2'));
  assert.equal(choose(g, 'ee_seed_found', 'take_seed', 'explore').ok, false);
  assert.equal(g.run('S.ee.items.mysterySeed'), 1);
});

test('chi phí và thưởng tách riêng, thiếu thạch giữ nguyên trạng thái', () => {
  const g = journey();
  g.run('S.realm=4; S.stone=0; S.ee.pending="ee_explore_dispute"; S.ee.pendingActivity="explore"');
  const before = g.val('S');
  assert.equal(g.run('EventEngine.choose(S,"help_one").ok'), false);
  assert.deepEqual(g.val('S'), before);
  g.run('S.stone=1');
  const choice = g.val('EventEngine.getChoicesFor(EventEngine.get(S.ee.pending),S)[0]');
  assert.match(choice.details.join(' '), /Tốn 1 linh thạch.*Nhận 2 linh thạch/);
  assert.equal(g.run('EventEngine.choose(S,"help_one").ok'), true);
  assert.equal(g.run('S.stone'), 4, 'net +1 and existing high-realm bonus +2');
  assert.equal(g.run('EventEngine.choose(S,"help_one").ok'), false);
  assert.equal(g.run('S.stone'), 4);
});

test('chi phí nhiều loại và hai kết quả được kiểm tra trước khi quay ngẫu nhiên', () => {
  const g = journey();
  g.run('S.ee.items.violetFlower=1');
  assert.equal(choose(g, 'ee_seed_alch', 'make_pill', 'alchemy').ok, false);
  assert.equal(g.run('S.ee.items.violetFlower'), 1);
  g.run("S.ee.chains.secret_seed={step:3,branch:'waiting',visited:[],ended:false}; S.herb=1; S.hqs=2");
  assert.equal(g.run('EventEngine.choose(S,"make_pill").ok'), true);
  assert.deepEqual(g.val('[S.herb,S.hqs,S.pill,S.ee.items.violetFlower||0]'), [0,0,1,0]);
  g.run('S.stone=2; Math.random=()=>.99');
  const result = choose(g, 'ee_dao_scroll', 'burn_stone', 'general');
  assert.equal(result.succeeded, false);
  assert.equal(g.run('S.stone'), 0);
});

test('save cũ giữ NPC và chuỗi, bỏ dữ liệu tùy chọn lỗi, luân hồi xóa theo kiếp', () => {
  const g = journey();
  const s = g.val('S');
  s.ee = {
    history:{ee_explore_rogue_cultivator:{lastChoice:'rescue'},ee_explore_merchant:{count:2},ee_seed_found:{count:'bad'}},
    choices:{'ee_explore_spirit_vein.mark_vein':2, 'ee_explore_opportunity.keep':'8'},
    items:{mysterySeed:3,violetFlower:-1},flags:{masterGuidance:true,unknown:true},
    statuses:{clear_flow:{source:'ee_closed_smooth',until:s.m+4},restless_mind:{source:'missing',until:s.m+2}}
  };
  const reloaded = loadGame({seed: 73, storage:{[key]:JSON.stringify(s)}});
  reloaded.click('continueGame');
  const ee = reloaded.val('S.ee');
  assert.deepEqual(ee.items,{mysterySeed:1});
  assert.deepEqual(ee.flags,{masterGuidance:true});
  assert.equal(ee.history.ee_explore_rogue_cultivator.count,1);
  assert.equal(ee.history.ee_seed_found,undefined);
  assert.equal(ee.choices['ee_explore_opportunity.keep'],undefined);
  assert.equal(ee.queue[0],'ee_rescue_friend');
  assert.ok(reloaded.run('EventEngine.evalCondition({flags:{metMerchant:true,rescuedCultivator:true,markedVeins:2}},S)'));
  assert.deepEqual(reloaded.val('EventEngine.statusRows(S).map(x=>[x.policy,x.remaining])'),[['refresh',4]]);
  reloaded.run('S.legacy=9; reborn()');
  assert.equal(reloaded.run('S.legacy'),9);
  assert.deepEqual(reloaded.val('EventEngine.ensureState(S).items'),{});
  assert.deepEqual(reloaded.val('S.ee.flags'),{});
  assert.deepEqual(reloaded.val('EventEngine.statusRows(S)'),[]);
});

test('hiệu ứng giữ mức cũ, làm mới không cộng dồn, áp dụng một phần kỳ bế quan', () => {
  const g = journey();
  assert.equal(choose(g,'ee_closed_smooth','seize','quan').ok,true);
  g.run("S.m+=3; S.ee.cooldowns={}; S.ee.pending='ee_closed_smooth'; S.ee.pendingActivity='quan'; EventEngine.choose(S,'seize')");
  assert.equal(g.run('EventEngine.statusRows(S).length'),1);
  assert.equal(g.run('EventEngine.effectiveMonths(S,"quan",12)'),12.6);
  assert.equal(g.run('EventEngine.effectiveMonths(S,"plant",12)'),12);
  g.run('bequan(12)');
  assert.equal(g.run('EventEngine.statusRows(S).length'),0);
  assert.equal(g.run('S.hurt||0'),0);
});

test('chuỗi đang chờ sau tải tiếp tục đúng bước và không thưởng lặp', () => {
  const g = journey();
  assert.equal(choose(g,'ee_explore_rogue_cultivator','rescue','explore').ok,false);
  g.run('S.heal=1');
  assert.equal(g.run('EventEngine.choose(S,"rescue").ok'),true);
  assert.deepEqual(g.val('[S.heal,S.stone]'),[0,2]);
  g.run(`S.ee.chains.rescue_chain.visited.push(null,'ee_explore_rogue_cultivator');
    S.ee.pending='ee_rescue_friend'; S.ee.pendingActivity='general'; save()`);
  const loaded=loadGame({seed:73,storage:Object.fromEntries(g.storage)});
  loaded.click('continueGame');
  assert.equal(loaded.run('S.ee.pending'),'ee_rescue_friend');
  assert.deepEqual(loaded.val('S.ee.chains.rescue_chain.visited'),['ee_explore_rogue_cultivator']);
  assert.deepEqual(loaded.val('[S.heal,S.stone]'),[0,2]);
  assert.equal(loaded.run('EventEngine.choose(S,"accept_friend").ok'),true);
  assert.equal(loaded.run('EventEngine.choose(S,"accept_friend").ok'),false);
  assert.equal(loaded.run('S.stone'),3);
  assert.deepEqual(loaded.val('S.ee.queue'),['ee_rescue_secret']);
});

test('bất lợi của sự kiện thật giữ nguồn, giảm tu luyện và hết hạn bằng thời gian game', () => {
  const g = journey();
  g.run('Math.random=()=>.99');
  const result = choose(g,'ee_cult_mind_unstable','continue','cultivation');
  assert.equal(result.succeeded,false);
  assert.deepEqual(g.val('EventEngine.statusRows(S).map(x=>[x.id,x.remaining,x.source])'),
    [['restless_mind',6,'ee_cult_mind_unstable']]);
  assert.equal(g.run('EventEngine.effectiveMonths(S,"cultivation",10)'),9.4);
  assert.equal(g.run('EventEngine.effectiveMonths(S,"quan",10)'),10);
  g.run('advance(6,true)');
  assert.deepEqual(g.val('EventEngine.statusRows(S)'),[]);
});

test('tóm tắt lựa chọn render được trên toàn danh mục với lượng tài nguyên khác nhau', () => {
  const g=journey();
  for(const amount of [0,10]){
    g.run(`S.stone=S.herb=S.pill=S.heal=${amount}; S.realm=4;`);
    const choices=g.val('EventEngine.list().flatMap(e=>EventEngine.getChoicesFor(e,S))');
    assert.equal(choices.length,201+56+3);
    assert.ok(choices.every(choice=>choice.details.every(line=>line.length&&!/undefined|NaN/.test(line))));
    for(const choice of choices.filter(choice=>choice.def.chance!==undefined)){
      assert.ok(choice.details.some(line=>line.startsWith('Thành công (')));
      assert.ok(choice.details.some(line=>line.startsWith('Thất bại (')));
    }
    assert.ok(choices.some(choice=>choice.details.some(line=>line.includes('Hóa giải Tâm thần bất định'))));
    assert.ok(choices.some(choice=>choice.details.some(line=>line.includes('Công pháp thông suốt (6 tháng)'))));
  }
  const studyDetails='EventEngine.getChoicesFor(EventEngine.get("ee_dao_scroll"),S).find(c=>c.id==="study_slow").details';
  g.run('S.qi=need()-2');
  assert.deepEqual(g.val(studyDetails),['Qua 6 tháng · Tăng tu vi']);
  const gain=choose(g,'ee_dao_scroll','study_slow','general');
  assert.equal(gain.summary,'+2 tu vi');
  assert.equal(g.run('S.qi'),g.run('need()'));

  const capped=journey();
  capped.run('S.realm=4; S.qi=need(); S.stone=2; S.mult=1; Math.random=()=>0');
  assert.deepEqual(capped.val(studyDetails),['Qua 6 tháng']);
  const options=capped.val('EventEngine.getChoicesFor(EventEngine.get("ee_dao_scroll"),S)');
  assert.match(options.find(option=>option.id==='burn_stone').details[0],/Tốn 2 linh thạch · Tăng tốc độ tu luyện$/);
  const mixed=choose(capped,'ee_dao_scroll','burn_stone','general');
  assert.equal(mixed.succeeded,true);
  assert.equal(mixed.summary,'-2 linh thạch · +0,05 hệ số tu luyện');
  assert.deepEqual(capped.val('[S.qi===need(),S.stone,S.mult]'),[true,0,1.05]);
  assert.ok(capped.run('S.log[0].t').endsWith(mixed.summary));
});

test('lựa chọn làm hết thọ nguyên đi qua tử vong và chỉ thưởng một lần', () => {
  const g=journey();
  g.run("S.life=17; S.m=202; S.ee.pending='ee_dao_scroll'; S.ee.pendingActivity='general'; render()");
  const button=g.el('evO').children[0];
  button.onclick();
  g.flush();
  assert.equal(g.run('S.dead'),true);
  assert.equal(g.run('S.legacy'),1);
  assert.equal(g.el('fxres').hidden,false);
  button.onclick();
  assert.equal(g.run('S.legacy'),1);
  assert.equal(g.run('S.ee.history.ee_dao_scroll.count'),1);
});
