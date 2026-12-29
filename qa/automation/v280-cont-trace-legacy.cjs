const Module=require('node:module'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../..'),target=path.join(root,'dev/harness.js');
const original=Module.prototype._compile;
Module.prototype._compile=function(source,file){
 if(file===target)source=source.replace('stats.nullLookups++;return null','stats.missingCalls=stats.missingCalls||[];if(stats.missingCalls.length<20)stats.missingCalls.push({id,stack:new Error().stack});stats.nullLookups++;return null');
 return original.call(this,source,file);
};
const harness=require(target),load=harness.loadGame,stats=[];
harness.loadGame=(...args)=>{const g=load(...args);stats.push(g.stats);return g};
process.on('exit',()=>fs.writeFileSync(path.join(root,'qa/evidence/v280-cont-historical/current-missing-dom-trace.json'),JSON.stringify(stats,null,2)));
require(path.join(root,'dev/test-legacy-mechanics.js'));
