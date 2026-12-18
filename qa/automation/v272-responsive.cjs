'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const staticBundle=require('./static-bundle-route.cjs');
const out=path.resolve(__dirname,'../evidence/v272-local');
const url=process.env.V272_TEST_URL||staticBundle.host+'/';
const widths=[[320,568],[360,640],[375,667],[390,844],[412,915],[768,1024],[1366,768],[1920,1080]];
const state={root:'Chân linh căn',m:192,qi:1200,stone:10,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2};
const results=[];
(async()=>{
  for(const [engine,type] of [['chromium',chromium],['webkit',webkit]].filter(([engine])=>!process.env.V272_ENGINE||process.env.V272_ENGINE===engine)){
    const browser=await type.launch({headless:true});
    for(const [width,height] of widths.filter(([width])=>!process.env.V272_WIDTHS||process.env.V272_WIDTHS.split(',').includes(String(width)))){
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      if(!process.env.V272_TEST_URL)await staticBundle.install(context);
      await context.addInitScript(value=>{
        localStorage.setItem('tutien_save_v2',JSON.stringify(value));
        localStorage.setItem('thamuyen_analytics_choice','declined');
      },state);
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('requestfailed',request=>errors.push(request.url()+': '+request.failure()?.errorText));
      try{
        const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});
        if(response.status()!==200)throw Error('HTTP '+response.status());
        await page.waitForFunction(()=>ScreenManager.current()==='cultivation'||!document.getElementById('continueGame').hidden);
        if(await page.evaluate(()=>ScreenManager.current()!=='cultivation'))await page.locator('#continueGame').click();
        await page.locator('#bYear').click();
        await page.locator('#scAdvanced summary').click();
        await page.evaluate(()=>applyTheme('light'));
        const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,actionVisible:(()=>{const rect=document.getElementById('scStart').getBoundingClientRect();return rect.width>=44&&rect.height>=30})(),actionPosition:getComputedStyle(document.getElementById('scStart')).position}));
        if(layout.overflow>1||!layout.actionVisible||(width<=700&&layout.actionPosition!=='fixed')||errors.length)throw Error(JSON.stringify({layout,errors}));
        if(width===320||width===1920)await page.screenshot({path:path.join(out,`${engine}-responsive-${width}.png`)});
        results.push({engine,width,height,status:'PASS',layout});
      }catch(error){results.push({engine,width,height,status:'FAIL',error:error.message,errors})}
      await context.close();
    }
    await browser.close();
  }
  fs.writeFileSync(path.join(out,'responsive-results.json'),JSON.stringify(results,null,2));
  console.log(JSON.stringify({pass:results.filter(item=>item.status==='PASS').length,fail:results.filter(item=>item.status==='FAIL')}));
  if(results.some(item=>item.status==='FAIL'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
