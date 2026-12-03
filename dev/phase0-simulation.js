'use strict';
const assert = require('node:assert/strict');
const {loadGame} = require('./harness');
const key = 'tutien_save_v2';
const seeds = [101, 211, 307, 401, 20261130, 8675309];
const totals = {PASS: 0, FAIL: 0, BLOCKED: 0, 'NOT RUN': 0};

// Player policy: choose the first enabled option, make a pill and a formation when
// required, and choose long retreats while still below the lifespan.
const policy = `(() => {
  if(fxBusy){if(!$('fxres').hidden)fxClose();return 'effects'}
  if(EventEngine.hasPending(S)){
    const pending=EventEngine.get(S.ee.pending);
    const choice=EventEngine.getChoicesFor(pending,S).find(c=>c.enabled);
    if(!choice){render(); return 'stale_pending'}
    $('evO').children[EventEngine.getChoicesFor(pending,S).findIndex(c=>c.enabled)].click();
    return 'event:'+pending.id;
  }
  if(S.qi>=need()){
    if(needsInsight(S)){seekInsight(false);return 'insight'}
    if(!bdHave()){
      if(S.herb<bdHerbs()){plant();return 'plant'}
      alchemy('bd');return 'alchemy';
    }
    if(needPT()&&!S.boost){
      if(S.stone<ptCost()){thamhiem();return 'explore'}
      useStone();
    }
    breakthrough();
    if(S.dead)deathCard();
    return 'breakthrough';
  }
  if(S.m+retreatMonths()*2<S.life*12){
    bequan(retreatMonths()*2);return 'retreat';
  }
  cult(STEP());return 'cultivation';
})()`;

function simulate(seed) {
  let game = loadGame({seed});
  let expectedGeneration = 1;
  let largestSave = 0;
  let latestSave = 0;
  let cycles = 0;
  let draws = 0;
  let previousEvent;
  let repeated = 0;
  const lives = [];
  const events = {};
  const actions = {};
  const realms = new Set();

  function start() {
    game.click('rAuto');
    game.el('nameIn').value = 'Simulation';
    game.run('render()');
    game.click('rGo');
    game.flush();
    game.run('stopAuto()');
  }
  start();
  let talent = game.run('S.root');
  for (let index = 0; index < 18000 && lives.length < 2; index++) {
    const before = game.run('S.m');
    const action = game.run(policy);
    actions[action.split(':')[0]] = (actions[action.split(':')[0]] || 0) + 1;
    if (action.startsWith('event:')) {
      const event = action.slice(6);
      draws++;
      events[event] = (events[event] || 0) + 1;
      if (previousEvent === event) repeated++;
      previousEvent = event;
    }
    game.run('stopAuto(); render()');
    game.flush();
    if (game.run('fxBusy && $("fxres").hidden')) game.advance(4000);
    game.run('stopAuto()');
    realms.add(game.run('S.realm'));
    const detail = `seed=${seed}, step=${index}, action=${action}, month=${before}`;
    assert.equal(game.run(`sane(S)&&S.m>=${before}&&S.log.length<=120&&
      (!S.ee||S.ee.recent.length<=4&&new Set(S.ee.queue).size===S.ee.queue.length&&
      Object.keys(S.ee.history).length<=EventEngine.list().length&&
      Object.values(S.ee.chains).every(c=>c.visited.length<=20))`), true, detail);
    assert.equal(game.stats.nullLookups, 0, detail);
    assert.equal(game.logs.filter(([level]) => level === 'warn' || level === 'error').length, 0, detail);

    if (game.run('S.dead')) {
      const death = game.val('({gen:S.gen, realm:S.realm, age:age(), legacy:S.legacy, failures:S.totalFailures||0})');
      lives.push({...death, talent});
      if (game.run('S.realm===TOP')) game.run('if(fxBusy)fxClose()');
      if (game.run('fxBusy')) game.click('fxok');
      if (game.run('S.dead')) game.click('bBreak');
      assert.equal(game.run('S.gen'), ++expectedGeneration, detail);
      assert.equal(game.run('S.legacy'), death.legacy, detail);
      assert.equal(game.run('S.realm===0 && S.stone===0 && S.herb===0 && (!S.ee || !Object.keys(S.ee.chains).length)'), true, detail);
      start();
      talent = game.run('S.root');
      previousEvent = undefined;
      continue;
    }
    if (index % 31 === 0 && !game.run('fxBusy')) {
      game.run('save()');
      const raw = game.storage.get(key);
      latestSave = Buffer.byteLength(raw);
      largestSave = Math.max(largestSave, latestSave);
      // A new VM models another load. Derive a deterministic stream for each reload.
      game = loadGame({seed: seed + ++cycles, storage: {[key]: raw}});
      game.click('continueGame');
      game.run('stopAuto()');
      assert.equal(game.run('S.rolling'), false, detail);
      assert.equal(game.run('S.name'), 'Simulation', detail);
      const {ee: savedEngine, ...savedCore} = JSON.parse(raw);
      const {ee: loadedEngine, ...loadedCore} = game.val('S');
      // Loading a legacy-shaped live save adds these defaults and removes empty
      // herb tiers. Every other core field and the complete event state must survive.
      const expectedCore = structuredClone(savedCore);
      for (const [field, fallback] of Object.entries({
        ascensionReviewed: false, completedLives: [], demon: 0,
        explorationYears: 0, fails: 0
      })) {
        if (!Object.hasOwn(expectedCore, field)) expectedCore[field] = fallback;
      }
      if (expectedCore.herbGrades) {
        expectedCore.herbGrades = Object.fromEntries(
          Object.entries(expectedCore.herbGrades).filter(([, count]) => count > 0));
      }
      assert.deepEqual(loadedCore, expectedCore, detail);
      assert.deepEqual(loadedEngine, savedEngine, detail);
      // A normalized save must be stable across another full load cycle.
      game.run('save()');
      const normalized = JSON.parse(game.storage.get(key));
      const again = loadGame({seed: seed + cycles, storage: {[key]: JSON.stringify(normalized)}});
      again.click('continueGame');
      again.run('stopAuto()');
      assert.deepEqual(again.val('S'), normalized, detail + ', second reload');
    }
  }
  assert.equal(lives.length, 2, 'seed ' + seed + ': full lives ' + JSON.stringify(lives));
  assert.ok(largestSave < 100000, 'seed ' + seed + ': save grew to ' + largestSave);
  return {seed, lives, realms: [...realms], actions, draws, repeated, uniqueEvents: Object.keys(events).length,
    mostCommon: Object.entries(events).sort((a, b) => b[1] - a[1]).slice(0, 4), cycles, latestSave, largestSave};
}

const verified = [];
for (const seed of seeds) {
  try {
    const result = simulate(seed);
    verified.push(result);
    totals.PASS++;
    console.log('[PASS] Mô phỏng từ tạo nhân vật tới hai lần chuyển kiếp | ' + JSON.stringify(result));
  } catch (error) {
    totals.FAIL++;
    console.log('[FAIL] Mô phỏng seed=' + seed + ' | ' + error.stack);
  }
}
if (verified.length === seeds.length) {
  const realms = new Set(verified.flatMap(result => result.realms));
  const talents = new Set(verified.flatMap(result => result.lives.map(life => life.talent.split(' (')[0])));
  const enough = realms.size >= 3 && talents.size >= 2;
  totals[enough ? 'PASS' : 'FAIL']++;
  console.log(`[${enough ? 'PASS' : 'FAIL'}] Độ phủ tự nhiên | cảnh giới=${[...realms]} | linh căn=${[...talents]}`);
} else {
  totals.BLOCKED++;
  console.log('[BLOCKED] Độ phủ tự nhiên | yêu cầu hoàn thành tất cả seed');
}
console.log('PHASE0_COUNTS ' + JSON.stringify(totals));
process.exitCode = totals.FAIL ? 1 : 0;
