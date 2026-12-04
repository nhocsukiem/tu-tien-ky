const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function fixture(id, values = {}, roll = 0) {
  const journal = [];
  const ctx = vm.createContext({need: () => 1000, Math: Object.assign(Object.create(Math), {random: () => roll}), say: msg => journal.push(msg)});
  for (const file of ['linh-duoc.js','dao-co.js','character.js','dan-dao.js','alchemy.js','event-engine.js', 'events-v2.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file), 'utf8'), ctx);
  }
  const engine = ctx.EventEngine;
  const s = {realm: 1, layer: 1, life: 100, m: 1, stone: 4, herb: 2, hqs: 4, heal: 1, pill: 0, qi: 100, ...values};
  engine.ensureState(s).pending = id;
  ctx.S=s;
  ctx.need=()=>1000;
  return {engine, s, journal};
}

const rogue = 'ee_explore_rogue_cultivator';
test('rescue requires a pill at display and execution without partial changes', () => {
  const {engine, s} = fixture(rogue, {heal: 0});
  const before = JSON.stringify(s);
  assert.equal(engine.getChoicesFor(engine.get(rogue), s).find(c => c.id === 'rescue').enabled, false);
  assert.equal(engine.choose(s, 'rescue').ok, false);
  assert.equal(JSON.stringify(s), before);
});

const paths = [
  ['rescue_chain', rogue, ['rescue', 'decline_friend']],
  ['rescue_chain', rogue, ['rescue', 'accept_friend', 'stay_secret']],
  ...['learn_legacy', 'sell_legacy'].map(end => ['rescue_chain', rogue, ['rescue', 'accept_friend', 'go_secret', end]]),
  ...[['leave_seed'], ['take_seed', 'sell_seed'], ['take_seed', 'plant_seed', 'pick_early'],
    ...[['sell_flower'], ['make_pill', 'use_pill_cult'], ['make_pill', 'save_pill_cult']].map(tail =>
      ['take_seed', 'plant_seed', 'wait_flower', ...tail])].map(choices => ['secret_seed', 'ee_seed_found', choices]),
  ['linh_tuyen', 'ee_linh_tuyen_1', ['seal_vein']],
  ...[['unblock_vein', ['absorb_surge', 'condense_stones'], 'engrave_unblock'],
    ['water_herbs', ['harvest_mutated', 'brew_tonic'], 'plant_garden']].flatMap(([start, middle, end]) =>
    middle.flatMap(choice => [end, 'meditate_close'].map(last => ['linh_tuyen', 'ee_linh_tuyen_1', [start, choice, last]]))),
];
for (const [chain, start, choices] of paths) {
  for (const roll of choices.includes('absorb_surge') ? [0, 0.99] : [0]) {
    test(choices.join(' → ') + ' (roll ' + roll + ')', () => {
      let {engine, s} = fixture(start, {}, roll);
      for (const choice of choices) {
        const next = engine.get(s.ee.pending || s.ee.queue[0]);
        const event = engine.trigger(s, next.activity);
        assert.ok(event, choice);
        assert.ok(engine.getChoicesFor(event, s).some(c => c.enabled && c.id === choice), choice);
        if (event.id === 'ee_linh_tuyen_3') {
          const invalid = choices[0] === 'water_herbs' ? 'engrave_unblock' : 'plant_garden';
          assert.equal(engine.choose(s, invalid).ok, false);
        }
        assert.equal(engine.choose(s, choice).ok, true);
        s = JSON.parse(JSON.stringify(s));
        const snapshot = JSON.stringify(s);
        assert.equal(engine.choose(s, choice).ok, false);
        assert.equal(JSON.stringify(s), snapshot);
        if (choice === 'rescue') assert.deepEqual([s.heal, s.stone], [0, 6]);
        if (choice === 'pick_early') assert.equal(s.herb, 3);
        if (choice === 'water_herbs') assert.deepEqual([s.herb, s.hqs], [1, 2]);
        if (choice === 'use_pill_cult') assert.equal(s.pill, 0);
        if (choice === 'save_pill_cult') assert.equal(s.pill, 1);
      }
      assert.equal(s.ee.chains[chain]?.ended, true);
      assert.equal(s.ee.queue.length, 0);
      if (choices.includes('pick_early')) assert.equal(engine.isEventEligible(engine.get('ee_seed_alch'), s), false);
    });
  }
}

for (const [before, after] of [[100, 90], [0, 0], [1, 0]]) {
  test('beast failure journals actual cultivation loss from ' + before, () => {
    const {engine, s, journal} = fixture('ee_explore_danger', {qi: before}, 0.99);
    assert.equal(engine.choose(s, 'fight').succeeded, false);
    assert.equal(s.qi, after);
    if(before===after)assert.doesNotMatch(journal.join(' '), /mất \d+ tu vi/i);
    else assert.match(journal.join(' '), new RegExp('mất ' + (before-after) + ' tu vi', 'i'));
  });
}

test('pay one stone then receive two in the dispute', () => {
  const {engine, s} = fixture('ee_explore_dispute', {stone: 1});
  assert.equal(engine.choose(s, 'help_one').ok, true);
  assert.equal(s.stone, 2);
});

for (const [id, roll, gain] of [['ask', 0, 0], ['leave', 0, 0], ['check_bag', 0, 1], ['check_bag', 0.99, 0]]) {
  test('wandering cultivator encounter without rescue: ' + id + ', roll ' + roll, () => {
    const {engine, s} = fixture(rogue, {heal: 0}, roll);
    assert.equal(engine.choose(s, id).ok, true);
    assert.deepEqual([s.stone, s.heal], [4 + gain, 0]);
    assert.equal(s.ee.chains.rescue_chain, undefined);
    assert.equal(s.ee.queue.length, 0);
  });
}

test('helping the commoner never queues the wandering cultivator', () => {
  const {engine, s} = fixture('ee_explore_karma');
  assert.equal(engine.choose(s, 'save').ok, true);
  assert.equal(s.ee.queue.length, 0);
});

test('rescuing again after the relationship starts cannot grant a second reward', () => {
  const {engine, s} = fixture(rogue, {heal: 2});
  assert.equal(engine.choose(s, 'rescue').ok, true);
  s.ee.pending = rogue;
  s.ee.turns += 20;
  s.m += 200;
  const before = JSON.stringify(s);
  assert.equal(engine.choose(s, 'rescue').ok, false);
  assert.equal(JSON.stringify(s), before);
});

test('unique item and insufficient outcome costs reject the entire choice', () => {
  const {engine, s} = fixture('ee_seed_found');
  s.ee.items.mysterySeed = 1;
  const before = JSON.stringify(s);
  assert.equal(engine.choose(s, 'take_seed').ok, false);
  assert.equal(JSON.stringify(s), before);

  const def = {id:'cost', title:'Cost', choices:[{id:'pay', label:'Pay', chance:0.5,
    success:{effects:{stone:1}}, failure:{effects:{eventItems:{violetFlower:-1}, months:1}}}]};
  engine.register(def);
  s.ee.pending = def.id;
  const snapshot = JSON.stringify(s);
  assert.equal(engine.getChoicesFor(engine.get(def.id), s)[0].enabled, false);
  assert.equal(engine.choose(s, 'pay').ok, false);
  assert.equal(JSON.stringify(s), snapshot);
  def.id = 'invalid';
  def.choices[0].failure.effects.eventItems = {typo:1};
  assert.throws(() => engine.register(def), /invalid/);
});

test('old seed and flower appointments restore their unique item only once', () => {
  for (const [step, branch, pending, item, sale] of [
    [1,'take','ee_seed_plant','mysterySeed','sell_seed'],
    [3,'waiting','ee_seed_alch','violetFlower','sell_flower']
  ]) {
    const {engine, s} = fixture(pending);
    delete s.ee.items;
    s.ee.choices['ee_explore_opportunity.keep'] = 2;
    s.ee.chains.secret_seed = {step, branch, visited:[], ended:false};
    for (let i=0; i<2; i++) {
      engine.restoreState(s);
      assert.equal(s.ee.items[item], 1);
      assert.equal(s.ee.pending, pending);
    }
    assert.ok(engine.choose(s, sale).ok);
    engine.restoreState(s);
    assert.equal(s.ee.items[item], undefined);
    assert.equal(s.ee.items.scrollFragment, 2);
  }
});

test('stacked fragments and outcome-specific guidance survive save restoration', () => {
  const {engine, s} = fixture('ee_explore_opportunity');
  for (let count=1; count<=2; count++) {
    assert.ok(engine.choose(s, 'keep').ok);
    assert.equal(engine.itemRows(s)[0].c, count);
    s.m += 40;
    s.ee.turns += 8;
    s.ee.pending = 'ee_explore_opportunity';
  }
  s.ee.pending = 'ee_cult_master_advice';
  assert.ok(engine.evalCondition({flags:{masterGuidance:false,metMerchant:false}}, s));
  assert.ok(engine.choose(s, 'gift').succeeded);
  const saved = JSON.parse(JSON.stringify(s));
  engine.restoreState(saved);
  assert.ok(engine.evalCondition({items:{scrollFragment:2},flags:{masterGuidance:true}}, saved));
  assert.ok(engine.evalCondition({flags:{markedVeins:0}}, saved));
  saved.ee.pending = 'ee_explore_spirit_vein';
  assert.ok(engine.choose(saved, 'mark_vein').ok);
  assert.ok(engine.evalCondition({flags:{markedVeins:{min:1}}}, saved));
});
