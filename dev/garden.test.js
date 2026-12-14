const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const g = vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/linh-duoc.js'),'utf8')+';LinhDuoc');
const {loadGame}=require('./harness');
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
test('locked lots survive reload and ingredient preference selects an exact lot',()=>{
  const s=life();g.restore(s);
  g.stock(s,'thanh-nguyen',100,0);
  g.stock(s,'thanh-nguyen',500,2);
  const [small,valuable]=s.garden.lots;
  valuable.locked=true;
  g.restore(s);
  assert.equal(s.garden.lots.find(b=>b.age===500).locked,true);
  const mix=g.planIngredients(s,4,{id:'thanh-nguyen',n:1,age:100,potency:100});
  assert.equal(mix.picks.size,1);
  assert.equal([...mix.picks][0][0].age,100);
  assert.equal(g.consumePlan(s,mix),true);
  assert.equal(s.garden.lots[0].age,500);
  s.ingredientPreference='generic';
  assert.equal(g.planIngredients(s,1),null);
  s.ingredientPreference='lot:'+g.lotKey(s.garden.lots[0]);
  s.garden.lots[0].locked=false;
  assert.equal(g.planIngredients(s,1).picks.size,1);
});
test('harvesting at the 500-year stage returns one seed',()=>{
  const s=life();g.restore(s);
  assert.equal(g.sow(s,0,'thanh-nguyen'),true);
  s.m=12;g.sync(s);
  assert.equal(g.stage(s,0).level,2);
  assert.equal(g.harvest(s,0).seed,1);
  assert.equal(s.garden.seeds['thanh-nguyen'],2);
});

test('batch gardening uses each open plot once and preserves inventory on reload',()=>{
  const game=loadGame({storage:{tutien_save_v2:JSON.stringify({root:'Chân linh căn',m:192,qi:0,stone:0,herb:0,life:120,realm:0,log:[],name:'An',paused:true})}});
  game.click('continueGame');game.run('gardenOpen=true;drawGarden=()=>{}');
  game.run("S.garden.seeds['thanh-nguyen']=3;gardenBatch('sowing','thanh-nguyen')");
  assert.equal(game.run('S.garden.plots.filter(Boolean).length'),2);
  assert.equal(game.run("S.garden.seeds['thanh-nguyen']"),1);
  game.run('S.m+=6;LinhDuoc.sync(S)');
  game.run("gardenBatch('harvesting')");
  assert.equal(game.run('S.herb'),2);
  assert.equal(game.run('S.garden.plots.filter(Boolean).length'),0);
  game.run("gardenBatch('harvesting')");
  assert.equal(game.run('S.herb'),2);
  const saved=JSON.parse(game.storage.get('tutien_save_v2'));
  assert.equal(saved.herb,2);
  assert.equal(saved.garden.plots.filter(Boolean).length,0);
});
