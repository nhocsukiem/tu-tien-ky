'use strict';
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=[
  'chain.test.js','dan-dao.test.js','dao-co-actions.test.js','dao-co-data.test.js',
  'dao-co-events.test.js','dao-co-quality.test.js','garden-economy.test.js',
  'garden-encounters.test.js','garden.test.js','phase3-quality.test.js',
  'phase3-stability.test.js','phase3.test.js','save.test.js','schema.test.js',
  'selection.test.js','travel-v221.test.js'
];
const commands=[
  ['phase1–5 node',files],
  ...[1,2,3].map(i=>['fixture stability '+i,['garden-economy.test.js','phase3.test.js']]),
  ['200 percent viewport',['phase6-zoom.test.cjs']]
];
const lines=['Node: '+process.version,'Seeds: fixtures use their declared seeds; simulation base 0xDA0C0',''];
let failed=false;
for(const [label,list] of commands){
  const args=['--test','--test-reporter=tap',...list.map(file=>path.join('dev',file))];
  const command='node '+args.join(' ');
  const res=spawnSync(process.execPath,args,{cwd:root,encoding:'utf8'});
  lines.push('## '+label,'Reproduce: '+command,'Exit: '+res.status,'',res.stdout||'',res.stderr||'');
  console.log(label+': '+(res.status===0?'PASS':'FAIL'));
  console.log((res.stdout||'').split(/\r?\n/).filter(line=>/^# (tests|pass|fail|skipped) /.test(line)).join(' · '));
  if(res.status!==0){failed=true;for(const line of (res.stdout||'').split(/\r?\n/).filter(line=>line.startsWith('not ok ')))console.error(line)}
}
const log=path.join(root,'dev','results','local','phase6-targeted.tap');
fs.mkdirSync(path.dirname(log),{recursive:true});fs.writeFileSync(log,lines.join('\n'));
console.log('Log: '+log);
process.exitCode=failed?1:0;
