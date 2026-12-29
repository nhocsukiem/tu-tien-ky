const {chromium}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path');
const out=process.env.V280_QC_EVIDENCE||'qa/evidence/v280-cont-native-zoom';fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:false,...(process.env.V280_NATIVE_CHANNEL?{channel:process.env.V280_NATIVE_CHANNEL}:{})});
 const context=await browser.newContext({viewport:null});const page=await context.newPage();
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'load'});
 if(await page.locator('#analyticsConsent').isVisible())await page.locator('#declineAnalyticsConsent').click();
 if(await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();
 const state={...JSON.parse(fs.readFileSync('qa/fixtures/final/generated-v272.save','utf8')),name:'QA Native Zoom',paused:true};
 await page.locator('#importSave').setInputFiles({name:'zoom.save',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(state))});await page.locator('#continueGame').click();
 await page.evaluate(title=>document.title=title,process.env.V280_NATIVE_TITLE||'Thâm Uyên — QA native zoom');
 let prior='';const rows=[];
 for(let i=0;i<(Number(process.env.V280_NATIVE_ITERATIONS)||300);i++){
  const row=await page.evaluate(()=>({dpr:devicePixelRatio,width:innerWidth,height:innerHeight,outerWidth,outerHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,dialogs:[...document.querySelectorAll('[role=dialog]:not([hidden])')].map(el=>el.id),focus:document.activeElement?.id,title:document.title}));
  const key=JSON.stringify([row.dpr,row.width,row.height,row.dialogs,row.focus]);
  if(key!==prior){prior=key;rows.push({...row,at:new Date().toISOString()});await page.screenshot({path:path.join(out,'view-'+rows.length+'-dpr-'+String(row.dpr).replace('.','_')+'.png')});fs.writeFileSync(path.join(out,'native-zoom-observations.json'),JSON.stringify(rows,null,2))}
  if(fs.existsSync(path.join(out,'stop')))break;
  await page.waitForTimeout(1000);
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
