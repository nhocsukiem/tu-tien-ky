'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.env.QA_ROOT;if(!root)throw Error('QA_ROOT required');
const out=path.join(root,'qa/evidence/public');
(async()=>{
  const browser=await chromium.launch({headless:true});
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try{
    const page=await ctx.newPage();
    await page.goto('https://nhocsukiem.github.io/tu-tien-ky/',{waitUntil:'load'});
    await page.locator('#nameIn').fill('Touch QA');
    await page.locator('#rAuto').tap();
    await page.locator('#rGo').tap();
    await page.locator('#bAuto').tap();
    const started=await page.locator('#roll').isHidden();
    await page.locator('#openWorld').tap();
    await page.getByRole('button',{name:'Chọn vị trí Sơn Môn trên bản đồ'}).tap();
    const portrait=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,location:JSON.parse(localStorage.getItem('tutien_save_v2')).world.currentLocationId}));
    await page.screenshot({path:path.join(out,'mobile/touch-world-390x844.png')});
    await page.setViewportSize({width:844,height:390});
    const landscape=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,height:innerHeight}));
    await page.screenshot({path:path.join(out,'mobile/touch-world-landscape-844x390.png')});
    const result={started,portrait,landscape};
    fs.writeFileSync(path.join(out,'logs/public-touch.json'),JSON.stringify(result,null,2));
    console.log(JSON.stringify(result));
    assert.ok(started);
    assert.equal(portrait.location,'location:sonmon');
    assert.ok(portrait.scrollWidth<=portrait.width&&landscape.scrollWidth<=landscape.width);
  }finally{await ctx.close();await browser.close()}
})().catch(e=>{console.error(e.stack||e);process.exitCode=1});
