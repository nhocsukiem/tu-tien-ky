// Supplementary current-contract mutation checks. Original historical tests and Goldens are retained.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'qa/evidence/v280-cont-mutations');fs.mkdirSync(out,{recursive:true});
const mutants=[
 ['drop-future-fields','js/game.js',"if(!s.bdp||typeof s.bdp!=='object')s.bdp={};","delete s.items;delete s.flags;delete s.buffs;if(!s.bdp||typeof s.bdp!=='object')s.bdp={};"],
 ['invalid-pending-index','js/game.js',"if(s.ev!=null&&!(Number.isInteger(s.ev)&&s.ev>=0&&s.ev<EV.length))s.ev=null;",''],
 ['drop-herb-quality','js/save-manager.js','state._saveRevision=expectedRevision+1;\n    localStorage.setItem(key,JSON.stringify(state));',"state._saveRevision=expectedRevision+1;\n    localStorage.setItem(key,JSON.stringify(state,(k,v)=>k==='hqs'?undefined:v));"],
 ['disabled-option-guard','js/events.js','if(option.ok&&!option.ok())return;',''],
 ['legacy-option-label','js/events.js','Tiến vào thám hiểm','Tiến vào thám hiểm!!'],
 ['calm-mind-tier','js/character.js','S.demon--;',''],
 ['failure-counter','js/game.js','S.fails=(S.fails||0)+1;',''],
 ['event-engine-fails-write','js/event-engine.js',null,'\nfunction invalidCounterWrite(){S.fails--}\n']
];
const rows=[];
function execute(dir,test){const result=cp.spawnSync(process.execPath,[...test],{cwd:dir,encoding:'utf8',timeout:90000,maxBuffer:8*1024*1024});return {exitCode:result.status,error:result.error?.message,output:(result.stdout||'')+(result.stderr||'')}}
for(let index=-1;index<mutants.length;index++){
 const dir=fs.mkdtempSync(path.join(root,'outputs-v280-mutation-'));
 try{
  fs.copyFileSync(path.join(root,'index.html'),path.join(dir,'index.html'));fs.cpSync(path.join(root,'js'),path.join(dir,'js'),{recursive:true,filter:src=>!src.includes('graphify-out')});fs.mkdirSync(path.join(dir,'dev'));
  for(const file of ['harness.js','lib.js','v280-current-contract.test.js','test-static.js'])fs.copyFileSync(path.join(root,'dev',file),path.join(dir,'dev',file));
  fs.cpSync(path.join(root,'dev/golden'),path.join(dir,'dev/golden'),{recursive:true});
  if(index>=0){const [id,file,from,to]=mutants[index],target=path.join(dir,file),source=fs.readFileSync(target,'utf8');if(from!==null)assert.equal(source.split(from).length-1,1,id+' applies exactly once');fs.writeFileSync(target,from===null?source+to:source.replace(from,()=>to))}
  const id=index<0?'unmodified-control':mutants[index][0];const script=index===7?['dev/test-static.js']:['--test','--test-reporter=tap','dev/v280-current-contract.test.js'];const result=execute(dir,script);if(index<0){const staticControl=execute(dir,['dev/test-static.js']);result.output+='\nSTATIC CONTROL\n'+staticControl.output;if(staticControl.exitCode!==0)result.exitCode=staticControl.exitCode}fs.writeFileSync(path.join(out,id+'.log'),result.output);
  const status=index<0?result.exitCode===0?'PASS':'FAIL':result.exitCode===1&&(/not ok|\[FAIL\]/.test(result.output))?'PASS':'FAIL';
  rows.push({id,status,exitCode:result.exitCode,error:result.error,meaning:index<0?'unmodified contract control passes':'deliberate semantic mutation detected by failed assertions'});fs.writeFileSync(path.join(out,'mutation-results.json'),JSON.stringify(rows,null,2));console.log(status,id);
  if(index<0&&status!=='PASS')break;
 }finally{const resolved=fs.realpathSync(dir);assert.equal(path.dirname(resolved),fs.realpathSync(root));assert(path.basename(resolved).startsWith('outputs-v280-mutation-'));fs.rmSync(resolved,{recursive:true})}
}
process.exitCode=rows.length===9&&rows.every(r=>r.status==='PASS')?0:1;
