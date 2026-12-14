'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const root=path.resolve(__dirname,'../..');
const output=path.join(root,'qa/evidence/v260-ui/density-after');
fs.mkdirSync(output,{recursive:true});
const url=process.env.QA_BASE_URL||'http://127.0.0.1:8765/index.html';
(async()=>{
  const browser=await chromium.launch({executablePath});
  const files=[];
  try{
    for(const [size,width,height] of [['desktop',1440,900],['mobile',390,844]]){
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      await page.goto(url);
      await page.locator('#rAuto').click();
      await page.locator('#nameIn').fill('Lữ Khách');
      await page.locator('#rGo').click();
      await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;save()});
      const shot=async(name,selector)=>{const file=path.join(output,`${size}-${name}.png`);await (selector?page.locator(selector):page).screenshot({path:file,animations:'disabled'});files.push(path.relative(root,file))};
      await shot('main');
      await page.evaluate(()=>document.documentElement.dataset.theme='light');await shot('main-light');
      await page.evaluate(()=>document.documentElement.dataset.theme='dark');
      await page.locator('#bYear').click();await page.evaluate(()=>stopAuto());await shot('seclusion-active','#cultivationPanel');
      await page.locator('#bYear').click();
      await page.evaluate(()=>{S.qi=need();S.bdp[0]=1;render()});await shot('breakthrough','#cultivationPanel');
      await page.evaluate(()=>{S.qi=0;S.bdp[0]=0;render()});
      await page.locator('#shortcutStats').click();await shot('character-statistics','#statsDialog');await page.locator('#closeStats').click();
      await page.locator('#shortcutBag').click();await shot('inventory','#bag');await page.locator('#bCloseBag').click();
      await page.locator('#shortcutJournal').click();await shot('activity-log','#journalDialog');await page.locator('#closeJournal').click();
      await page.locator('#shortcutAlchemy').click();await shot('alchemy','#ddPanel');await page.locator('#ddClose').click();
      await page.locator('#shortcutGarden').click();await shot('spiritual-farming','#gardenDialog');await page.locator('#closeGarden').click();
      await page.locator('#shortcutExplore').click();await shot('exploration','#exploreDialog');await page.locator('#closeExplore').click();
      await page.locator('#openSettings').click();await shot('settings','#settingsDialog');await page.locator('#closeSettings').click();
      await page.locator('#openWorld').click();await shot('world-map','#worldScreen');
      await context.close();
      if(errors.length)throw Error(`${size}: ${errors.join('; ')}`);
    }
    fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify(files,null,2));
    console.log(`${files.length} screenshots`);
  }finally{await browser.close()}
})().catch(error=>{console.error(error.stack||error);process.exitCode=1});
