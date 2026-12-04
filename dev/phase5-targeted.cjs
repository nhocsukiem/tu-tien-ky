'use strict';
const {spawnSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const args=['--test','--test-reporter=tap','dev/phase5-ui.test.cjs'];
const result=spawnSync(process.execPath,args,{cwd:root,encoding:'utf8'});
const log=path.join(__dirname,'results','local','phase5-ui.tap');
fs.mkdirSync(path.dirname(log),{recursive:true});
fs.writeFileSync(log,[
  'Reproduce: node '+args.join(' '),
  'Node: '+process.version,
  'RNG seed: browser UI fixtures set explicit Dao Co state; no outcome RNG is invoked',
  'Chromium: chromium_headless_shell-1255 installed locally',
  'Exit: '+result.status,
  '',result.stdout||'',result.stderr||''
].join('\n'));
console.log('Log: '+log);
console.log((result.stdout||'').split(/\r?\n/).filter(line=>/^# (tests|pass|fail) /.test(line)).join('\n'));
for(const line of (result.stdout||'').split(/\r?\n/).filter(line=>line.startsWith('not ok ')))console.error(line);
if(result.error)console.error(result.error);
process.exitCode=result.status===null?1:result.status;
