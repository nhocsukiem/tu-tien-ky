const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const results=[];
 for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport});const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:52100/index.html');
  if(await page.locator('#roll').isVisible()){
   await page.locator('#nameIn').fill('QA Linh Thảo');await page.locator('#rAuto').click();await page.locator('#rGo').click();
  }
  const seed=async mode=>page.evaluate(mode=>{
   LinhDuoc.sync(S);S.herb=0;S.hqs=0;S.garden.lots=[];delete S.herbGrades;
   if(mode==='single')LinhDuoc.stock(S,'thanh-nguyen',500,2,false,4);
   if(mode==='mixed'){
    LinhDuoc.stock(S,'thanh-nguyen',500,0,false,10);
    LinhDuoc.stock(S,'thanh-nguyen',500,1,false,8);
    LinhDuoc.stock(S,'thanh-nguyen',500,2,false,5);
    LinhDuoc.stock(S,'thanh-nguyen',500,3,false,2);
   }
   if(mode==='legacy'){S.herb=5;S.hqs=6}
   render();save();
  },mode);
  await seed('empty');
  assert.equal(await page.locator('#inv [data-herb-stock]').count(),0);
  await seed('single');
  assert.match(await page.locator('#inv [data-herb-stock]').innerText(),/Thượng phẩm/);
  await seed('mixed');
  assert.match(await page.locator('#inv [data-herb-stock]').innerText(),/4 loại phẩm chất/);
  const toggle=page.locator('.herb-quality-toggle');
  if(viewport.width>600){await toggle.hover();assert.equal(await page.locator('.herb-quality-popover').isVisible(),true)}
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-expanded'),'true');
  assert.equal(await page.locator('.herb-quality-popover').isVisible(),true);
  const box=await page.locator('.herb-quality-popover').boundingBox();
  assert(box.x>=0&&box.x+box.width<=viewport.width,'Popover outside viewport');
  assert.match(await page.locator('.herb-quality-popover').innerText(),/Hạ phẩm\s*×10[\s\S]*Trung phẩm\s*×8[\s\S]*Thượng phẩm\s*×5[\s\S]*Cực phẩm\s*×2/);
  await page.locator('#bBag').click();
  await page.locator('#bagl .storage-item').filter({hasText:'Linh thảo'}).locator('summary').click();
  assert.equal(await page.locator('.herb-quality-breakdown dt').allTextContents().then(a=>a.join(',')),'Hạ phẩm,Trung phẩm,Thượng phẩm,Cực phẩm');
  assert.equal(await page.locator('.herb-quality-breakdown dd').allTextContents().then(a=>a.join(',')),'×10,×8,×5,×2');
  await page.locator('#bCloseBag').click();
  const counts=await page.evaluate(()=>{
   const before={herb:S.herb,hqs:S.hqs},plan=LinhDuoc.planIngredients(S,3);
   if(!LinhDuoc.consumePlan(S,plan))throw Error('Cannot consume');
   addHerb(2,1);LinhDuoc.stock(S,'thanh-nguyen',500,3,false,1);
   render();save();return {before,after:{herb:S.herb,hqs:S.hqs},rows:LinhDuoc.herbQualityRows(S)};
  });
  assert.equal(counts.after.herb,counts.before.herb);
  assert.equal(counts.rows.reduce((n,row)=>n+row.quantity,0),counts.after.herb);
  await page.reload();
  await page.locator('#continueGame').click();
  assert.equal(await page.evaluate(()=>S.herb),counts.after.herb);
  assert.equal(await page.evaluate(()=>LinhDuoc.herbQualityRows(S).reduce((n,row)=>n+row.quantity,0)),counts.after.herb);
  await seed('legacy');await page.reload();await page.locator('#continueGame').click();
  assert.match(await page.locator('#inv [data-herb-stock]').innerText(),/Chưa phân phẩm/);
  const gathering=await page.evaluate(()=>{
   S.herb=0;S.hqs=0;S.garden.lots=[];delete S.herbGrades;
   S.garden.seeds['thanh-nguyen']=1;S.garden.liquid=LinhDuoc.capacity(S);
   if(!LinhDuoc.sow(S,0,'thanh-nguyen'))throw Error('Cannot sow');
   const liquid=S.garden.liquid;
   if(!LinhDuoc.nurture(S,0)||S.garden.liquid>=liquid)throw Error('Cannot accelerate');
   S.garden.plots[0].g=6;
   const harvested=LinhDuoc.harvest(S,0);
   return {harvested,count:S.herb,rows:LinhDuoc.herbQualityRows(S)};
  });
  assert(gathering.harvested&&gathering.count===1&&gathering.rows.length===1&&gathering.rows[0].quantity===1);
  assert.deepEqual(errors,[]);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  assert.equal(overflow,false);
  results.push({viewport,empty:'PASS',single:'PASS',multiple:'PASS',popover:'PASS',bag:'PASS',quantity:'PASS',saveLoad:'PASS',legacy:'PASS',overflow:'PASS',console:'PASS'});
  await page.close();
 }
 console.log(JSON.stringify(results));await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
