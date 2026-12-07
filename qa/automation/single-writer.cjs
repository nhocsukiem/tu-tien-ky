'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const url='http://127.0.0.1:8765/index.html';
const key='tutien_save_v2';
const out=path.resolve(__dirname,process.env.QA_SINGLE_WRITER_DIR||'../evidence/hardening-p5');
fs.mkdirSync(out,{recursive:true});
const rows=[];
const read=page=>page.evaluate(key=>{const s=JSON.parse(localStorage.getItem(key));return{s:s&&{m:s.m,qi:s.qi,herb:s.herb,rev:s._saveRevision},owner:SaveManager.hasWriter()}},key);
async function newGame(page){
  await page.goto(url);
  await page.waitForFunction(()=>SaveManager.hasWriter());
  await page.locator('#nameIn').fill('Writer QA');
  await page.locator('#rAuto').click();
  await page.locator('#rGo').click();
  await page.locator('#bAuto').click();
}
async function caseRun(browser,viewport){
  const context=await browser.newContext({viewport});
  await context.addInitScript(()=>{
    Math.random=()=>.48;
    const original=window.setInterval;
    window.setInterval=(fn,ms,...args)=>original(fn,ms===300||ms===450?60000:ms,...args);
  });
  const errors=[];
  context.on('page',p=>p.on('pageerror',e=>errors.push(String(e))));
  const label=`${viewport.width}x${viewport.height}`;
  try{
    const a=await context.newPage();await newGame(a);
    const b=await context.newPage();await b.goto(url);
    await b.locator('#saveConflict').waitFor({state:'visible'});
    assert.equal(await b.evaluate(()=>SaveManager.hasWriter()),false);
    const before=await read(a);
    const simultaneous=await Promise.all([a.evaluate(()=>{try{SaveManager.write(S);return'ok'}catch(e){return e.code}}),
      b.evaluate(()=>{try{SaveManager.write(S);return'ok'}catch(e){return e.code}})]);
    assert.deepEqual(simultaneous,['ok','SAVE_LOCKED']);
    assert.equal((await read(a)).s.rev,before.s.rev+1);
    await b.screenshot({path:path.join(out,`writer-wait-${label}.png`)});
    await b.locator('#reloadLatestSave').click();
    await a.locator('#saveConflict').waitFor({state:'visible'});
    await b.waitForFunction(()=>SaveManager.hasWriter());
    await b.locator('#continueGame').click();
    await b.locator('#bPlant').click();
    const afterB=await read(b);
    assert.ok(afterB.s.herb>before.s.herb);
    await a.locator('#reloadLatestSave').click();
    await b.locator('#saveConflict').waitFor({state:'visible'});
    await a.waitForFunction(()=>SaveManager.hasWriter());
    await a.locator('#continueGame').click();
    await a.locator('#bCult').click();
    const afterA=await read(a);
    assert.equal(afterA.s.herb,afterB.s.herb);
    assert.ok(afterA.s.qi>afterB.s.qi);
    const c=await context.newPage();await c.goto(url);
    await c.locator('#saveConflict').waitFor({state:'visible'});
    await a.close();
    await c.locator('#reloadLatestSave').click();
    await c.waitForFunction(()=>SaveManager.hasWriter());
    await c.locator('#continueGame').click();
    const restored=await read(c);
    assert.equal(restored.s.qi,afterA.s.qi);
    assert.equal(restored.s.herb,afterA.s.herb);
    const popupPromise=c.waitForEvent('popup');
    await c.evaluate(url=>window.open(url,'writer-popup','width=500,height=600'),url);
    const popup=await popupPromise;
    await popup.locator('#saveConflict').waitFor({state:'visible'});
    await popup.close();
    await c.reload();
    await c.waitForFunction(()=>SaveManager.hasWriter());
    await c.locator('#continueGame').click();
    const afterReload=(await read(c)).s;
    assert.deepEqual({m:afterReload.m,qi:afterReload.qi,herb:afterReload.herb},
      {m:restored.s.m,qi:restored.s.qi,herb:restored.s.herb});
    assert.equal(afterReload.rev,restored.s.rev+1);
    await c.screenshot({path:path.join(out,`writer-restored-${label}.png`)});
    assert.deepEqual(errors,[]);
    rows.push({case:`single-writer ${label}`,status:'PASS',before,simultaneous,afterB,afterA,restored,popup:'blocked',reload:'restored',errors});
  }catch(e){rows.push({case:`single-writer ${label}`,status:'FAIL',error:String(e.stack||e)});throw e}
  finally{await context.close()}
}
async function unavailable(browser){
  const context=await browser.newContext();
  await context.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined,configurable:true}));
  try{
    const page=await context.newPage();await page.goto(url);
    await page.locator('#saveConflict').waitFor({state:'visible'});
    assert.equal(await page.evaluate(()=>SaveManager.hasWriter()),false);
    assert.equal(await page.locator('#reloadLatestSave').isDisabled(),true);
    assert.equal(await page.evaluate(()=>localStorage.getItem(SaveManager.key)),null);
    rows.push({case:'Web Locks unavailable',status:'PASS',result:'writes blocked safely'});
  }finally{await context.close()}
}
(async()=>{
  const browser=await chromium.launch({executablePath});
  try{await caseRun(browser,{width:1280,height:800});await caseRun(browser,{width:390,height:844});await unavailable(browser)}
  finally{await browser.close();fs.writeFileSync(path.join(out,'single-writer.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows))}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
