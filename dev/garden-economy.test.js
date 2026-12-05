const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function fixture(realm, herb=0, hqs=0) {
  const s = {realm, herb, hqs, alch:0, m:192};
  const context = vm.createContext({S:s, BDAN:[], fmtDecimal:String});
  // Keep the same dependency order as index.html: alchemy reads DanDao at load time.
  for (const file of ['linh-duoc','dan-dao','alchemy']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',file+'.js'),'utf8'),context);
  }
  const run = src=>vm.runInContext(src,context), g=run('LinhDuoc');
  g.restore(s);
  return {s,g,run};
}
test('All registered ordinary and ancient seeds are obtainable at their first eligible realm',()=>{
  for (const sp of fixture(0).g.species) {
    for(const type of ['seed','ancient']){
      const {s,g,run}=fixture(sp.realm);
      const key=type==='ancient'?'ancient:'+sp.seedId:sp.seedId;
      const pool=g.species.filter(x=>type==='ancient'?x.realm===sp.realm:x.realm<=sp.realm);
      run('Math.random=()=>'+(pool.findIndex(x=>x.id===sp.id)+0.5)/pool.length);
      s.garden.seeds={};g.reward(s,type);
      assert.equal(s.garden.seeds[key],1);
      assert.ok(g.sow(s,0,key));assert.equal(g.stage(s,0).ratio,type==='seed'?0:.25);
      assert.equal(g.sow(s,1,key),false);
      s.m+=sp.months*.56/g.growthRate;
      assert.equal(g.stage(s,0).label,'Sinh trưởng');assert.equal(g.harvest(s,0),null);
      s.m+=sp.months/g.growthRate;
      assert.equal(g.stage(s,0).age,100*(1+sp.realm));
      s.m+=100000;g.sync(s);assert.equal(g.stage(s,0).age,1000*(1+sp.realm));
      const before=s.garden.liquid;
      assert.equal(before,24+12*sp.realm);assert.equal(g.nurture(s,0),false);
      assert.equal(s.garden.liquid,before);assert.ok(g.harvest(s,0));assert.equal(g.harvest(s,0),null);
    }
  }
});
test('Nurture near cap previews net growth, consumes the displayed cost only once',()=>{
  const {s,g}=fixture(0);g.sow(s,0,'thanh-nguyen');s.m+=17.75/g.growthRate;
  const a=g.stage(s,0),liquid=s.garden.liquid;assert.equal(a.boost,.25);
  assert.ok(g.nurture(s,0));assert.equal(s.garden.liquid,liquid-a.cost);assert.equal(g.stage(s,0).boost,0);
  assert.equal(g.nurture(s,0),false);assert.equal(s.garden.liquid,liquid-a.cost);
});
test('Mixed stock recipe chance and deduction follow actual FIFO ingredients, pure legacy retains original rate',()=>{
  const {s,g,run}=fixture(0,3,0);
  g.stock(s,'thanh-nguyen',100,3,true,3);
  const snapshot=JSON.stringify(s);
  assert.equal(run('DanDao.quote(S,"qi").mix.quality'),0);assert.equal(run('DanDao.quote(S,"qi").success'),.39);
  assert.equal(JSON.stringify(s),snapshot);
  assert.ok(g.consume(s,3));assert.equal(s.hqs,9);
  assert.equal(run('DanDao.quote(S,"qi").mix.quality'),3);assert.ok(Math.abs(run('DanDao.quote(S,"qi").success')-(.57+328/8000))<1e-12);
  assert.ok(g.consume(s,3));assert.equal(s.hqs,0);assert.equal(s.garden.lots.length,0);
  const old=fixture(0,8,11);assert.equal(old.run('DanDao.quote(S,"qi").mix.quality'),11/8);
});
test('Mutation and quality rolls are independent, potency rises with quality, mutation and age',()=>{
  for(const [qualityRoll,grade] of [[0,0],[.2,1],[.55,2],[.99,3]]){
    for(const [mutationRoll,mutated] of [[0,true],[.999,false]]){
      const {s,g,run}=fixture(0);g.sow(s,0,'thanh-nguyen');s.m+=6;
      for(let n=0;n<3;n++){s.m+=3;g.nurture(s,0)}
      const a=g.stage(s,0);assert.equal(a.level,3);
      run('Math.random=(()=>{const rolls=['+qualityRoll+','+mutationRoll+'];return ()=>rolls.shift()})()');
      const crop=g.harvest(s,0);assert.equal(crop.q,grade);assert.equal(crop.mut,mutated);
      assert.equal(g.potency(crop), Math.round(Math.sqrt(crop.age)*(1+.35*grade)*(mutated?1.6:1)*10));
    }
  }
});

test('Quick collection is common-only, affordable in all realms, and preserves old stock',()=>{
  for(let realm=0;realm<9;realm++){
    const {s,g,run}=fixture(realm,2,5);
    run("var say=()=>{},advance=m=>S.m+=m,finishActivity=()=>{},fmtNum=String;");
    run('Math.random=()=>.1');
    const prior=s.m;run('plantOnce()');
    const expected=realm>=6?4:3;
    assert.deepEqual([s.herb,s.hqs,s.m-prior,s.garden.lots.length],[expected,5,Math.max(1,2**realm/8),0]);
    const copy=JSON.parse(JSON.stringify(s)); g.restore(copy);
    assert.equal(copy.herb,expected);assert.equal(copy.hqs,5);
    assert.equal(g.planIngredients(copy,3).bonus,0);
  }
});
test('Mature herb persists at cap; weighted potency works only on lots used in that brew',()=>{
  const {s,g,run}=fixture(0,2,0);g.sow(s,0,'thanh-nguyen');s.m+=120000;
  assert.equal(g.stage(s,0).age,1000);s.m+=120000;g.restore(s);assert.equal(g.stage(s,0).age,1000);
  g.stock(s,'thanh-nguyen',1000,3,true,2);
  assert.equal(g.planIngredients(s,3).bonus,.08/3);
  assert.ok(g.consume(s,3));assert.equal(s.garden.lots[0].n,1);assert.equal(g.planIngredients(s,1).bonus,.08);
});
test('At the success ceiling, high potency can produce a higher pill grade',()=>{
  for(const rich of [false,true]){
    const {s,g,run}=fixture(0,rich?0:3,0);
    s.alch=100;s.pill=0;s.heal=0;
    if(rich)g.stock(s,'thanh-nguyen',1000,3,true,3);
    run("var say=()=>{},advance=m=>S.m+=m,finishActivity=()=>{},fmtNum=String;Math.random=(()=>{const rolls=[.5,.05];return ()=>rolls.shift()})();");
    assert.equal(run("DanDao.quote(S,'qi').success"),.92);run("alchemyOnce('qi')");
    assert.equal(Object.keys(s.pillGrades.pill)[0],rich?'supreme':'high');
  }
});
