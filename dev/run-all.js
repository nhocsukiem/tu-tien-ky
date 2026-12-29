'use strict';
// One command to run the whole Phase 0 test suite:   node dev/run-all.js [options]
//   --exact            the golden snapshot test must be bit-identical (use right after Phase 0 / for a no-change check)
//   --strict-source    fail if any game file differs from the baseline fingerprint
//   --no-browser       skip the browser suite on purpose (it is then reported as SKIPPED, exit code stays 0)
//   --chrome           drive your installed Google Chrome instead of Playwright's Chromium (untested in the sandbox)
//   --only a,b         run only these suites (ids below)
//   --save <folder>    write each suite's full output, its exit code and summary.txt into <folder>
// It NEVER updates the golden snapshot. Exit code: 0 all passed | 1 a suite failed | 2 something did not run (e.g. browser tooling missing).
const cp=require('child_process'),fs=require('fs'),path=require('path');
const A=process.argv.slice(2),ROOT=path.resolve(__dirname,'..');
if(A.includes('--update')){console.error('run-all never updates the golden snapshot. Deliberately: node dev/test-legacy-snapshot.js --update --force-overwrite (only on an approved baseline).');process.exit(2)}
const arg=n=>{const i=A.indexOf(n);return i>=0?A[i+1]:null};
const save=arg('--save')?path.resolve(arg('--save')):null,only=arg('--only')?arg('--only').split(','):null;
const node=process.execPath,js=f=>[node,[path.join(__dirname,f)]];
const SUITES=[
 {id:'harness',level:'Node VM, strict stub DOM',cmd:js('test-harness.js')},
 {id:'legacy-events',level:'Node VM, strict stub DOM',cmd:js('test-legacy-events.js')},
 {id:'legacy-mechanics',level:'Node VM, strict stub DOM',cmd:js('test-legacy-mechanics.js')},
 {id:'fixtures',level:'Node VM, strict stub DOM',cmd:js('test-fixtures.js')},
 {id:'static',level:'static source scan',cmd:js('test-static.js')},
 {id:'snapshot',level:'Node VM, V2.5.1 production snapshot',cmd:js('test-v251-production-snapshot.js')},
 {id:'historical-snapshot',level:'Node VM, original Phase 0 Golden',optional:true,
  cmd:[node,[path.join(__dirname,'test-legacy-snapshot.js')].concat(A.includes('--exact')?['--exact']:[],A.includes('--strict-source')?['--strict-source']:[])]},
 {id:'mutations',level:'Node VM, on temporary copies',cmd:js('test-mutations.js')},
 {id:'event-engine',level:'Node VM, Phase 1 Event Engine',cmd:js('test-event-engine.js')},
 {id:'browser',level:'Browser automation (Playwright)',browser:true}
].filter(s=>only?only.includes(s.id):!s.optional);
const py=()=>{for(const c of ['python3','python','py']){const r=cp.spawnSync(c,['-c','import playwright'],{encoding:'utf8'});if(r.status===0)return c}return null};
if(save)fs.mkdirSync(save,{recursive:true});
const rows=[];const t0=Date.now();
console.log('Tu Tien Ky, Phase 0 test suite   (node '+process.version+', '+new Date().toISOString()+')');
console.log('Reading results:  [OK] check passed   [FAIL] check failed   [INFO] a recorded observation (never a pass/fail)\n');
SUITES.forEach((s,i)=>{
  const n=String(i+1).padStart(2,'0');let status,code='-',out='',t=Date.now();
  if(s.browser){
    if(A.includes('--no-browser')){status='SKIPPED';out='skipped on purpose (--no-browser)'}
    else{const pc=py();
      if(!pc){status='NOT RUN';out='Python with the "playwright" package was not found. Install: pip install playwright && playwright install chromium'}
      else{const r=cp.spawnSync(pc,[path.join(__dirname,'browser-regression.py')].concat(A.includes('--chrome')?['--chrome']:[]),{encoding:'utf8',timeout:600000});code=r.status;out=(r.stdout||'')+(r.stderr||'');status=r.status===0?'PASS':'FAIL'}}
  }else{
    const r=cp.spawnSync(s.cmd[0],s.cmd[1],{encoding:'utf8',timeout:600000,cwd:ROOT});code=r.status;out=(r.stdout||'')+(r.stderr||'');status=r.status===0?'PASS':'FAIL';
  }
  const m=s.id==='mutations'?/mutation tests: (\d+)\/(\d+) mutations caught/.exec(out):/(\d+) passed, (\d+) failed/.exec(out);
  const counts=m?(s.id==='mutations'?m[1]+'/'+m[2]+' caught':m[1]+' passed, '+m[2]+' failed'):'';
  rows.push({n,id:s.id,level:s.level,status,code,counts,secs:((Date.now()-t)/1000).toFixed(1)});
  console.log(n+' '+s.id.padEnd(17)+status.padEnd(8)+('exit '+code).padEnd(9)+counts.padEnd(22)+s.level);
  if(save){fs.writeFileSync(path.join(save,n+'-'+s.id+'.txt'),out);fs.writeFileSync(path.join(save,n+'-'+s.id+'.exit'),'EXIT CODE: '+code+'\n')}
  if(status==='FAIL')console.log(out.split('\n').filter(l=>/\[FAIL\]|FAILED|Error|Traceback/.test(l)).slice(0,6).map(l=>'     '+l.trim().slice(0,170)).join('\n'));
});
const failed=rows.some(r=>r.status==='FAIL'),notrun=rows.some(r=>r.status==='NOT RUN');
const final=failed?1:notrun?2:0;
const sum='\nSUMMARY  '+rows.filter(r=>r.status==='PASS').length+' passed | '+rows.filter(r=>r.status==='FAIL').length+' failed | '+rows.filter(r=>r.status==='NOT RUN').length+' NOT RUN | '+rows.filter(r=>r.status==='SKIPPED').length+' SKIPPED  in '+((Date.now()-t0)/1000).toFixed(0)+'s\nEXIT CODE: '+final+(final===2?'   (incomplete: a suite did not run)':'');
console.log(sum);
if(save)fs.writeFileSync(path.join(save,'summary.txt'),rows.map(r=>r.n+' '+r.id+' '+r.status+' exit '+r.code+' '+r.counts+' ['+r.level+'] '+r.secs+'s').join('\n')+sum+'\n');
process.exit(final);
