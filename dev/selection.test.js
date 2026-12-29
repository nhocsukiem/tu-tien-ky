const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function fixture(search = '') {
  const context = vm.createContext({ location: { search } });
  for (const file of ['linh-duoc','dao-co','character','progressive-cultivation','dan-dao','alchemy','event-engine','events-v2','dao-nghiep']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file + '.js'), 'utf8'), context);
  }
  vm.runInContext('const rnd=n=>Math.floor(Math.random()*n); var S=newLife(0,1);', context);
  return { engine: context.EventEngine, state: context.S, context };
}

function event(id, fields = {}) {
  return { id, title: id, choices: [{ id: 'accept', label: 'Chấp nhận' }], ...fields };
}

test('Legacy switch and real catalogue share stable identifiers', () => {
  const current = fixture();
  const legacy = fixture('?events=legacy');
  assert.equal(current.engine.isEnabled(), true);
  assert.equal(legacy.engine.isEnabled(), false);
  assert.equal(legacy.engine.trigger(legacy.state), null);
  assert.deepEqual(Array.from(current.engine.list(), e => e.id), Array.from(legacy.engine.list(), e => e.id));
  assert.equal(current.engine.list().length, 76+24);
  assert.equal(current.engine.list().reduce((n, e) => n + e.choices.length, 0), 168+56);
});

test('Timed effects refresh once, survive reload and affect only overlapping activity months', () => {
  const { engine, state, context } = fixture();
  const ee = engine.ensureState(state);
  ee.pending = 'ee_closed_smooth';
  assert.equal(engine.choose(state, 'seize').ok, true);
  assert.equal(engine.choose(state, 'seize').ok, false);
  assert.equal(engine.statusRows(state)[0].remaining, 6);
  assert.equal(engine.effectiveMonths(state, 'quan', 12), 12.6);
  assert.equal(engine.effectiveMonths(state, 'cultivation', 12), 12);
  state.m += 3;
  const loaded = JSON.parse(JSON.stringify(state));
  engine.restoreState(loaded);
  assert.equal(engine.statusRows(loaded)[0].remaining, 3);
  engine.register(event('refresh', { choices:[{id:'accept',label:'Nhận',effects:{timedStatus:'clear_flow'}}] }));
  ee.pending = 'refresh';
  assert.equal(engine.choose(state, 'accept').ok, true);
  assert.equal(engine.statusRows(state).length, 1);
  assert.equal(engine.statusRows(state)[0].remaining, 6);
  ee.pending = 'ee_cult_mind_unstable';
  vm.runInContext('Math.random=()=>.99', context);
  assert.equal(engine.choose(state, 'continue').succeeded, false);
  assert.equal(engine.effectiveMonths(state, 'cultivation', 9), 8.4);
  assert.equal(engine.effectiveMonths(state, 'quan', 9), 9.3);
  const required = {timedStatuses:{restless_mind:true}};
  assert.equal(engine.evalCondition(required,state),true);
  assert.equal(engine.evalCondition({timedStatuses:{restless_mind:false}},state),false);
  engine.register(event('calm',{choices:[{id:'accept',label:'Tĩnh tâm',effects:{removeTimedStatus:'restless_mind'}}]}));
  ee.pending = 'calm';
  assert.equal(engine.choose(state,'accept').ok,true);
  assert.equal(engine.choose(state,'accept').ok,false);
  assert.equal(engine.evalCondition(required,state),false);
  ee.pending = 'calm';
  assert.equal(engine.choose(state,'accept').ok,true);
  assert.equal(engine.statusRows(state).length,1);
  assert.throws(()=>engine.register(event('unknown-condition',{conditions:{timedStatuses:{unknown:true}}})));
  assert.throws(()=>engine.register(event('invalid-toggle',{conditions:{timedStatuses:{clear_flow:1}}})));
  assert.throws(()=>engine.register(event('unknown-removal',{choices:[{id:'x',label:'X',effects:{removeTimedStatus:'unknown'}}]})));
  state.m += 100;
  assert.equal(engine.effectiveMonths(state, 'quan', 9), 9);
  assert.equal(engine.statusRows(state).length, 0);
  assert.throws(() => engine.register(event('bad', {choices:[{id:'accept',label:'Nhận',effects:{timedStatus:'missing'}}]})));
  ee.statuses = {unknown:{},clear_flow:{until:state.m+200,source:'refresh'},restless_mind:null};
  engine.restoreState(state);
  assert.equal(engine.statusRows(state).length, 0);
});

test('Selector handles empty pool, highest priority and weighted boundaries', () => {
  const { engine, state, context } = fixture();
  engine.clear();
  assert.equal(engine.trigger(state), null);
  engine.register(event('lower', { weight: 100 }));
  engine.register(event('rare', { weight: 1, priority: 1 }));
  engine.register(event('common', { weight: 3, priority: 1 }));
  for (const [draw, expected] of [[0, 'rare'], [.24, 'rare'], [.26, 'common'], [.99, 'common']]) {
    vm.runInContext('Math.random=()=>'+draw, context);
    assert.equal(engine.selectNextEvent(state).id, expected);
  }
});

test('Both cooldown clocks must elapse; pending event draws only once', () => {
  const { engine, state } = fixture();
  engine.clear();
  const limited = engine.register(event('limited', { cooldown: { months: 12, turns: 2 } }));
  engine.trigger(state);
  engine.trigger(state);
  assert.equal(state.ee.turns, 1);
  assert.ok(engine.choose(state, 'accept').ok);
  assert.equal(state.ee.history.limited.count, 1);
  assert.equal(state.ee.choices['limited.accept'], 1);
  assert.equal(engine.trigger(state), null);
  state.m += 12;
  assert.equal(engine.isEventEligible(limited, state), false);
  state.ee.turns += 2;
  assert.equal(engine.isEventEligible(limited, state), true);
  state.m--;
  assert.equal(engine.isEventEligible(limited, state), false);
});

test('History guards a once-per-life event; empty replacement pool is safe', () => {
  const { engine, state } = fixture();
  engine.clear();
  engine.register(event('once', { conditions: { history: { notSeen: ['once'] } } }));
  assert.equal(engine.trigger(state).id, 'once');
  assert.ok(engine.choose(state, 'accept').ok);
  assert.equal(engine.trigger(state), null);
});

test('Rank, realm alias, age, aptitude, injury and remaining lifespan use actual character fields', () => {
  const { engine, state } = fixture();
  Object.assign(state, { realm: 0, qi: 600, root: 'Ngụy linh căn', m: 30*12, life: 120, hurt: 1 });
  function eligible(conditions) { return engine.evalCondition(conditions, state, engine.ensureState(state)); }
  assert.equal(engine.getCultivationRank(state).layer, 7);
  assert.ok(eligible({ cultivation: { layer: 7 }, aptitude: 'poor', age: 30, remainingLife: 90, status: { hurtEq: 1 } }));
  assert.equal(eligible({ agePace: { status: 'behind' } }), false);
  assert.equal(eligible({ cultivation: { realm: 'Kim Đan' } }), false);
  state.realm = 2;
  state.qi = 0;
  assert.ok(eligible({ cultivation: { realm: 'Kim Đan', stage: 'sơ kỳ' }, agePace: { beyondLimit: true } }));
  assert.equal(eligible({ status: { hurtMin: 2 } }), false);
});

test('A stale pending event cannot bypass its inventory or chain prerequisites', () => {
  const { engine, state } = fixture();
  const ev = engine.get('ee_spirit_flame');
  Object.assign(state, { realm: 1, herb: 0 });
  const ee = engine.ensureState(state);
  for (const [entry, choice] of [[ev, 'gather_ember'], [engine.get('ee_linh_tuyen_2a'), 'condense_stones']]) {
    ee.pending = entry.id;
    const before = JSON.stringify(state);
    assert.equal(engine.getChoicesFor(entry, state).some(c => c.enabled), false);
    assert.equal(engine.choose(state, choice).ok, false);
    assert.equal(JSON.stringify(state), before);
  }
});
