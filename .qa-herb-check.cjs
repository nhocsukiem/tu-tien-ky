const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('fs');
fs.mkdirSync('.qa-herb-artifacts',{recursive:true});
const mode=process.argv[2]||'before';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:52100/index.html');
 if(await page.locator('#roll').isVisible()){
  await page.locator('#nameIn').fill('QA Linh Thảo');
  await page.locator('#rAuto').click();
  await page.locator('#rGo').click();
 }
 await page.evaluate(()=>{
  S.herb=0;S.hqs=0;S.garden.lots=[];
  LinhDuoc.stock(S,'thanh-nguyen',500,0,false,10);
  LinhDuoc.stock(S,'thanh-nguyen',500,1,false,8);
  LinhDuoc.stock(S,'thanh-nguyen',500,2,false,5);
  LinhDuoc.stock(S,'thanh-nguyen',500,3,false,2);
  render();save();
 });
 await page.locator('.inventory-panel').screenshot({path:`.qa-herb-artifacts/${mode}-desktop.png`});
 if(mode==='after'){
  await page.evaluate(()=>document.documentElement.dataset.theme='light');
  await page.locator('.inventory-panel').screenshot({path:`.qa-herb-artifacts/${mode}-desktop-light.png`});
  await page.evaluate(()=>document.documentElement.dataset.theme='dark');
  await page.locator('.herb-quality-toggle').click();
  await page.locator('.inventory-panel').screenshot({path:`.qa-herb-artifacts/${mode}-tooltip-desktop.png`});
 }
 await page.locator('#bBag').click();
 await page.locator('#bagl .storage-item').filter({hasText:'Linh thảo'}).locator('summary').click();
 await page.locator('#bag .card').screenshot({path:`.qa-herb-artifacts/${mode}-bag.png`});
 await page.locator('#bCloseBag').click();
 await page.setViewportSize({width:390,height:844});
 await page.locator('.inventory-panel').screenshot({path:`.qa-herb-artifacts/${mode}-mobile.png`});
 if(mode==='after'){
  await page.locator('.herb-quality-toggle').click();
  await page.locator('.inventory-panel').screenshot({path:`.qa-herb-artifacts/${mode}-tooltip-mobile.png`});
 }
 console.log(JSON.stringify({mode,errors,inventory:await page.locator('#inv').innerText(),bag:await page.locator('#bagl').innerText()}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
