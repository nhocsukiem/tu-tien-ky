// Native browser default page zoom, selected through Chrome Settings. No viewport or CSS zoom emulation.
const {chromium}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=process.env.V280_QC_EVIDENCE||'qa/evidence/v280-cont-true-zoom';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const ctx=await chromium.launchPersistentContext(path.resolve('../v280-true-zoom-profile'),{headless:false,viewport:null});
 const rows=[];
 try{
  const settings=await ctx.newPage();await settings.goto('chrome://settings/appearance');
  await settings.locator('#zoomLevel').waitFor();
  const app=await ctx.newPage();await app.goto('http://127.0.0.1:8765/',{waitUntil:'load'});
  if(await app.locator('#analyticsConsent').isVisible())await app.locator('#declineAnalyticsConsent').click();
  if(await app.locator('#changelogDialog').isVisible())await app.locator('#continueFromChangelog').click();
  const state={...JSON.parse(fs.readFileSync('qa/fixtures/final/generated-v272.save','utf8')),name:'QA True Zoom',paused:true};
  await app.locator('#importSave').setInputFiles({name:'zoom.save',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(state))});
  if(await app.locator('#cf').isVisible())await app.locator('#cfy').click();await app.locator('#continueGame').click();
  for(const zoom of ['1','1.25','1.5','2']){
   await settings.bringToFront();await settings.locator('#zoomLevel').selectOption(zoom);await settings.screenshot({path:path.join(out,'browser-setting-'+zoom+'.png')});
   await app.bringToFront();await app.reload({waitUntil:'load'});await app.locator('#continueGame').click();
   const actual=await app.evaluate(()=>({dpr:devicePixelRatio,width:innerWidth,outerWidth}));assert(Math.abs(actual.dpr-Number(zoom))<.02,JSON.stringify({zoom,actual}));
   for(const theme of ['light','dark']){
    await app.locator('#openSettings').click();await app.locator('#themeChoice').selectOption(theme);await app.locator('#closeSettings').click();
    async function audit(screen){
     const result=await app.evaluate(()=>({dpr:devicePixelRatio,width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,broken:[...document.querySelectorAll('img')].filter(im=>im.getClientRects().length&&im.complete&&im.currentSrc&&!im.naturalWidth).map(im=>im.currentSrc)}));
     const row={browser:'chromium',zoom:Number(zoom),method:'Chrome Settings > Appearance > Page zoom',theme,screen,...result,status:result.overflow||result.broken.length?'FAIL':'PASS'};rows.push(row);fs.writeFileSync(path.join(out,'true-zoom-results.json'),JSON.stringify(rows,null,2));assert.equal(row.status,'PASS',JSON.stringify(row));await app.screenshot({path:path.join(out,zoom+'-'+theme+'-'+screen+'.png')});
    }
    await audit('main');
    for(const [open,panel] of [['#openSettings','#settingsDialog'],['#bBag','#bag'],['#shortcutAlchemy','#ddPanel'],['#shortcutGarden','#gardenDialog'],['#shortcutStats','#statsDialog']]){
     await app.locator(open).click();await audit(panel.slice(1));await app.keyboard.press('Escape');
    }
    await app.locator('#shortcutDaoNghiep').click();for(const tab of ['techniques','paths','artifacts','core']){await app.locator('[data-dn-tab="'+tab+'"]').click();await audit('dao-'+tab)}await app.keyboard.press('Escape');
    await app.locator('#bYear').click();await audit('seclusion');await app.locator('#scClose').click();
   }
  }
 }finally{await ctx.close()}
 console.log(JSON.stringify({status:'PASS',checks:rows.length,method:'Native persistent Chromium browser page zoom set through its Settings UI.'}));
})().catch(e=>{console.error(e);process.exitCode=1});
