'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {loadGame}=require('./harness');
const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:0,stone:10,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2};
function session(extra={}){
  const game=loadGame({seed:31,storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');
  game.run('S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false)');
  return game;
}

test('quick forage consumes explicit game time while the garden window pauses auto cultivation',()=>{
  const game=session();
  game.run("gardenOpen=true;$('gardenDialog').hidden=false;render()");
  assert.equal(game.run('canAuto()'),false);
  const before=game.val('({herb:S.herb,m:S.m,log:S.log.length})');
  game.run("$('reduceFx').checked=true;plant(5)");
  assert.equal(game.run('S.herb')-before.herb,5);
  assert.equal(game.run('S.m')-before.m,5);
  assert.ok(game.run('S.log.length')>before.log);
  assert.equal(game.run('canAuto()'),false);
});

test('QA-060 one quick-gather action writes one grouped journal result',()=>{
  const game=session();
  game.run("$('reduceFx').checked=true;plant(5)");
  const entries=game.val("S.log.filter(entry=>/linh thảo chung/.test(entry.t)).map(entry=>entry.t)");
  assert.equal(entries.length,1);
  assert.match(entries[0],/Thu 5 gốc/);
});

test('QA-047 long seclusion stops at Trúc Cơ sub-realm cap without a save loop',()=>{
  for(const limitMonths of [null,6000]){
    const game=session({realm:1,qi:959,m:900,life:250,paused:false});
    game.run(`Seclusion.enter(S,{mode:'normal',limitMonths:${limitMonths},stop:{full:false,lowLife:false}});S.evT=1e9;S.pT=1e9;Math.random=()=>.99`);
    game.run('seclusionTick()');
    assert.equal(game.run('S.qi'),960);
    assert.equal(game.run('S.seclusion.paused'),true);
    assert.match(game.run('S.seclusion.stopReason'),/Xuất quan.*bế quan đột phá/);
    const before=game.val('({m:S.m,qi:S.qi,months:S.seclusion.months})');
    game.run('save();startAuto()');
    const writes=game.stats.saves;
    game.advance(3000);
    assert.deepEqual(game.val('({m:S.m,qi:S.qi,months:S.seclusion.months})'),before);
    assert.equal(game.stats.saves,writes);
    game.run('S=load()');
    assert.equal(game.run('S.seclusion.paused'),true);
    assert.match(game.run('S.seclusion.stopReason'),/Xuất quan/);
  }
});

test('full Qi stop does not interrupt mandatory three-month breakthrough preparation',()=>{
  const game=session({qi:1200,bdp:{0:1}});
  game.run("Seclusion.enter(S,{mode:'normal',limitMonths:3,stop:{full:true}})");
  assert.equal(game.run('S.seclusion.breakthrough.kind'),'realm');
  game.run('seclusionTick();seclusionTick();seclusionTick()');
  assert.equal(game.run('S.seclusion.breakthrough.months'),3);
  assert.equal(game.run('S.seclusion.breakthrough.resolved'),true);
  assert.notEqual(game.run('S.seclusion.stopReason'),'Tu vi đã viên mãn.');
});

test('missing breakthrough pill cannot execute or consume an attempt',()=>{
  const game=session({qi:1200,bdp:{0:1}});
  game.run("Seclusion.enter(S,{mode:'normal',limitMonths:3})");
  game.run('seclusionTick();seclusionTick();seclusionTick()');
  game.run('S.bdp[0]=0');
  const before=game.val('({m:S.m,realm:S.realm,life:S.life})');
  assert.equal(game.run('resolveSeclusionBreakthrough()'),false);
  assert.equal(game.run('S.seclusion.breakthrough.attempted'),false);
  assert.deepEqual(game.val('({m:S.m,realm:S.realm,life:S.life})'),before);
});

test('seclusion summary counts the breakthrough pill after a successful attempt',()=>{
  const game=session({qi:1200,bdp:{0:1}});
  game.run("Seclusion.enter(S,{mode:'normal',limitMonths:3});Math.random=()=>0");
  game.run('seclusionTick();seclusionTick();seclusionTick();resolveSeclusionBreakthrough();Seclusion.exit(S)');
  assert.equal(game.run('S.realm'),1);
  assert.equal(game.run('S.seclusion.lastSummary.pillsUsed'),1);
  assert.match(game.run('S.seclusion.lastSummary.pillLabel'),/Trúc Cơ Đan/);
});

test('save import rejects invalid names and future schemas, and strips dangerous and unknown keys',()=>{
  const game=session();
  assert.equal(game.run("sane({...S,name:'A'.repeat(21)})"),false);
  assert.equal(game.run('sane({...S,saveSchemaVersion:3})'),false);
  const expected=game.storage.get(key);
  const imported={...JSON.parse(expected),name:'Safe',unsupported:{nested:true}};
  const text=JSON.stringify(imported).replace('"unsupported":', '"__proto__":{"polluted":true},"unsupported":');
  game.ctx.importText=text;
  game.ctx.expectedRaw=expected;
  game.run('SaveManager.importSave(importText,sane,expectedRaw)');
  const stored=JSON.parse(game.storage.get(key));
  assert.equal(stored.name,'Safe');
  assert.equal(Object.hasOwn(stored,'__proto__'),false);
  assert.equal(Object.hasOwn(stored,'unsupported'),false);
  assert.equal(stored.saveSchemaVersion,2);
});

test('validated backup recovery preserves the previous slot and refuses a stale overwrite',()=>{
  const game=session();
  const backup=game.storage.get(key);
  game.storage.set(key+'_recovery_backup',backup);
  game.storage.set(key,'{bad json');
  assert.equal(game.run('SaveManager.readBackup(sane).name'),'An');
  game.ctx.expectedRaw='{bad json';
  game.run('SaveManager.restoreBackup(sane,expectedRaw)');
  assert.equal(JSON.parse(game.storage.get(key)).name,'An');
  assert.equal(game.storage.get(key+'_pre_recovery'),'{bad json');
  assert.throws(()=>game.run('SaveManager.restoreBackup(sane,expectedRaw)'),/save conflict/);
});

test('independent QA import fixtures accept history and reject malformed or hostile saves',()=>{
  const folder=path.join(__dirname,'../qa/fixtures/v271-import');
  for(const name of ['01-valid-export.json','06-proto-pollution.json']){
    const game=session();
    game.ctx.fixtureText=fs.readFileSync(path.join(folder,name),'utf8');
    game.ctx.expectedRaw=game.storage.get(key);
    game.run('SaveManager.importSave(fixtureText,sane,expectedRaw)');
    const stored=JSON.parse(game.storage.get(key));
    assert.equal(Object.hasOwn(stored,'__proto__'),false,name);
    assert.equal(stored.saveSchemaVersion,2,name);
  }
  for(const name of ['02-corrupt.json','03-xss-name-log.json','04-tampered-values.json','05-wrong-type.json','07-not-json.json']){
    const game=session();
    const original=game.storage.get(key);
    game.ctx.fixtureText=fs.readFileSync(path.join(folder,name),'utf8');
    game.ctx.expectedRaw=original;
    assert.throws(()=>game.run('SaveManager.importSave(fixtureText,sane,expectedRaw)'),name);
    assert.equal(game.storage.get(key),original,name);
  }
});
