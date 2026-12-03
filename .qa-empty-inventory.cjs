const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const assert=require('node:assert/strict');
const fs=require('fs');fs.mkdirSync('.qa-empty-inventory',{recursive:true});
const mode=process.argv[2]||'before';
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
const results=[];
for(const viewport of [{width:1440,height:900},{width:390,height:844}])for(const theme of ['dark','light']){
 const page=await browser.newPage({viewport}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:52100/index.html');
 if(await page.locator('#roll').isVisible()){
  await page.locator('#nameIn').fill('QA Hành trang');await page.locator('#rAuto').click();await page.locator('#rGo').click();
 }
 await page.evaluate(theme=>{stopAuto();S.paused=true;S.ev=null;EventEngine.clearPending(S);S.stone=0;S.herb=0;S.hqs=0;S.pill=0;S.heal=0;S.bdp={};document.documentElement.dataset.theme=theme;render()},theme);
 const panel=page.locator('.inventory-panel'),empty=page.locator('#emptyInventory'),bag=page.locator('#bBag');
 assert.equal(await page.title(),'Tu Tiên Ký');assert.equal(await empty.isVisible(),true);
 await panel.screenshot({path:`.qa-empty-inventory/${mode}-empty-${theme}-${viewport.width}.png`});
 const emptyBox=await empty.boundingBox(),bagBox=await bag.boundingBox(),panelBox=await panel.boundingBox();
 await bag.click();assert.equal(await page.locator('#bag').isVisible(),true);await page.locator('#bCloseBag').click();
 await page.evaluate(()=>{S.stone=2;S.herb=1;S.hqs=0;render()});
 assert.equal(await empty.isVisible(),false);
 await panel.screenshot({path:`.qa-empty-inventory/${mode}-filled-${theme}-${viewport.width}.png`});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 results.push({viewport,theme,emptyHeight:Math.round(panelBox.height),emptyBottom:Math.round(emptyBox.y+emptyBox.height),bagTop:Math.round(bagBox.y),filledHeight:Math.round((await panel.boundingBox()).height),bag:'PASS',overflow:'PASS',errors});
 await page.close();
}
console.log(JSON.stringify(results));await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
