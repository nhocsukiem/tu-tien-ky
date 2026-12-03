const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('fs');
const mode=process.argv[2]||'before';
fs.mkdirSync('.qa-art-artifacts',{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:52100/index.html');
 if(await page.locator('#roll').isVisible()){
  await page.locator('#nameIn').fill('QA Mỹ thuật');await page.locator('#rAuto').click();await page.locator('#rGo').click();
 }
 await page.locator('#openGarden').click();
 await page.locator('.garden-detail button.main').click();
 if(mode==='after'){
  await page.evaluate(()=>document.querySelectorAll('#fxart *').forEach(el=>el.getAnimations().forEach(a=>a.pause())));
  for(const [i,time] of [500,1450,2450,3400].entries()){
   await page.evaluate(time=>document.querySelectorAll('#fxart *').forEach(el=>el.getAnimations().forEach(a=>a.currentTime=time)),time);
   await page.locator('#fxart').screenshot({path:`.qa-art-artifacts/${mode}-planting-frame-${i}.png`});
  }
 }else await page.waitForTimeout(1450);
 await page.locator('#fx').screenshot({path:`.qa-art-artifacts/${mode}-planting-motion.png`});
 await page.locator('#fxres').waitFor({state:'visible'});
 await page.locator('#fx').screenshot({path:`.qa-art-artifacts/${mode}-planting-result.png`});
 console.log(JSON.stringify({mode,errors,fxText:await page.locator('#fxres').innerText()}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
