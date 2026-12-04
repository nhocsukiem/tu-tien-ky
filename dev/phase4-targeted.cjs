'use strict';
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');

const files=[
  'dao-co-data.test.js','dao-co-actions.test.js','dao-co-quality.test.js','dao-co-events.test.js',
  'save.test.js','garden-encounters.test.js','dan-dao.test.js','phase3-stability.test.js'
];
const args=['--test','--test-reporter=tap',...files.map(file=>path.join('dev',file))];
const command='node '+args.join(' ');
const result=spawnSync(process.execPath,args,{cwd:path.resolve(__dirname,'..'),encoding:'utf8'});
const log=path.join(__dirname,'results','local','phase4-targeted.tap');
fs.mkdirSync(path.dirname(log),{recursive:true});
fs.writeFileSync(log,[
  'Reproduce: '+command,
  'Node: '+process.version,
  'Seeds: dao-co-data=3; dao-co-actions=19; dao-co-quality=9; dao-co-events=41; other suites use their own fixtures or harness seeds',
  'Exit: '+result.status,
  '',
  result.stdout||'',
  result.stderr||''
].join('\n'));
const failed=(result.stdout||'').split(/\r?\n/).filter(line=>line.startsWith('not ok '));
console.log(command);
console.log('Log: '+log);
console.log((result.stdout||'').split(/\r?\n/).filter(line=>/^# (tests|pass|fail) /.test(line)).join('\n'));
for(const line of failed)console.error(line);
if(result.error)console.error(result.error);
process.exitCode=result.status===null?1:result.status;
