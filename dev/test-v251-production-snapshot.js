'use strict';
// Production comparison generated from the accepted v2.5.1 tag (90811701296009be985b663b51aa626c42cdab0b).
// The older Phase 0 Golden remains in legacy-snapshot.json and is tested separately.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {build}=require('./snapshot');
const {compare}=require('./compare');

const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'golden','v251-production-snapshot.json'),'utf8'));
const current=build(12345);
const approved={
  // V2.7: explicit seclusion breakthrough bonus, vitality-aware life checks,
  // shared pill toxicity path, and archived journal across reincarnation.
  'protectedSource.breakthrough':'c257ad2c1b406746',
  'protectedSource.eatPill':'db0f5c0327a0906d',
  'protectedSource.reborn':'891014e70cd661d9',
  'protectedSource.tribulation':'1f28e1f08d08e074',
  'protectedSource.die':'c8be966a73cd9297',
  'protectedSource.startAuto':'c8ef610917290007',
  'protectedSource.useStone':'712bc38b2f7cb256',
  'simpleEvents.2':'9e51934577656bdd'
};
const differences=compare(baseline,current,{exact:false});
assert.deepEqual(differences.map(row=>row.path).sort(),Object.keys(approved).sort(),
  'Only reviewed V2.6 and V2.7 source changes may differ from the protected V2.5.1 baseline');
for(const [key,hash] of Object.entries(approved)){
  const row=differences.find(item=>item.path===key);
  assert.equal(row.cur,hash,key+' must match the reviewed source exactly');
}
console.log('V2.5.1 production snapshot: all statistics and protected fields pass; 8 reviewed source hashes match.');
