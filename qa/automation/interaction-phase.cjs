'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const out=path.join(__dirname,'../evidence/hardening-p5');
fs.mkdirSync(out,{recursive:true});
const results=[];
async function run(browser,viewport){
  const context=await browser.newContext({viewport});
  await context.addInitScript(()=>{Math.random=()=>.48;const original=setInterval;window.setInterval=(fn,ms,...args)=>original(fn,ms===300||ms===450?60000:ms,...args)});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  try{
    await page.goto('http://127.0.0.1:8765/index.html');
    await page.waitForFunction(()=>SaveManager.hasWriter());
    await page.locator('#nameIn').fill('Kiểm thử');
    await page.locator('#rAuto').click();
    await page.locator('#rGo').click();
    if(!await page.locator('#roll').evaluate(el=>el.hidden))await page.locator('#rGo').click();
    await page.waitForFunction(()=>document.querySelector('#roll').hidden);
    await page.locator('#bAuto').click();
    const prior=await page.evaluate(()=>({month:S.m,rev:JSON.parse(localStorage.getItem(SaveManager.key))._saveRevision}));
    await page.locator('#bCult').click();
    const later=await page.evaluate(()=>({month:S.m,save:JSON.parse(localStorage.getItem(SaveManager.key)),ring:document.querySelector('#qiPercent').textContent}));
    assert(later.month>prior.month);
    assert.equal(later.save.m,later.month);
    assert(later.save._saveRevision>prior.rev);
    assert.match(later.ring,/\d+%/);
    results.push({viewport,check:'cultivation state/save/progress',status:'PASS',before:prior.month,after:later.month});
    await page.evaluate(()=>window.scrollTo(0,500));
    await page.locator('#bBag').click();
    await page.waitForFunction(()=>document.documentElement.classList.contains('modal-open'));
    const bagScroll=await page.evaluate(()=>window.scrollY);
    await page.mouse.move(3,3);await page.mouse.wheel(0,500);
    assert.equal(await page.evaluate(()=>window.scrollY),bagScroll);
    assert(await page.locator('#bag').evaluate(el=>el.contains(document.activeElement)));
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>document.querySelector('#bag').hidden);
    assert(!await page.evaluate(()=>document.documentElement.classList.contains('modal-open')));
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'bBag');
    results.push({viewport,check:'bag scroll lock, focus, Escape',status:'PASS',scroll:bagScroll});
    for(const [open,dialog] of [['#openGarden','#gardenDialog'],['#ddOpen','#ddPanel'],['#expandJournal','#journalDialog']]){
      await page.locator(open).click();
      await page.waitForFunction(id=>!document.querySelector(id).hidden,dialog);
      assert(await page.evaluate(()=>document.documentElement.classList.contains('modal-open')));
      await page.keyboard.press('Escape');
      await page.waitForFunction(id=>document.querySelector(id).hidden,dialog);
      results.push({viewport,check:dialog+' open/Escape/scroll lock',status:'PASS'});
    }
    await page.evaluate(()=>fxShow('forage',['Đang khám phá'],{title:'Kết quả thử nghiệm',lines:['Không thay đổi tài nguyên.']}));
    await page.locator('#fxskip').click();
    assert(await page.locator('#fxres').isVisible());
    await page.locator('#fxok').click();
    assert(await page.locator('#fx').evaluate(el=>el.hidden));
    results.push({viewport,check:'cinematic skip and result recovery',status:'PASS'});
    assert.deepEqual(errors,[]);
    await page.screenshot({path:path.join(out,`interaction-${viewport.width}x${viewport.height}.png`)});
  }finally{await context.close()}
}
(async()=>{const browser=await chromium.launch({executablePath});try{for(const viewport of [{width:390,height:844},{width:1440,height:900}])await run(browser,viewport)}finally{await browser.close()};fs.writeFileSync(path.join(out,'interaction-results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results))})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
