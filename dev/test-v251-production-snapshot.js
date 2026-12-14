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
  'protectedSource.tribulation':'1f28e1f08d08e074',
  'protectedSource.die':'c8be966a73cd9297',
  'protectedSource.startAuto':'d9d5329704298fac',
  'protectedSource.useStone':'712bc38b2f7cb256',
  'simpleEvents.2':'9e51934577656bdd'
};
const differences=compare(baseline,current,{exact:false});
assert.deepEqual(differences.map(row=>row.path).sort(),Object.keys(approved).sort(),
  'Only the reviewed event copy, V2.6 lifecycle, and capped-formation stone use may differ');
for(const [key,hash] of Object.entries(approved)){
  const row=differences.find(item=>item.path===key);
  assert.equal(row.cur,hash,key+' must match the reviewed source exactly');
}
console.log('V2.5.1 production snapshot: all statistics and protected fields pass; 5 reviewed source hashes match.');
