'use strict';
// Golden snapshot test of the legacy event system and the protected mechanics.
//   node dev/test-legacy-snapshot.js --update   write dev/golden/legacy-snapshot.json (only on a known-good tree)
//   node dev/test-legacy-snapshot.js            same seed (must match) + a second seed (statistical match)
//   node dev/test-legacy-snapshot.js --exact    same seed must be bit-identical (use right after Phase 0 changes)
const fs=require('fs'),path=require('path');
const {build,getLast}=require('./snapshot'),{compare,SIG}=require('./compare');
const GOLD=path.join(__dirname,'golden','legacy-snapshot.json');
const args=process.argv.slice(2),t0=Date.now();
const show=(ds)=>ds.slice(0,12).forEach(d=>console.log('    - '+d.path+'  gold='+JSON.stringify(d.gold).slice(0,90)+'  now='+JSON.stringify(d.cur).slice(0,90)));
if(args.includes('--update')){
  if(fs.existsSync(GOLD)&&!args.includes('--force-overwrite')){
    console.error('REFUSED: the golden snapshot already exists. It is the approved baseline and is never overwritten automatically.');
    console.error('To replace it deliberately (only on a tree you have approved as the new baseline): --update --force-overwrite');
    process.exit(2);
  }
  const s=build(12345);
  fs.mkdirSync(path.dirname(GOLD),{recursive:true});
  fs.writeFileSync(GOLD,JSON.stringify(s,null,1));
  console.log('golden written:',GOLD,'('+Math.round(fs.statSync(GOLD).size/1024)+' KB,',Object.keys(s).length,'sections) in',((Date.now()-t0)/1000).toFixed(1)+'s');
  process.exit(0);
}
const gold=JSON.parse(fs.readFileSync(GOLD,'utf8'));
let failed=false;
console.log('  golden snapshot: '+GOLD);
// Which source files did the golden come from? Compare today's runtime files with the fingerprint taken before any dev file existed.
(function sourceFingerprint(){
  const crypto=require('crypto'),root=path.resolve(__dirname,'..'),side=path.join(__dirname,'golden','legacy-snapshot.source.md5');
  const rows=fs.readFileSync(side,'utf8').split(/\r?\n/).filter(Boolean).map(l=>{const m=/^([0-9a-f]{32})  (.+)$/.exec(l);return {md5:m[1],file:m[2]}});
  const changed=rows.filter(r=>{try{return crypto.createHash('md5').update(fs.readFileSync(path.join(root,r.file))).digest('hex')!==r.md5}catch(e){return true}});
  if(!changed.length)console.log('  [OK] source fingerprint: all '+rows.length+' runtime files are byte-identical to the baseline the golden was built from');
  else if(args.includes('--strict-source')){console.log('  [FAIL] source fingerprint: '+changed.length+' runtime file(s) differ from the baseline: '+changed.map(c=>c.file).join(', '));failed=true}
  else console.log('  [INFO] source differs from the baseline in '+changed.length+' file(s): '+changed.map(c=>c.file).join(', ')+' (use --strict-source to fail on this)');
})();
// After every build: nothing may have been swallowed. No console.error/warn from the game, no lookup of a
// missing element, and the game's own try/catch around save() must not have hidden a failed save.
function health(label){
  const g=getLast(),bad=g.logs.filter(l=>l[0]==='error'||l[0]==='warn');
  const raw=g.storage.get('tutien_save_v2');let saveOk=false;
  try{saveOk=!!raw&&typeof JSON.parse(raw).realm==='number'}catch(e){}
  const okAll=bad.length===0&&g.stats.nullLookups===0&&g.stats.saves>0&&saveOk;
  console.log('  ['+(okAll?'OK':'FAIL')+'] '+label+': console errors/warnings='+bad.length+', missing-element lookups='+g.stats.nullLookups+', saves written='+g.stats.saves+' (valid JSON: '+saveOk+')');
  console.log('        exercised: '+g.stats.lookups+' element lookups, '+g.stats.domReads+' DOM reads, '+g.stats.domWrites+' DOM writes, '+g.stats.timersRun+' deferred timers run');
  if(!okAll)failed=true;
}
const a=build(12345);
health('build seed 12345');
const exactDiffs=compare(gold,a,{exact:true});
if(!exactDiffs.length)console.log('  [OK] same seed (12345): bit-identical to the golden snapshot');
else if(args.includes('--exact')){console.log('  [FAIL] same seed: '+exactDiffs.length+' differences (exact mode)');show(exactDiffs);failed=true}
else{
  const d=compare(gold,a,{exact:false});
  if(d.length){console.log('  [FAIL] same seed: '+d.length+' differences beyond '+SIG+' sigma');show(d);failed=true}
  else console.log('  [OK] same seed: not bit-identical ('+exactDiffs.length+' raw differences) but statistically equivalent');
}
const b=build(777);
health('build seed 777');
const d2=compare(gold,b,{exact:false});
if(d2.length){console.log('  [FAIL] seed 777: '+d2.length+' differences beyond '+SIG+' sigma (structure must match exactly, statistics within tolerance)');show(d2);failed=true}
else console.log('  [OK] seed 777: structure identical, all statistics within '+SIG+' sigma of the golden');
// self check: the builder is deterministic
const c=build(12345);
const det=compare(a,c,{exact:true});
console.log('  ['+(det.length?'FAIL':'OK')+'] builder is deterministic (two builds with the same seed are identical)');
if(det.length)failed=true;
console.log('legacy snapshot test: '+(failed?'FAILED':'passed')+' in '+((Date.now()-t0)/1000).toFixed(1)+'s');
process.exit(failed?1:0);
