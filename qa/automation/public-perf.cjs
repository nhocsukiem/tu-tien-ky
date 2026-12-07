'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.env.QA_ROOT;if(!root)throw Error('QA_ROOT required');
const out=path.join(root,'qa/evidence/public/logs/public-perf.json');
const url='https://nhocsukiem.github.io/tu-tien-ky/';
(async()=>{
  const browser=await chromium.launch({headless:true});
  const ctx=await browser.newContext({viewport:{width:390,height:844}});
  const page=await ctx.newPage();
  const errors=[],failedRequests=[],httpErrors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  page.on('requestfailed',r=>failedRequests.push({url:r.url(),error:r.failure()?.errorText}));
  page.on('response',r=>{if(r.status()>=400)httpErrors.push({status:r.status(),url:r.url()})});
  const measure=()=>page.evaluate(()=>{
    const n=performance.getEntriesByType('navigation')[0];
    const resources=performance.getEntriesByType('resource');
    return{loadMs:n?.loadEventEnd,domContentLoadedMs:n?.domContentLoadedEventEnd,
      resources:resources.length,transferBytes:resources.reduce((s,r)=>s+r.transferSize,0),
      decodedBytes:resources.reduce((s,r)=>s+r.decodedBodySize,0),domNodes:document.querySelectorAll('*').length,
      jsHeap:performance.memory?.usedJSHeapSize??null};
  });
  try{
    await page.goto(url,{waitUntil:'load'});
    const cold=await measure();
    await page.reload({waitUntil:'load'});
    const warm=await measure();
    await page.locator('#nameIn').fill('Perf QA');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    await page.locator('#bAuto').click();
    const before=await measure();
    const start=Date.now();
    for(let i=0;i<50;i++){await page.locator('#openWorld').click();await page.locator('#worldBack').click()}
    for(let i=0;i<20;i++){await page.locator('#bBag').click();await page.locator('#bCloseBag').click()}
    const after=await measure();
    const result={url,viewport:'390x844',cold,warm,before,after,interactions:{worldRoundTrips:50,bagOpenClose:20,durationMs:Date.now()-start},errors,failedRequests,httpErrors};
    fs.writeFileSync(out,JSON.stringify(result,null,2));
    console.log(JSON.stringify(result));
    assert.deepEqual(errors,[]);assert.deepEqual(failedRequests,[]);assert.deepEqual(httpErrors,[]);
    assert.ok(after.domNodes<before.domNodes*1.2,'DOM node count grew >20%');
  }finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
