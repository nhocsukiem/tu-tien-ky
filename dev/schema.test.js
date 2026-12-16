'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const script = file => fs.readFileSync(path.join(root, 'js', file), 'utf8');
const context = vm.createContext({});
vm.runInContext(script('event-engine.js'), context);
const engine = context.EventEngine;

for (const [label, patch] of Object.entries({
  'nested unsupported effect': {choices:[{id:'c',label:'C',chance:0.5,failure:{effects:{fails:1}}}]},
  'malformed numeric effect': {choices:[{id:'c',label:'C',effects:{qiLoss:'0.1'}}]},
  'unknown condition': {conditions:{and:[{typo:1}]}},
  'unknown item': {conditions:{items:{ghost:1}}},
  'negative cooldown': {cooldown:{turns:-1}},
  'unrecognized termination flag': {chain:{id:'chain',step:1,end:true}},
  'invalid activity': {category:'unknown'},
  'impossible chance': {choices:[{id:'c',label:'C',chance:2,success:{effects:{stone:1}}}]}
})) {
  test(label, () => {
    const event = {id:label,title:'T',choices:[{id:'c',label:'C'}],...patch};
    assert.throws(() => engine.register(event), /EventEngine\.register/);
    assert.equal(engine.get(label), null);
  });
}

test('registered content, forward references, and image assets', () => {
  const sandbox = vm.createContext({});
  vm.runInContext(script('assets.js'), sandbox);
  vm.runInContext(script('linh-duoc.js'), sandbox);
  vm.runInContext(script('dao-co.js'), sandbox);
  vm.runInContext(script('character.js'), sandbox);
  vm.runInContext(script('dan-dao.js'), sandbox);
  vm.runInContext(script('alchemy.js'), sandbox);
  const images = vm.runInContext('IMG', sandbox);
  for (const image of Object.values(images)) assert.ok(fs.statSync(path.join(root, image)).size > 0, image);
  vm.runInContext(script('event-engine.js'), sandbox);
  vm.runInContext(script('events-v2.js'), sandbox);
  const events = sandbox.EventEngine.list();
  const eventIds = new Set(events.map(e => e.id));
  const choiceIds = new Set(events.flatMap(e => e.choices.map(c => e.id + '.' + c.id)));
  const incoming = new Set();
  const chainIds = new Set(events.filter(e => e.chain).map(e => e.chain.id));
  function visit(obj) {
    if (!obj || typeof obj !== 'object') return;
    for (const [key, value] of Object.entries(obj)) {
      if (key === 'img' && value) assert.ok(images[value], value);
      if (key === 'chain' && value) assert.ok(chainIds.has(value.id), value.id);
      if (['minCount','maxCount'].includes(key)) {
        for (const id of Object.keys(value)) assert.ok(eventIds.has(id), id);
      }
      if (['unlock','next','seen','notSeen','picked','notPicked'].includes(key)) {
        const valid = ['picked','notPicked'].includes(key) ? choiceIds : eventIds;
        for (const id of [].concat(value)) assert.ok(valid.has(id), id);
      }
      visit(value);
    }
  }
  visit(events);
  function minimumItem(cond, item) {
    if (!cond) return 0;
    if (Array.isArray(cond)) return Math.max(0, ...cond.map(c => minimumItem(c,item)));
    const rule = cond.items && cond.items[item];
    const own = typeof rule === 'number' ? rule : rule?.eq ?? rule?.min ?? 0;
    const any = cond.or ? Math.min(...cond.or.map(c => minimumItem(c,item))) : 0;
    return Math.max(own, any, minimumItem(cond.and, item));
  }
  for (const e of events) {
    assert.ok(e.description.trim(), e.id);
    for (const choice of e.choices) {
      const outcomes = choice.chance === undefined ? [choice] : [choice.success || choice, choice.failure || choice];
      for (const outcome of outcomes) {
        const location = e.id + '.' + choice.id;
        const effects = outcome.effects || choice.effects;
        assert.ok(effects?.log?.trim(), location);
        for (const item of ['stone','herb','pill','heal']) {
          if (effects[item] < 0) {
            assert.ok(minimumItem([e.conditions, choice.conditions],item) >= -effects[item],
              location + ' lacks ' + item + ' requirement');
          }
        }
        const targets = [].concat(outcome.unlock || [], outcome.next || []);
        const chain = outcome.chain || e.chain;
        if (chain && !targets.length) assert.ok(e.chain?.isEnd || outcome.chain?.end, location + ' has no chain exit');
        for (const id of targets) {
          const target = sandbox.EventEngine.get(id);
          if (target.chain) {
            assert.equal(chain?.id, target.chain.id, location + ' does not initialize target chain');
            assert.ok(!outcome.chain?.end && !e.chain?.isEnd, location + ' ends before ' + id);
            assert.equal(chain.step + 1, target.chain.step, location + ' advances to an inconsistent step');
            incoming.add(id);
          }
        }
      }
    }
  }
  for (const e of events) {
    if (e.chain && !e.chain.isStart) assert.ok(incoming.has(e.id), e.id + ' has no predecessor');
  }
  assert.equal(events.length, 76+24);
  assert.equal(events.reduce((n,e) => n+e.choices.length, 0), 168+56);
});
