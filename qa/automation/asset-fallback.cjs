'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const out=path.join(__dirname,'../evidence/hardening-p5');
(async()=>{
  const browser=await chromium.launch({executablePath}),rows=[];
  try{for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
    const context=await browser.newContext({viewport});
    await context.addInitScript(()=>{Math.random=()=>.48;const original=setInterval;window.setInterval=(fn,ms,...args)=>original(fn,ms===300||ms===450?60000:ms,...args)});
    await context.route('**/img/cinema/jade-cauldron-awakening.gif',route=>route.abort());
    await context.route('**/img/world/coc-tu-linh.webp',route=>route.abort());
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
    try{
      await page.goto('http://127.0.0.1:8765/index.html');await page.waitForFunction(()=>SaveManager.hasWriter());
      await page.locator('#nameIn').fill('Asset QA');await page.locator('#rAuto').click();await page.locator('#rGo').click();
      if(!await page.locator('#roll').evaluate(el=>el.hidden))await page.locator('#rGo').click();
      await page.waitForFunction(()=>document.querySelector('#roll').hidden);
      await page.locator('#bAuto').click();
      await page.locator('#ddOpen').click();
      await page.waitForFunction(()=>document.querySelector('#ddRoomMotion').hidden);
      assert(await page.locator('.dd-room-poster').evaluate(el=>el.naturalWidth>0));
      assert(await page.locator('#ddClose').isVisible());
      rows.push({viewport,check:'missing GIF uses poster; dialog remains actionable',status:'PASS'});
      await page.locator('#ddClose').click();
      await page.locator('#openWorld').click();
      await page.locator('#worldLocations button').first().click();
      await page.waitForFunction(()=>document.querySelector('#worldPlaceImage').hidden);
      assert(await page.locator('.world-place-visual').evaluate(el=>el.classList.contains('asset-unavailable')));
      assert(await page.locator('#worldMapBack').isVisible());
      await page.screenshot({path:path.join(out,`asset-fallback-${viewport.width}x${viewport.height}.png`)});
      rows.push({viewport,check:'missing place image keeps navigation/action',status:'PASS'});
      assert.deepEqual(errors,[]);
    }finally{await context.close()}
  }}finally{await browser.close();fs.writeFileSync(path.join(out,'asset-fallback.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows))}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
