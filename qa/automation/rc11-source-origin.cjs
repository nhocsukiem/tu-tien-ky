'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const {hashSrc}=require('../../dev/lib');
const root=path.resolve(__dirname,'../..');
const diffs=require('../evidence/production-acceptance/rc1-golden/differences.json');
const specs={calmMind:'js/character.js',restTrack:'js/character.js',canBreak:'js/character.js',healPill:'js/character.js',need:'js/character.js',useStone:'js/game.js',eatPill:'js/game.js'};
const git=(...args)=>cp.execFileSync('git',['-c',`safe.directory=${root.replaceAll('\\','/')}`,...args],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']});
function sourceFor(code,name){
  if(name==='need')return /\bconst need\s*=\s*([^;]+);/.exec(code)?.[1]||null;
  const start=new RegExp(`\\bfunction ${name}\\s*\\(`).exec(code)?.index;
  if(start===undefined)return null;
  const open=code.indexOf('{',start);
  let depth=0,quote=null,comment=null,escaped=false;
  for(let i=open;i<code.length;i++){
    const c=code[i],next=code[i+1];
    if(comment==='line'){if(c==='\n')comment=null;continue}
    if(comment==='block'){if(c==='*'&&next==='/'){comment=null;i++}continue}
    if(quote){if(escaped){escaped=false;continue}if(c==='\\'){escaped=true;continue}if(c===quote)quote=null;continue}
    if(c==='/'&&next==='/'){comment='line';i++;continue}
    if(c==='/'&&next==='*'){comment='block';i++;continue}
    if(c==='\''||c==='"'||c==='`'){quote=c;continue}
    if(c==='{')depth++;
    if(c==='}'&&--depth===0)return code.slice(start,i+1);
  }
  return null;
}
const rows=[];
for(const [name,file] of Object.entries(specs)){
  const diff=diffs.exact.find(row=>row.path===`protectedSource.${name}`);
  const revisions=git('log','--format=%h','--',file).trim().split(/\r?\n/);
  const hashes=revisions.map(commit=>({commit,hash:hashSrc(sourceFor(git('show',`${commit}:${file}`),name)||'')}));
  const current=hashSrc(sourceFor(fs.readFileSync(path.join(root,file),'utf8'),name)||'');
  if(current!==diff.cur)throw new Error(`${name}: source parser hash does not match snapshot`);
  const currentRun=hashes.findIndex(row=>row.hash!==current);
  const introductionHash=hashSrc(sourceFor(git('show',`b4e6f20:${file}`),name)||'');
  const baselineMatchingCommits=hashes.filter(row=>row.hash===diff.gold).map(row=>row.commit);
  rows.push({name,file,baselineHash:diff.gold,currentHash:diff.cur,introductionHash,introductionMatchesCurrent:introductionHash===current,baselineMatchingCommits,currentIntroducedBy:hashes[(currentRun<0?hashes.length:currentRun)-1]?.commit||null,baselineFunction:sourceFor(git('show',`${baselineMatchingCommits[0]}:${file}`),name),currentFunction:sourceFor(fs.readFileSync(path.join(root,file),'utf8'),name),history:hashes});
}
const out=path.join(root,'qa/evidence/production-acceptance/rc1-golden/protected-source-origin.json');
fs.writeFileSync(out,JSON.stringify({head:git('rev-parse','HEAD').trim(),rows},null,2));
console.log(JSON.stringify(rows.map(({name,baselineMatchingCommits,currentIntroducedBy})=>({name,baselineMatchingCommits,currentIntroducedBy}))));
