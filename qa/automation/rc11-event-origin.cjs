'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm');
const {hashSrc}=require('../../dev/lib');
const root=path.resolve(__dirname,'../..');
const original=require('../evidence/production-acceptance/rc1-golden/classification.json');
const rows=original.rows.filter(r=>r.kind==='exact'&&r.classification==='Unverified Difference'&&/^(eventData|simpleEvents|passiveEvents)\./.test(r.path));
const git=(...args)=>cp.execFileSync('git',['-c',`safe.directory=${root.replaceAll('\\','/')}`,...args],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
const revisions=git('log','--format=%h','--','js/events.js').split(/\r?\n/);
function catalog(code){return vm.runInNewContext(code+';({eventData:EV.map(e=>({t:e.t,o:e.o.map(o=>({f:String(o.f)}))})),simpleEvents:EVENTS.map(String),passiveEvents:PASS.map(String)})')}
function value(cat,p){
  const [group,i,...rest]=p.split('.');
  if(group==='eventData'){
    const event=cat.eventData[+i];if(!event)return null;
    const v=rest[0]==='t'?event.t:event.o[+rest[1]]?.f;
    return v===undefined?null:rest[0]==='t'?v:hashSrc(v);
  }
  return cat[group][+i]===undefined?null:hashSrc(cat[group][+i]);
}
const history=revisions.map(commit=>({commit,cat:catalog(git('show',`${commit}:js/events.js`))}));
const now=catalog(fs.readFileSync(path.join(root,'js/events.js'),'utf8'));
const result=rows.map(row=>{
  const current=value(now,row.path);
  if(current!==row.current)throw new Error(`parser mismatch ${row.path}`);
  const values=history.map(({commit,cat})=>({commit,value:value(cat,row.path)}));
  const changedAt=values.findIndex(v=>v.value!==current);
  return {path:row.path,baseline:row.baseline,current:row.current,baselineMatchingCommits:values.filter(v=>v.value===row.baseline).map(v=>v.commit),currentIntroducedBy:values[(changedAt<0?values.length:changedAt)-1]?.commit||null,matchesV231At320ce7c:value(catalog(git('show','320ce7c:js/events.js')),row.path)===current};
});
const out=path.join(root,'qa/evidence/production-acceptance/rc1-golden/event-origin.json');
fs.writeFileSync(out,JSON.stringify({head:git('rev-parse','HEAD'),rows:result},null,2));
console.log(JSON.stringify({rows:result.length,matchIndependentV231:result.filter(r=>r.matchesV231At320ce7c).length,unmatchedBaseline:result.filter(r=>!r.baselineMatchingCommits.length).map(r=>r.path)}));
