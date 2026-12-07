'use strict';
// Mutation check: deliberately BREAK the game in a temporary COPY and verify that the tests notice.
// This proves the tests really verify the behavior they claim to. The real project is never modified.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ROOT=path.resolve(__dirname,'..');
const MUT=[
 {name:'load() silently drops fields it does not know (items/flags/buffs)',file:'js/game.js',from:"if(!s.bdp||typeof s.bdp!=='object')s.bdp={};",to:"delete s.items;delete s.flags;delete s.buffs;if(!s.bdp||typeof s.bdp!=='object')s.bdp={};",test:'test-fixtures.js'},
 {name:'load() keeps an out-of-range pending event index',file:'js/game.js',from:"if(s.ev!=null&&!(Number.isInteger(s.ev)&&s.ev>=0&&s.ev<EV.length))s.ev=null;",to:"",test:'test-fixtures.js'},
 {name:'save() silently omits one field (hqs)',file:'js/save-manager.js',from:"localStorage.setItem(key,JSON.stringify(state));",to:"localStorage.setItem(key,JSON.stringify(state,(k,v)=>k==='hqs'?undefined:v));",test:'test-fixtures.js'},
 {name:'pick() ignores a disabled option',file:'js/events.js',from:"if(option.ok&&!option.ok())return;",to:"",test:'test-legacy-events.js'},
 {name:'a legacy event label is edited',file:'js/events.js',from:"Tiến vào thám hiểm",to:"Tiến vào thám hiểm!!",test:'test-legacy-events.js'},
 {name:'calmMind() stops reducing S.demon',file:'js/character.js',from:"S.demon--;",to:"",test:'test-legacy-mechanics.js'},
 {name:'a failed breakthrough no longer adds to S.fails',file:'js/game.js',from:"S.fails=(S.fails||0)+1;",to:"",test:'test-legacy-mechanics.js'},
 {name:'Event Engine touches S.fails',append:'\nfunction bad(){S.fails--}\n',file:'js/event-engine.js',test:'test-static.js'}
];
const run=(dir,test,stopOnFailure=false)=>new Promise((resolve,reject)=>{
  const child=cp.spawn(process.execPath,[path.join(dir,'dev',test)],{cwd:dir,stdio:['ignore','pipe','pipe']});
  let out='',failed=false,timedOut=false;
  const timer=setTimeout(()=>{timedOut=true;child.kill()},240000);
  const collect=chunk=>{
    out+=chunk.toString();
    // Once a mutated copy has emitted a real failing assertion, the test has
    // proved its purpose. Stop its remaining long simulation; controls run fully.
    if(stopOnFailure&&!failed&&/\[FAIL\]/.test(out)){failed=true;child.kill()}
  };
  child.stdout.on('data',collect);child.stderr.on('data',collect);
  child.on('error',error=>{clearTimeout(timer);reject(error)});
  child.on('close',code=>{clearTimeout(timer);resolve({code:failed?1:code,out,timedOut})});
});
const workRoot=fs.realpathSync(__dirname);
function mk(){
  const dir=fs.mkdtempSync(path.join(workRoot,'phase0-mutation-'));
  fs.mkdirSync(path.join(dir,'dev'));
  for(const name of ['index.html','js'])fs.cpSync(path.join(ROOT,name),path.join(dir,name),{recursive:true});
  for(const name of ['harness.js','lib.js','fixtures','golden',...new Set(MUT.map(m=>m.test))]){
    fs.cpSync(path.join(workRoot,name),path.join(dir,'dev',name),{recursive:true});
  }
  return dir;
}
function clean(dir){
  const resolved=fs.realpathSync(dir);
  if(path.dirname(resolved)!==workRoot||!path.basename(resolved).startsWith('phase0-mutation-')){
    throw new Error('Unsafe mutation work directory: '+resolved);
  }
  fs.rmSync(resolved,{recursive:true});
}
async function main(){
let caught=0,errors=0;const t0=Date.now();
console.log('Control: each test must PASS on an unmodified copy (otherwise "caught" would mean nothing)');
const ctl=mk();const tests=[...new Set(MUT.map(m=>m.test))];
for(const t of tests){const r=await run(ctl,t);const good=r.code===0&&!r.timedOut;if(!good)errors++;console.log('  ['+(good?'OK':'ERROR')+'] '+t+' passes on a clean copy (exit '+r.code+')');if(!good)console.log(r.out.slice(-1200))}
clean(ctl);
if(errors)process.exit(1);
console.log('\nMutations (each is applied to a fresh copy; the matching test MUST fail):');
for(const m of MUT){
  const d=mk();let applied=true,why='';
  if(m.append){fs.appendFileSync(path.join(d,m.file),m.append)}
  else{const p=path.join(d,m.file);const src=fs.readFileSync(p,'utf8');const n=src.split(m.from).length-1;
    if(n!==1){applied=false;why='pattern matched '+n+' times (expected exactly 1)'}else fs.writeFileSync(p,src.replace(m.from,()=>m.to))}
  if(!applied){errors++;console.log('  [ERROR] '+m.name+' -> mutation did not apply: '+why);clean(d);continue}
  const r=await run(d,m.test,true);const line=(r.out.split('\n').find(l=>/\[FAIL\]/.test(l))||'').trim().slice(0,110);
  const c=r.code===1&&line!=='';if(c)caught++;else errors++;
  console.log('  ['+(c?'CAUGHT':'MISSED')+'] '+m.name+'\n           by '+m.test+' (exit '+r.code+')'+(line?'  first failure: '+line:''));
  clean(d);
}
console.log('\nmutation tests: '+caught+'/'+MUT.length+' mutations caught, '+errors+' problem(s) in '+((Date.now()-t0)/1000).toFixed(1)+'s');
console.log('PHASE0_COUNTS '+JSON.stringify({PASS:caught,FAIL:MUT.length-caught,BLOCKED:0,'NOT RUN':0}));
process.exit(caught===MUT.length&&errors===0?0:1);
}
main().catch(error=>{console.error(error);process.exitCode=1});
