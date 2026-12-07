'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const stage=process.argv[2]||'before';
const out=path.join(__dirname,'../evidence/hardening-p5/ui-'+stage);
fs.mkdirSync(out,{recursive:true});
const url='http://127.0.0.1:8765/index.html';
const selectors=['#roll .entry-talents','#rAuto','#rGo','.entry-page','.profile','.profile-hero','.profile .stat','#bCult','#bYear','#bPlant','#openGarden','#ddOpen','#bag .card','#bagl','#gardenDialog .garden-shell','#ddPanel .dd-shell','#worldHero','#worldPlaceView','#worldActionList'];
const rows=[];
async function record(page,label,viewport){
  const metrics=await page.evaluate(selectors=>{
    const result={scrollY:window.scrollY,scrollHeight:document.scrollingElement.scrollHeight,scrollWidth:document.scrollingElement.scrollWidth,viewport:{width:innerWidth,height:innerHeight},rects:{}};
    for(const selector of selectors){const el=document.querySelector(selector);if(!el||el.hidden)continue;
      const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
      result.rects[selector]={x:rect.x,y:rect.y,width:rect.width,height:rect.height,padding:style.padding,margin:style.margin,gap:style.gap,minHeight:style.minHeight,overflowY:style.overflowY};
    }return result;
  },selectors);
  await page.screenshot({path:path.join(out,`${label}-${viewport.width}x${viewport.height}.png`),fullPage:false});
  rows.push({stage,label,viewport,metrics});
}
async function run(browser,viewport){
  const context=await browser.newContext({viewport});
  await context.addInitScript(()=>{
    Math.random=()=>.48;
    const original=window.setInterval;
    window.setInterval=(fn,ms,...args)=>original(fn,ms===300||ms===450?60000:ms,...args);
  });
  const page=await context.newPage(),errors=[],failedRequests=[];
  page.on('pageerror',error=>errors.push(String(error)));
  page.on('requestfailed',request=>failedRequests.push({url:request.url(),reason:request.failure()?.errorText}));
  try{
    await page.goto(url);await page.waitForFunction(()=>SaveManager.hasWriter());
    await page.waitForLoadState('networkidle');
    if(failedRequests.length)throw Error('Failed requests: '+JSON.stringify(failedRequests));
    if(!await page.evaluate(()=>[...document.styleSheets].some(sheet=>sheet.href?.endsWith('/css/world.css'))))throw Error('world.css was not loaded');
    await record(page,'entry-unrolled',viewport);
    await page.locator('#nameIn').fill('Layout QA');
    await page.locator('#rAuto').click();
    await record(page,'entry-rolled',viewport);
    await page.waitForTimeout(600);
    await page.evaluate(()=>{window.__qaGoClicks=0;document.querySelector('#rGo').addEventListener('click',()=>window.__qaGoClicks++)});
    await page.locator('#rGo').click();
    rows.push({stage,label:'entry-go-first-click',viewport,clicks:await page.evaluate(()=>window.__qaGoClicks)});
    if(await page.evaluate(()=>window.__qaGoClicks===0))await page.locator('#rGo').click();
    await page.waitForFunction(()=>document.querySelector('#roll').hidden,null,{timeout:2000});
    await page.locator('#bAuto').click();
    await record(page,'cultivation',viewport);
    await page.evaluate(()=>window.scrollTo(0,500));
    await page.locator('#bBag').click();
    const bagBefore=await page.evaluate(()=>window.scrollY);
    await record(page,'bag',viewport);
    const card=await page.locator('#bag .card').boundingBox();
    await page.mouse.move(card.x+card.width/2,card.y+card.height/2);
    await page.mouse.wheel(0,500);
    const bagAfter=await page.evaluate(()=>window.scrollY);
    rows.push({stage,label:'bag-wheel',viewport,before:bagBefore,after:bagAfter,delta:bagAfter-bagBefore});
    await page.locator('#bCloseBag').click();
    await page.locator('#openGarden').click();await record(page,'garden',viewport);
    await page.locator('#closeGarden').click();
    await page.locator('#ddOpen').click();await record(page,'alchemy',viewport);
    await page.locator('#ddClose').click();
    await page.locator('#openWorld').click();await record(page,'world-map',viewport);
    const first=page.locator('#worldLocations button').first();
    if(await first.count()){await first.click();await record(page,'world-place',viewport)}
    rows.push({stage,label:'errors',viewport,errors,failedRequests});
  }catch(e){
    const state=await page.evaluate(()=>{const g=document.querySelector('#rGo'),r=g.getBoundingClientRect();return {goClicks:window.__qaGoClicks,goRect:r.toJSON(),hit:document.elementFromPoint(r.x+r.width/2,Math.min(innerHeight-10,r.y+r.height/2))?.outerHTML.slice(0,120),rollScroll:document.querySelector('#roll').scrollTop,goHandler:String(g.onclick).slice(0,80),rollHidden:document.querySelector('#roll').hidden,rolling:S.rolling,rolled:S.rolled,goDisabled:g.disabled,cfHidden:document.querySelector('#cf').hidden,conflictHidden:document.querySelector('#saveConflict').hidden,screen:ScreenManager.current(),mainHidden:document.querySelector('main').hidden,mainInert:document.querySelector('main').inert,fxHidden:document.querySelector('#fx').hidden,bodyClass:document.documentElement.className,autoRect:document.querySelector('#bAuto').getBoundingClientRect().toJSON()}}).catch(()=>null);
    await page.screenshot({path:path.join(out,`capture-error-${viewport.width}x${viewport.height}.png`)}).catch(()=>{});
    rows.push({stage,label:'capture-error',viewport,error:String(e.stack||e),state});throw e}
  finally{await context.close()}
}
(async()=>{const browser=await chromium.launch({executablePath});try{
  for(const viewport of [{width:320,height:568},{width:390,height:844},{width:1440,height:900}])await run(browser,viewport);
}finally{await browser.close();fs.writeFileSync(path.join(out,'metrics.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows.filter(r=>r.label==='bag-wheel'||r.label==='capture-error'||r.label==='errors')))}})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
