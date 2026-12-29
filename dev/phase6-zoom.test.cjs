'use strict';
const {seedGameplayPreferences}=require('./gameplay-browser-fixture.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const root=path.resolve(__dirname,'..');
const url=process.env.QA_BASE_URL||'file:///'+path.join(root,'index.html').replace(/\\/g,'/').replace(/ /g,'%20');
const evidenceDir=process.env.QA_EVIDENCE_DIR?path.join(path.resolve(process.env.QA_EVIDENCE_DIR),'phase6-zoom'):path.join(os.tmpdir(),'tham-uyen-test-evidence','phase6-zoom');
fs.mkdirSync(evidenceDir,{recursive:true});
test('200% effective browser viewport keeps Dao Co controls and breakthrough accessible',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    for(const [width,height] of [[1920,1080],[1366,768],[1024,812]]){
      // Chromium headless cannot change the toolbar zoom; half-sized CSS viewport with 2x DPR
      // exercises the same responsive breakpoints and produces a physical-size screenshot.
      const page=await browser.newPage({viewport:{width:Math.round(width/2),height:Math.round(height/2)},deviceScaleFactor:2,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',error=>errors.push(error.stack));
      await seedGameplayPreferences(page);
      await page.goto(url);
      await page.evaluate(()=>{
        S.rolling=false;S.paused=true;S.life=5000;S.realm=0;S.qi=need()*.8;
        S.evT=1e9;S.pT=1e9;ScreenManager.navigate('cultivation',{force:true});render();
      });
      await page.locator('#daoCoToggle').click();
      const metrics=await page.evaluate(()=>({horizontal:document.documentElement.scrollWidth-innerWidth,
        viewport:innerWidth,
        stats:[...document.querySelectorAll('#daoCoStats .dao-co-stat')].map(el=>el.getBoundingClientRect().width),
        offenders:[...document.querySelectorAll('body *')].map(el=>({el,r:el.getBoundingClientRect()}))
          .filter(({r})=>r.width&&r.right>innerWidth+1).sort((a,b)=>b.r.right-a.r.right).slice(0,8)
          .map(({el,r})=>({tag:el.tagName,id:el.id,className:typeof el.className==='string'?el.className:'',right:Math.round(r.right)}))}));
      assert.equal(metrics.viewport,Math.round(width/2));
      assert.ok(metrics.horizontal<=1,`horizontal overflow at ${width}: ${metrics.horizontal}; ${JSON.stringify(metrics.offenders)}`);
      assert.ok(metrics.stats.every(x=>x>60),'stat cards should retain readable width');
      assert.equal(await page.locator('.dao-co-actions button').count(),4);
      await page.locator('#daoCoPanel').scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(evidenceDir,`phase6-zoom-${width}.png`)});
      await page.locator('#trialPanel').scrollIntoViewIfNeeded();
      assert.equal(await page.locator('#trialPanel').isVisible(),true);
      assert.deepEqual(errors,[]);
      await page.close();
    }
  }finally{await browser.close()}
});
