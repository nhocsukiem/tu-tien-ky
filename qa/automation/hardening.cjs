'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const base='http://127.0.0.1:8765/index.html';
const out=path.join(__dirname,'../evidence/hardening');
fs.mkdirSync(out,{recursive:true});
const key='tutien_save_v2';
const results=[];
async function testContext(browser,viewport){
  const context=await browser.newContext({viewport});
  await context.addInitScript(()=>{
    Math.random=()=>.48;
    const interval=window.setInterval;
    window.setInterval=(fn,ms,...args)=>interval(fn,ms===300||ms===450?60000:ms,...args);
  });
  return context;
}
async function snapshot(page){return page.evaluate(key=>{
  const raw=JSON.parse(localStorage.getItem(key));
  return {m:raw.m,qi:raw.qi,herb:raw.herb,revision:raw._saveRevision,paused:raw.paused};
},key)}
async function start(page){
  await page.goto(base,{waitUntil:'load'});
  await page.locator('#nameIn').fill('Hardening QA');
  await page.locator('#rAuto').click();
  await page.locator('#rGo').click();
  await page.locator('#bAuto').click();
}
async function run(browser,width,height){
  const label=`${width}x${height}`;
  const context=await testContext(browser,{width,height});
  const errors=[];
  context.on('page',page=>page.on('pageerror',error=>errors.push(String(error))));
  try{
    const a=await context.newPage();await start(a);
    const b=await context.newPage();await b.goto(base);await b.locator('#continueGame').click();
    const before=await snapshot(a);
    await a.locator('#bCult').click();
    const afterA=await snapshot(a);
    assert.ok(afterA.qi>before.qi);
    await b.locator('#saveConflict').waitFor({state:'visible'});
    const conflictLayout=await b.evaluate(()=>{
      const r=document.querySelector('.save-conflict-card').getBoundingClientRect();
      return {x:r.x,y:r.y,width:r.width,height:r.height,viewportWidth:innerWidth,viewportHeight:innerHeight,
        horizontalOverflow:document.scrollingElement.scrollWidth>innerWidth};
    });
    assert.equal(conflictLayout.horizontalOverflow,false);
    assert.ok(conflictLayout.x>=0&&conflictLayout.x+conflictLayout.width<=width);
    await b.keyboard.press('Tab');
    assert.equal(await b.evaluate(()=>document.activeElement.id),'reloadLatestSave');
    await b.screenshot({path:path.join(out,`conflict-${label}.png`)});
    const staleBefore=await snapshot(b);
    await b.evaluate(()=>document.querySelector('#bPlant').click());
    const staleAfter=await snapshot(b);
    assert.deepEqual(staleAfter,staleBefore);
    await b.locator('#reloadLatestSave').click();
    await b.locator('#continueGame').click();
    assert.equal(await b.evaluate(()=>S.qi),afterA.qi);
    await b.locator('#bPlant').click();
    const afterB=await snapshot(b);
    assert.equal(afterB.qi,afterA.qi);
    assert.ok(afterB.herb>before.herb);
    await a.locator('#saveConflict').waitFor({state:'visible'});
    await a.close();
    const c=await context.newPage();await c.goto(base);await c.locator('#continueGame').click();
    const restored=await snapshot(c);
    assert.equal(restored.qi,afterA.qi);
    assert.equal(restored.herb,afterB.herb);
    assert.deepEqual(errors,[]);
    await c.screenshot({path:path.join(out,`restored-${label}.png`)});
    results.push({case:`multi-tab ${label}`,status:'PASS',before,afterA,staleAfter,afterB,restored,conflictLayout,errors});
  }catch(error){results.push({case:`multi-tab ${label}`,status:'FAIL',error:String(error.stack||error)});throw error}
  finally{await context.close()}
}
async function rapid(browser){
  const context=await testContext(browser,{width:390,height:844});
  try{
    const page=await context.newPage();await start(page);
    const before=await snapshot(page);
    await page.evaluate(()=>{for(let i=0;i<30;i++)document.querySelector('#bCult').click()});
    const after=await snapshot(page);
    const runtime=await page.evaluate(()=>({m:S.m,qi:S.qi,rev:S._saveRevision}));
    assert.equal(after.m-before.m,30);
    assert.equal(after.revision-before.revision,30);
    assert.equal(after.m,runtime.m);
    assert.equal(after.qi,runtime.qi);
    await page.locator('#bCult').dblclick();
    const doubleAfter=await snapshot(page);
    assert.equal(doubleAfter.m-after.m,2);
    assert.equal(doubleAfter.revision-after.revision,2);
    results.push({case:'rapid cultivation 390x844',status:'PASS',before,after,doubleAfter,runtime});
  }catch(error){results.push({case:'rapid cultivation 390x844',status:'FAIL',error:String(error.stack||error)});throw error}
  finally{await context.close()}
}
async function backgroundTimer(browser){
  const context=await testContext(browser,{width:1280,height:800});
  try{
    const a=await context.newPage();await start(a);
    const b=await context.newPage();await b.goto(base);await b.locator('#continueGame').click();
    await b.locator('#bAuto').click();
    assert.equal(await b.evaluate(()=>auto!==null),true);
    await b.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await a.evaluate(()=>{
      const latest=SaveManager.read(sane);
      SaveManager.write(latest);
    });
    await b.locator('#saveConflict').waitFor({state:'visible'});
    const before=await snapshot(a);
    await b.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:false});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await a.waitForTimeout(1800);
    const after=await snapshot(a);
    assert.deepEqual(after,before);
    assert.equal(await b.evaluate(()=>auto),null);
    results.push({case:'background stale auto timer',status:'PASS',before,after});
  }catch(error){results.push({case:'background stale auto timer',status:'FAIL',error:String(error.stack||error)});throw error}
  finally{await context.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath});
  try{await run(browser,1280,800);await run(browser,390,844);await rapid(browser);await backgroundTimer(browser)}
  finally{await browser.close();fs.writeFileSync(path.join(out,'hardening.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))}
})().catch(error=>{console.error(error.stack||error);process.exitCode=1});
