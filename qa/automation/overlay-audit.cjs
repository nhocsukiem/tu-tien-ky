'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const out=path.join(__dirname,'../evidence/hardening-p5');
const ids=['saveConflict','cf','bag','journalDialog','fx','gardenDialog','tribu','ev','batchDialog','ddPanel'];
(async()=>{const browser=await chromium.launch({executablePath}),rows=[];
  try{for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
    const context=await browser.newContext({viewport});
    await context.addInitScript(()=>{Math.random=()=>.48;const original=setInterval;window.setInterval=(fn,ms,...args)=>original(fn,ms===300||ms===450?60000:ms,...args)});
    const page=await context.newPage();
    try{
      await page.goto('http://127.0.0.1:8765/index.html');await page.waitForFunction(()=>SaveManager.hasWriter());
      await page.locator('#nameIn').fill('Modal QA');await page.locator('#rAuto').click();await page.locator('#rGo').click();
      if(!await page.locator('#roll').evaluate(el=>el.hidden))await page.locator('#rGo').click();
      await page.waitForFunction(()=>document.querySelector('#roll').hidden);await page.locator('#bAuto').click();
      for(const id of ids){
        await page.evaluate(id=>{document.querySelector('#'+id).hidden=false;syncDialogs()},id);
        const open=await page.evaluate(id=>({locked:document.documentElement.classList.contains('modal-open'),inert:document.querySelector('main').inert,focus:document.querySelector('#'+id).contains(document.activeElement)}),id);
        assert.deepEqual(open,{locked:true,inert:true,focus:true},id);
        await page.evaluate(id=>{document.querySelector('#'+id).hidden=true;syncDialogs()},id);
        assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('modal-open')),false,id);
        rows.push({viewport,id,status:'PASS',open});
      }
    }finally{await context.close()}
  }}finally{await browser.close();fs.writeFileSync(path.join(out,'overlay-audit.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify({pass:rows.length,rows}))}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
