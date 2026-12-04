const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const g = vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/linh-duoc.js'),'utf8')+';LinhDuoc');
function life() { return { realm: 0, m: 0, herb: 3, hqs: 4 }; }
test('Migration preserves legacy stocks, tolerates missing schema and is idempotent', () => {
  const s=life(); s.garden={}; g.restore(s); const before=JSON.stringify(s); g.restore(s);
  assert.equal(JSON.stringify(s),before); assert.equal(s.herb,3);assert.equal(s.hqs,4);
});
test('Only identical lots merge and consumption respects aggregate points', () => {
  const s=life(); g.stock(s,'bang-tam',100,2,false,2); g.stock(s,'bang-tam',100,2);
  g.stock(s,'bang-tam',100,2,true); assert.equal(s.garden.lots.length,2);
  assert.equal(g.consume(s,8),false); assert.equal(g.consume(s,5),true);
  assert.equal(s.herb,2); assert.equal(s.hqs,4); assert.equal(s.garden.lots[0].n,1);
  g.restore(s); assert.equal(g.consume(s,2),true); assert.equal(s.hqs,0);
});
test('Growth uses game months, gates locked slots, caps liquid and harvests once', () => {
  const s=life();g.restore(s);assert.equal(g.sow(s,2,'thanh-nguyen'),false);
  assert.equal(g.sow(s,0,'thanh-nguyen'),true);assert.equal(g.harvest(s,0),null);
  assert.equal(g.nurture(s,0),true);assert.equal(g.nurture(s,0),false);
  s.m+=200;g.sync(s);assert.equal(s.garden.liquid,24);assert.equal(g.stage(s,0).ratio,3);
  assert.ok(g.harvest(s,0));assert.equal(g.harvest(s,0),null);
});
test('Invalid lots are excluded and future schemas are rejected', () => {
  const s=life();g.restore(s);s.garden.lots=[{id:'bang-tam',age:100,q:4,n:5,mut:false}];
  g.restore(s);assert.equal(s.garden.lots.length,0);s.garden.v=20;assert.throws(()=>g.restore(s));
});
