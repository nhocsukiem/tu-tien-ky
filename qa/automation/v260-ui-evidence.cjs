'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');

const stage=process.argv[2];
if(!['before','after'].includes(stage))throw Error('Usage: node v260-ui-evidence.cjs before|after');
const root=path.resolve(__dirname,'../..');
const siteRoot=process.env.QA_SITE_ROOT||root;
const target=path.join(root,'qa/evidence/v260-ui',stage);
fs.mkdirSync(target,{recursive:true});
const url=pathToFileURL(path.join(siteRoot,'index.html')).href;

(async()=>{
  const browser=await chromium.launch({executablePath});
  const results=[];
  try{
    for(const [label,width,height] of [['desktop',1440,900],['mobile',390,844]]){
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      await page.goto(url);
      const shot=async(name,selector)=>{
        const file=path.join(target,`${label}-${name}.png`);
        const locator=selector?page.locator(selector):page;
        await locator.screenshot({path:file,animations:'disabled',timeout:10000});
        results.push(path.relative(root,file));
      };
      await shot('character-creation','#roll');
      await page.locator('#rAuto').click();
      await page.locator('#nameIn').fill('Lữ Khách');
      await page.locator('#rGo').click();
      await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;save()});
      await shot('main');
      await page.evaluate(()=>document.documentElement.dataset.theme='light');
      await shot('main-light');
      await page.evaluate(()=>document.documentElement.dataset.theme='dark');
      const activities=page.locator('#secondaryActivities');
      if(await activities.count())await activities.evaluate(el=>el.open=true);
      for(const [name,selector] of [
        ['character-statistics','.profile'],['seclusion','#cultivationPanel'],
        ['breakthrough','#trialPanel'],['dao-foundation','#daoCoPanel'],
        ['inventory-preview','.inventory-panel'],['activity-log','.layout-grid .journal'],
        ['exploration','#explorePanel'],['farming-preview','#nurturePanel'],
        ['alchemy-preview','#alchemyPanel']])await shot(name,selector);
      await page.locator('#gameSettings summary').click();await shot('settings','#gameSettings');
      await page.locator('#gameSettings summary').click();
      await page.locator('#bBag').click();await shot('inventory-dialog','#bag');
      await page.locator('#bCloseBag').click();
      await page.locator('#ddOpen').click();await shot('alchemy-dialog','#ddPanel');
      await page.locator('#ddClose').click();
      await page.locator('#openGarden').click();await shot('spiritual-farming','#gardenDialog');
      await page.locator('#closeGarden').click();
      await page.locator('#openWorld').click();await shot('world-map','#worldScreen');
      await page.getByRole('button',{name:'Chọn vị trí Cốc Tụ Linh',exact:true}).click();
      await shot('location-details','#worldScreen');
      await page.evaluate(()=>{S.ee.queue=['ee_world_coctu_spring_anomaly'];Math.random=()=>0.1});
      await page.getByRole('button',{name:'Khảo sát linh tuyền tại Cốc Tụ Linh'}).click();
      await shot('event-dialog','#ev');
      await page.locator('#evO button').first().click();
      await page.locator('#worldBack').click();
      await page.evaluate(()=>{S.evT=1e9;S.pT=1e9;S.qi=0;render()});
      await page.locator('#bYear').click();
      await shot('seclusion-active','#cultivationPanel');
      await page.evaluate(()=>{S.seclusion.active=false;die('Thọ nguyên cạn kiệt.');render()});
      await page.locator('#fx').waitFor({state:'visible'});
      await shot('reincarnation','#fx');
      await context.close();
      if(errors.length)throw Error(`${label}: ${errors.join('; ')}`);
    }
    fs.writeFileSync(path.join(target,'manifest.json'),JSON.stringify(results,null,2));
    console.log(`${stage}: ${results.length} screenshots`);
  }finally{await browser.close()}
})().catch(error=>{console.error(error.stack||error);process.exitCode=1});
