'use strict';
// Compares two snapshots. Exact fields must match exactly. Statistical leaves ({n,mean,sd} or {n,p})
// are compared within SIG standard errors (so a different seed or a re-ordered RNG still passes if the
// behavior is the same, while a real behavior change is caught).
const SIG=5;
const isStat=o=>o&&typeof o==='object'&&!Array.isArray(o)&&'n' in o&&('mean' in o||'p' in o)&&Object.keys(o).every(k=>['n','mean','sd','p'].includes(k));
function compare(gold,cur,opts){
  const exact=!!(opts&&opts.exact),diffs=[];
  (function walk(a,b,p){
    if(p==='meta'||p.indexOf('meta.')===0)return;
    if(!exact&&isStat(a)&&isStat(b)){
      let d,tol;
      if('p' in a){const pb=(a.p*a.n+b.p*b.n)/(a.n+b.n);tol=SIG*Math.sqrt(Math.max(pb*(1-pb),1e-12)*(1/a.n+1/b.n))+1e-9;d=Math.abs(a.p-b.p)}
      else{tol=SIG*Math.sqrt(a.sd*a.sd/a.n+b.sd*b.sd/b.n)+1e-9;d=Math.abs(a.mean-b.mean)}
      if(d>tol)diffs.push({path:p,gold:a,cur:b,tol});
      return;
    }
    if(a&&b&&typeof a==='object'&&typeof b==='object'){
      for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
        if(!(k in a)||!(k in b)){diffs.push({path:(p?p+'.':'')+k,gold:k in a?'present':'missing',cur:k in b?'present':'missing'});continue}
        walk(a[k],b[k],p?p+'.'+k:k);
      }
      return;
    }
    if(a!==b)diffs.push({path:p,gold:a,cur:b});
  })(gold,cur,'');
  return diffs;
}
module.exports={compare,SIG};
