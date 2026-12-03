'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {loadGame} = require('./harness');

const group = process.argv[2];
const selectedCases = process.argv.slice(3);
const seed = 20261130;
const key = 'tutien_save_v2';
const counts = {PASS: 0, FAIL: 0, BLOCKED: 0, 'NOT RUN': 0};
function check(name, test, id) {
  if (selectedCases.length && !selectedCases.includes(id)) return;
  try {
    const evidence = test();
    counts.PASS++;
    console.log('[PASS] ' + name + (evidence ? ' | ' + JSON.stringify(evidence) : ''));
  } catch (error) {
    counts.FAIL++;
    console.log('[FAIL] ' + name + '\n' + error.stack);
  }
}

function journey(options = {}) {
  const game = loadGame({seed, ...options});
  game.click('rAuto');
  game.el('nameIn').value = 'Phase 0';
  game.run('render()');
  game.click('rGo');
  game.flush();
  game.run('stopAuto()');
  return game;
}

function prepared(setup = '', random = 0.5) {
  const game = journey();
  game.run(`S.evT=1e9; S.pT=1e9; Math.random=()=>${random}; ${setup}`);
  return game;
}

function expect(game, expression) {
  assert.equal(game.run(expression), true, expression + ' | seed=' + seed);
}

if (group === '02') {
  check('Tu luyện qua nút; tăng đúng tháng và tu vi; dừng khi đầy', () => {
    const g = prepared('globalThis.q0=gain(); globalThis.m0=S.m; render()');
    g.click('bCult');
    expect(g, 'S.qi===q0 && S.m===m0+1');
    g.run('S.qi=need(); render()');
    g.click('bCult');
    expect(g, 'S.m===m0+1');
  });
  check('Bế quan dừng ở tháng vừa đủ; thẻ kết quả chỉ thưởng một lần', () => {
    const g = prepared('S.qi=need()-gain()*1.5; globalThis.m0=S.m; render()');
    g.click('bYear');
    g.run('bequan(60); fxClose(); stopAuto()');
    expect(g, 'S.qi===need() && S.m===m0+2');
  });
  check('Thám hiểm có kết quả và tốn 3 tháng; khóa khi thẻ đang mở', () => {
    const g = prepared('globalThis.m0=S.m; globalThis.log0=S.log.length');
    g.click('bExp');
    g.click('bExp');
    expect(g, 'S.m===m0+3 && S.log.length>log0 && fxBusy');
  });
  check('Thúc linh thảo ở cảnh giới 2; phẩm chất và thời gian; chặn bấm lặp', () => {
    const g = prepared('S.realm=2; globalThis.m0=S.m; render()');
    g.click('bPlant');
    g.click('bPlant');
    g.advance(4000);
    expect(g, 'S.herb===1 && S.hqs===0 && S.herbGrades.low===1 && S.m===m0+1 && !$("fxres").hidden');
  });
  for (const fixture of [{random: 0.1, pill: 1}, {random: 0.99, pill: 0}]) {
    check('Luyện đan ' + (fixture.pill ? 'thành công' : 'thất bại'), () => {
      const g = prepared('S.herb=3; S.hqs=6; globalThis.m0=S.m; render()', fixture.random);
      g.click('bAlch');
      g.click('bAlch');
      expect(g, 'S.herb===3 && S.m===m0 && !$("cf").hidden');
      g.click('cfy');
      g.click('cfy');
      g.advance(4000);
      expect(g, `S.herb===0 && S.hqs===0 && S.pill===${fixture.pill} && S.alch===1 && S.m===m0+2`);
      g.run('fxClose(); stopAuto()');
      g.click('bAlch');
      expect(g, 'S.m===m0+2 && S.herb===0 && S.alch===1');
    }, fixture.pill ? 'alchemy-success' : 'alchemy-failure');
  }
}

if (group === '03') {
  check('Danh mục, ID sự kiện và ID lựa chọn ổn định; tham chiếu hợp lệ', () => {
    const g = loadGame({seed});
    const actual = g.val('Object.fromEntries(EventEngine.list().map(e=>[e.id,e.choices.map(c=>c.id)]))');
    const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'phase0-event-ids.json')));
    // Keep old IDs stable while allowing additive catalogue changes.
    for (const [id, choices] of Object.entries(baseline)) {
      assert.ok(actual[id] && choices.every(choice => actual[id].includes(choice)), id);
    }
    expect(g, `EventEngine.list().every(e=>EventEngine.get(e.id)===e && e.choices.every(c=>
      [c,c.success,c.failure].filter(Boolean).every(out=>[].concat(out.unlock||[],out.next||[]).every(id=>EventEngine.get(id)))))`);
    assert.ok(new Set(Object.keys(actual)).size === g.run('EventEngine.list().length'));
    assert.equal(loadGame({search: '?events=legacy'}).run('EventEngine.isEnabled()'), false);
    expect(g, 'EventEngine.isEnabled()');
    return g.val('EventEngine.list().reduce((n,e)=>(n[e.activity]=(n[e.activity]||0)+1,n),{})');
  });
  check('Schema từ chối ID trùng, hoạt động lạ, sai điều kiện, lựa chọn trùng', () => {
    const g = loadGame({seed});
    const valid = {id: 'qa_schema', title: 'QA', choices: [{id: 'ok', label: 'OK'}]};
    g.run(`EventEngine.register(${JSON.stringify(valid)})`);
    for (const invalid of [valid, {...valid, id: 'qa_activity', activity: 'unknown'},
      {...valid, id: 'qa_condition', conditions: {typo: true}},
      {...valid, id: 'qa_choice', choices: [...valid.choices, ...valid.choices]}]) {
      assert.throws(() => g.run(`EventEngine.register(${JSON.stringify(invalid)})`), /EventEngine.register/);
    }
  });
  check('Trọng số, nguồn theo hoạt động, general, ưu tiên, anti-repeat và pool rỗng', () => {
    const g = journey();
    g.reseed(seed);
    return g.val(`(()=>{
      EventEngine.clear();
      const add=(id,activity,weight,priority=0)=>EventEngine.register({
        id,title:id,activity,weight,priority,choices:[{id:"ok",label:"OK"}]});
      const must=(ok, detail)=>{if(!ok)throw new Error(detail)};
      add('qa_one','plant',1); add('qa_three','plant',3); add('qa_general','general',1);
      const counts={qa_one:0,qa_three:0,qa_general:0};
      for(let i=0;i<10000;i++)counts[EventEngine.selectNextEvent(S,'plant').id]++;
      must(Math.abs(counts.qa_three/10000-3/4.7)<0.025, JSON.stringify(counts));
      must(Math.abs(counts.qa_general/10000-.7/4.7)<0.025, JSON.stringify(counts));
      must(EventEngine.selectNextEvent(S,'explore').id==='qa_general','activity leakage');
      S.ee.recent=['qa_one','qa_three'];
      must(EventEngine.selectNextEvent(S,'plant').id==='qa_general','unseen must win');
      S.ee.recent.push('qa_general');
      must(EventEngine.selectNextEvent(S,'plant').id==='qa_one','least recent must win');
      add('qa_priority','plant',.01,5);
      must(EventEngine.selectNextEvent(S,'plant').id==='qa_priority','priority must win');
      EventEngine.clear();
      const before=S.ee.turns;
      must(EventEngine.trigger(S,'plant')===null && S.ee.turns===before+1,'empty draw');
      return counts;
    })()`);
  });
  check('Chi phí, thưởng, pending, chống giải quyết lặp, cooldown theo lượt và tháng', () => {
    const g = prepared(`
      EventEngine.clear(); S.stone=0;
      EventEngine.register({id:'qa_cost',title:'QA',activity:'plant',cooldown:{months:3,turns:2},
        conditions:{realm:{min:0,max:1}},choices:[
          {id:'pay',label:'Pay',effects:{stone:-3,pill:1}},
          {id:'free',label:'Free'}]});
      globalThis.event=EventEngine.trigger(S,'plant'); globalThis.turn=S.ee.turns;
    `);
    expect(g, 'EventEngine.trigger(S,"plant")===event && S.ee.turns===turn');
    expect(g, '!EventEngine.choose(S,"pay").ok && S.ee.pending==="qa_cost" && S.stone===0');
    g.run('S.stone=3');
    expect(g, 'EventEngine.choose(S,"pay").ok && S.pill===1 && S.stone===0');
    expect(g, '!EventEngine.choose(S,"pay").ok && S.pill===1');
    expect(g, '!EventEngine.isEventEligible(event,S,"plant")');
    g.run('S.ee.turns+=2');
    expect(g, '!EventEngine.isEventEligible(event,S,"plant")');
    g.run('S.m+=3');
    expect(g, 'EventEngine.isEventEligible(event,S,"plant")');
    g.run('S.realm=2');
    expect(g, '!EventEngine.isEventEligible(event,S,"plant")');
  });
}

if (group === '04') {
  check('Cảnh giới giữa/cuối; ngộ đạo, pháp trận và Thiên linh căn', () => {
    const g = prepared('S.realm=1; S.tl=true; S.qi=need(); S.bdp={1:1}; S.boost=1', .99999);
    expect(g, 'canBreak()');
    g.run('breakthrough()');
    expect(g, 'S.realm===2 && S.bdp[1]===0 && S.qi===0 && S.life===LIFE[0]+LIFE[2]-LIFE[1]');
    g.run('S.realm=8; S.life=LIFE[8]; S.m=2400; S.qi=need(); S.bdp={8:1}; S.boost=1');
    expect(g, '!canBreak()');
    g.run('S.insightRealm=8; Math.random=()=>0; breakthrough()');
    expect(g, 'S.dead && S.realm===TOP && S.ascensions===1 && S.legacy===43 && S.bdp[8]===0');
  });
  check('Hết thọ nguyên, nhận đạo duyên một lần, chuyển kiếp giữ đúng dữ liệu', () => {
    const g = prepared('S.realm=3; S.life=100; S.m=1199; S.stone=8; S.herb=2; S.totalFailures=5');
    g.run('advance(1,true); die()');
    expect(g, 'age()===100 && S.dead && S.legacy===10 && S.pts===10');
    g.flush();
    g.click('fxok');
    expect(g, 'S.name==="Phase 0" && S.gen===2 && S.legacy===10 && S.totalFailures===5 && S.stone===0 && S.herb===0 && S.rolling');
    const loaded = loadGame({seed, storage: Object.fromEntries(g.storage)});
    expect(loaded, 'S.gen===2 && S.legacy===10 && S.rolling');
  });
}

if (group === '05') {
  check('Tiêu thụ đá và đan không vượt số lượng; linh thảo giữ phẩm chất', () => {
    const g = prepared('S.stone=1; S.pill=1; S.heal=1; S.hurt=2; addHerb(2,3)');
    g.run('useStone(); useStone(); eatPill(); eatPill(); healPill(); healPill()');
    expect(g, 'S.stone===0 && S.boost===1 && S.pill===0 && S.qi===180 && S.heal===0 && S.hurt===0 && S.herb===2 && avgQ()===3');
  });
  check('Buff/debuff theo hoạt động: một bản mỗi ID, làm mới, lưu và hết hạn', () => {
    const g = prepared(`
      globalThis.applyStatus=(id,timedStatus)=>{
        EventEngine.register({id,title:id,choices:[{id:'effect',label:'OK',effects:{timedStatus}}]});
        S.ee.pending=id; EventEngine.choose(S,'effect');
      };
      applyStatus('qa_buff','clear_flow');
      applyStatus('qa_debuff','restless_mind');
    `);
    expect(g, 'EventEngine.effectiveMonths(S,"quan",10)===10.6 && EventEngine.effectiveMonths(S,"cultivation",10)===9.4');
    g.run('advance(3,true); S.ee.pending="qa_buff"; EventEngine.choose(S,"effect"); render()');
    expect(g, 'EventEngine.statusRows(S).length===2 && S.ee.statuses.clear_flow.until===S.m+6 && !$("eventStatuses").hidden');
    g.run('advance(3,true)');
    expect(g, 'EventEngine.statusRows(S).length===1 && EventEngine.effectiveMonths(S,"cultivation",10)===10');
    g.run('advance(3,true)');
    expect(g, 'EventEngine.statusRows(S).length===0');
    const save = prepared(`S.ee={flags:{masterGuidance:true},items:{scrollFragment:2},statuses:{
      clear_flow:{until:S.m+6,source:'ee_closed_smooth'}}}; save()`);
    const reload = loadGame({seed, storage: Object.fromEntries(save.storage)});
    reload.click('continueGame');
    expect(reload, 'S.ee.flags.masterGuidance && EventEngine.itemRows(S)[0].c===2 && EventEngine.statusRows(S)[0].remaining===6');
  });
}

if (group === '06') {
  for (const branch of ['make_pill', 'sell_flower']) {
    check('Chuỗi hạt giống xuyên lưu/tải: ' + branch, () => {
      const g = prepared(`S.herb=2; S.hqs=2;
        S.ee.pending='ee_seed_found'; S.ee.pendingActivity='explore';
      `);
      expect(g, 'EventEngine.choose(S,"take_seed").ok && S.ee.items.mysterySeed===1');
      expect(g, '!EventEngine.choose(S,"take_seed").ok && S.ee.items.mysterySeed===1');
      expect(g, 'S.ee.queue.includes("ee_seed_plant") && !EventEngine.isEventEligible(EventEngine.get("ee_seed_plant"),S,"explore")');
      g.run('save()');
      const reload = loadGame({seed, storage: Object.fromEntries(g.storage)});
      reload.click('continueGame');
      expect(reload, 'S.ee.queue.includes("ee_seed_plant") && EventEngine.trigger(S,"plant").id==="ee_seed_plant"');
      expect(reload, 'EventEngine.choose(S,"plant_seed").ok && !S.ee.items.mysterySeed');
      expect(reload, 'EventEngine.trigger(S,"plant").id==="ee_seed_mutate" && EventEngine.choose(S,"wait_flower").ok');
      expect(reload, `EventEngine.trigger(S,"alchemy").id==="ee_seed_alch" && EventEngine.choose(S,"${branch}").ok && !S.ee.items.violetFlower`);
      if (branch === 'make_pill') {
        expect(reload, 'S.pill===1 && S.herb===1 && EventEngine.trigger(S,"cultivation").id==="ee_seed_cult" && EventEngine.choose(S,"use_pill_cult").ok && S.pill===0');
      } else {
        expect(reload, 'S.stone===4 && !S.ee.queue.length && !EventEngine.choose(S,"sell_flower").ok');
      }
      expect(reload, 'S.ee.chains.secret_seed.ended && !EventEngine.isEventEligible(EventEngine.get("ee_seed_found"),S,"explore")');
    });
  }
  for (const branch of [
    {opening: 'unblock_vein', activity: 'cultivation', step: '2a', action: 'absorb_surge', ending: 'engrave_unblock'},
    {opening: 'water_herbs', activity: 'plant', step: '2b', action: 'harvest_mutated', ending: 'plant_garden'}
  ]) {
    check('Chuỗi Linh Tuyền chỉ mở đúng nhánh: ' + branch.opening, () => {
      const g = prepared(`S.realm=1; S.stone=2; S.herb=1; S.hqs=1;
          S.ee.pending='ee_linh_tuyen_1'; S.ee.pendingActivity='explore'`, 0.99);
      expect(g, `EventEngine.choose(S,'${branch.opening}').ok &&
        S.ee.queue.join()==='ee_linh_tuyen_${branch.step}' &&
        EventEngine.trigger(S,'${branch.activity}').id==='ee_linh_tuyen_${branch.step}'`);
      expect(g, `EventEngine.choose(S,'${branch.action}').ok && S.ee.chains.linh_tuyen.step===2 &&
        EventEngine.trigger(S,'general').id==='ee_linh_tuyen_3'`);
      expect(g, `EventEngine.getChoicesFor(EventEngine.get(S.ee.pending),S).filter(c=>c.enabled)
        .map(c=>c.id).join()==='${branch.ending},meditate_close'`);
      expect(g, `EventEngine.choose(S,'${branch.ending}').ok && S.ee.chains.linh_tuyen.ended`);
    });
  }
  check('Bản lưu cũ của chuỗi Cứu tán tu khôi phục bước chờ và không phát lại thưởng', () => {
    const previous = prepared(`S.stone=2; S.heal=0; S.ee={choices:{
        'ee_explore_rogue_cultivator.rescue':1
      }}; save()`);
    const g = loadGame({seed, storage: Object.fromEntries(previous.storage)});
    g.click('continueGame');
    expect(g, 'S.stone===2 && S.heal===0 && S.ee.queue.join()==="ee_rescue_friend" && S.ee.chains.rescue_chain.step===1');
    expect(g, 'EventEngine.trigger(S,"general").id==="ee_rescue_friend" && EventEngine.choose(S,"accept_friend").ok');
    expect(g, 'S.stone===3 && EventEngine.trigger(S,"explore").id==="ee_rescue_secret" && EventEngine.choose(S,"go_secret").ok');
    expect(g, 'S.stone===5 && EventEngine.trigger(S,"explore").id==="ee_rescue_legacy" && EventEngine.choose(S,"sell_legacy").ok');
    expect(g, 'S.stone===10 && S.ee.chains.rescue_chain.ended && !EventEngine.choose(S,"sell_legacy").ok');
  });
}

if (group === '07') {
  check('Ô lưu trống, lỗi JSON và cấu trúc sai không hiện Tiếp tục', () => {
    for (const raw of [undefined, '', '{}', '{bad json', 'null', '[]']) {
      const g = loadGame({seed, storage: raw === undefined ? {} : {[key]: raw}});
      assert.equal(g.el('continueGame').hidden, true, JSON.stringify(raw));
      assert.equal(g.el('emptySlot').hidden, false, JSON.stringify(raw));
      assert.equal(g.storage.get(key), raw, JSON.stringify(raw));
    }
  }, 'empty-save');
  check('Bản lưu thiếu tên nhân vật không được quảng bá là có thể Tiếp tục', () => {
    const g = journey();
    const data = JSON.parse(g.storage.get(key));
    for (const name of [undefined, '', '   ']) {
      const raw = JSON.stringify({...data, name});
      const loaded = loadGame({seed, storage: {[key]: raw}});
      assert.equal(loaded.el('continueGame').hidden, true, 'name=' + JSON.stringify(name));
      assert.equal(loaded.el('emptySlot').hidden, false);
      assert.equal(loaded.run('S.rolling'), true);
      assert.equal(loaded.storage.get(key), raw);
    }
    const loaded = loadGame({seed, storage: {[key]: JSON.stringify(data)}});
    assert.equal(loaded.el('continueGame').hidden, false);
    loaded.storage.set(key, JSON.stringify({...data, name: ''}));
    loaded.click('continueGame');
    assert.equal(loaded.el('continueGame').hidden, true);
    assert.equal(loaded.run('S.rolling'), true);
  }, 'save-name');
  check('Xem trước kiếp mới, hủy thay thế, về menu, tiếp tục và thay thế có xác nhận', () => {
    const base = prepared('S.stone=17; save()');
    const g = loadGame({seed, storage: Object.fromEntries(base.storage)});
    const original = g.storage.get(key);
    g.click('rAuto');
    g.el('nameIn').value = 'Người mới';
    g.run('render()');
    g.fire('pagehide');
    g.click('rGo');
    assert.equal(g.el('cf').hidden, false);
    g.click('cfn');
    assert.equal(g.storage.get(key), original);
    g.click('continueGame');
    expect(g, 'S.stone===17 && S.name==="Phase 0"');
    g.click('backToMenu');
    assert.equal(g.el('continueGame').hidden, false);
    g.click('rAuto');
    g.el('nameIn').value = 'Người mới';
    g.run('render()');
    g.click('rGo');
    g.click('cfy');
    expect(g, 'S.name==="Người mới" && !S.rolling && S.stone===0');
  }, 'replace-save');
}

console.log('PHASE0_COUNTS ' + JSON.stringify(counts));
process.exitCode = counts.FAIL ? 1 : 0;
