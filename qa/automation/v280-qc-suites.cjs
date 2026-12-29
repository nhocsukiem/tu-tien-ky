'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const out=process.env.V280_QC_EVIDENCE||path.join(root,'qa/evidence/v280-qc-existing-suites');
fs.mkdirSync(out,{recursive:true});
const suites=process.argv.slice(2);
if(!suites.length)throw new Error('Pass the existing suite names to execute.');
const results=[];
for(const suite of suites){
  if(!/^v280-[a-z0-9-]+$/.test(suite))throw new Error('Invalid suite name '+suite);
  const script=path.join(__dirname,suite+'.cjs');
  const started=new Date().toISOString();
  const result=spawnSync(process.execPath,['--require',path.join(__dirname,'v280-qc-preferences.cjs'),script],
    {cwd:root,encoding:'utf8',timeout:240000,maxBuffer:16*1024*1024});
  fs.writeFileSync(path.join(out,suite+'.log'),(result.stdout||'')+(result.stderr||''));
  const row={suite,started,finished:new Date().toISOString(),exitCode:result.status,
    status:result.status===0?'PASS':result.error?.code==='ETIMEDOUT'?'BLOCKED':'FAIL',
    error:result.error?.message||null,setup:'Existing gameplay preference fixture. See suite source for any gameplay state setup.'};
  results.push(row);
  fs.writeFileSync(path.join(out,'suite-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify(row));
}
process.exitCode=results.some(row=>row.status!=='PASS')?1:0;
