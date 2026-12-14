const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const files = ['linh-duoc','dao-co','character','progressive-cultivation','dan-dao','alchemy','event-engine','events-v2'];
function setup(id, rolls) {
  const random = Object.create(Math);
  random.random = () => rolls.shift() ?? 0;
  const ctx = vm.createContext({Math:random, need:()=>1000});
  for (const file of files) vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'),ctx);
  const s = {realm:2,stone:2,herb:1,hqs:1,qi:0,m:0,life:300,layer:1};
  ctx.S=s;
  const g=vm.runInContext('LinhDuoc',ctx);
  g.restore(s);
  ctx.EventEngine.ensureState(s).pending=id;
  return {g,s,choose:key=>ctx.EventEngine.choose(s,key)};
}
test('merchant checks price, grants seed once, leaves quest inventory alone',()=>{
  const {s,choose}=setup('ee_explore_merchant',[0]);
  s.stone=1;
  assert.equal(choose('buy_herb').ok,false);
  assert.deepEqual([s.herb,s.garden.seeds['thanh-nguyen']],[1,2]);
  s.stone=2;
  assert.match(choose('buy_herb').summary,/Nhận hạt Thanh Nguyên Thảo/);
  assert.deepEqual([s.stone,s.herb,s.garden.seeds['thanh-nguyen']],[0,3,3]);
  assert.equal(choose('buy_herb').ok,false);
  assert.equal(s.ee.items.mysterySeed,undefined);
});
test('cave chance precedes species roll and failure yields no ancient seed',()=>{
  for(const [roll,species] of [[.1,'bang-tam'],[.9,'tu-linh']]){
    const {s,choose}=setup('ee_explore_cave',[0,roll]);
    assert.ok(choose('enter').succeeded);
    assert.equal(s.garden.seeds['ancient:'+species],1);
  }
  const {s,choose}=setup('ee_explore_cave',[.99]);
  assert.equal(choose('enter').succeeded,false);
  assert.equal(Object.keys(s.garden.seeds).length,1);
});
test('spring adds actual elapsed months and never overfills or replays',()=>{
  const {s,g,choose}=setup('ee_explore_spirit_vein',[]);
  s.garden.liquid=g.capacity(s)-2;
  assert.ok(choose('absorb_vein').ok);
  assert.equal(s.m,2);
  assert.equal(g.sync(s).liquid,g.capacity(s));
  assert.equal(choose('absorb_vein').ok,false);
});

test('a full bottle does not roll a new spring; saved pending spring still has an exit',()=>{
  const {s,g,choose}=setup('ee_explore_spirit_vein',[]);
  s.garden.liquid=g.capacity(s); assert.equal(g.springRoom(s),0);
  assert.ok(choose('mark_vein').ok);
  assert.equal(s.garden.liquid,g.capacity(s));assert.equal(s.m,0);
});
