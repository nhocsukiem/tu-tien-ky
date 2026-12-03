const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const assert=require('node:assert/strict');
const fs=require('fs');fs.mkdirSync('.qa-art-artifacts',{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const results=[];
 for(const viewport of [{width:1440,height:900},{width:390,height:844}])for(const theme of ['dark','light']){
  const context=await browser.newContext({viewport,reducedMotion:'no-preference'}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:52100/index.html');
  if(await page.locator('#roll').isVisible()){
   await page.locator('#nameIn').fill('QA Linh Điền');await page.locator('#rAuto').click();await page.locator('#rGo').click();
  }
  await page.evaluate(()=>{stopAuto();S.paused=true;S.ev=null;EventEngine.clearPending(S)});
  await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);
  await page.locator('#openGarden').click();
  await page.locator('.garden-detail button.main').click();
  assert.equal(await page.locator('.garden[data-action=sowing] .cin-seed').count(),1);
  assert.equal(await page.locator('.garden[data-action=sowing] .cin-fill').count(),1);
  await page.locator('#fxskip').click();
  assert.match(await page.locator('#fxres').innerText(),/Gieo hạt[\s\S]*Thanh Nguyên Thảo[\s\S]*Đã gieo hạt vào ô 1[\s\S]*Tiếp tục/);
  assert.equal(await page.locator('#fxim').isVisible(),true);
  await page.locator('#fxres').screenshot({path:`.qa-art-artifacts/after-result-${theme}-${viewport.width}.png`});
  const bounds=await page.locator('#fxres').boundingBox();
  assert(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=viewport.width&&bounds.y+bounds.height<=viewport.height,'Result outside viewport');
  await page.locator('#fxok').click();
  assert.equal(await page.locator('#fx').isVisible(),false);
  const beforeCare=await page.evaluate(()=>({g:S.garden.plots[0].g,liquid:S.garden.liquid}));
  await page.locator('.garden-actions button').first().click();
  await page.locator('#fxskip').click();
  assert.match(await page.locator('#fxres').innerText(),/Dưỡng linh thảo[\s\S]*Thanh Nguyên Thảo[\s\S]*linh dịch/);
  await page.locator('#fxok').click();
  const afterCare=await page.evaluate(()=>({g:S.garden.plots[0].g,liquid:S.garden.liquid}));
  assert(afterCare.g>beforeCare.g&&afterCare.liquid<beforeCare.liquid);
  await page.evaluate(()=>{S.garden.plots[0].g=6;drawGarden()});
  await page.locator('.garden-actions button.main').click();
  await page.locator('#fxskip').click();
  assert.match(await page.locator('#fxres').innerText(),/Thu hoạch[\s\S]*Thanh Nguyên Thảo[\s\S]*phẩm/);
  await page.locator('#fxok').click();
  const crop=await page.evaluate(()=>({herb:S.herb,lots:S.garden.lots.reduce((n,l)=>n+l.n,0)}));
  assert(crop.herb>=1&&crop.lots>=1);
  await page.locator('#closeGarden').click();await page.reload();await page.locator('#continueGame').click();
  const restored=await page.evaluate(()=>({herb:S.herb,lots:S.garden.lots.reduce((n,l)=>n+l.n,0)}));
  assert.deepEqual(restored,crop);
  assert.deepEqual(errors,[]);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  results.push({viewport,theme,sowing:'PASS',nurturing:'PASS',harvesting:'PASS',result:'PASS',saveLoad:'PASS',overflow:'PASS',console:'PASS'});
  await context.close();
 }
 console.log(JSON.stringify(results));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
