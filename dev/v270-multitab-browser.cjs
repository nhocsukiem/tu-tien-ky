'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const url=process.env.QA_BASE_URL||'http://127.0.0.1:8765/index.html';
const output=path.resolve(__dirname,'../qa/evidence/v270-release/multitab.json');

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath});
  const rows=[];
  try{
    for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
      const context=await browser.newContext({viewport}),errors=[];
      context.on('page',page=>page.on('pageerror',error=>errors.push(error.message)));
      try{
        const owner=await context.newPage();
        await owner.goto(url);
        await owner.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
        await owner.locator('#rAuto').click();
        await owner.locator('#nameIn').fill('Single writer QA');
        await owner.locator('#rGo').click();
        const saved=await owner.evaluate(()=>{
          stopAuto();S.paused=true;S.qi=77;save();
          return {qi:S.qi,revision:JSON.parse(localStorage.getItem(SaveManager.key))._saveRevision};
        });
        const stale=await context.newPage();
        await stale.goto(url);
        await stale.locator('#saveConflict').waitFor({state:'visible'});
        const blocked=await stale.evaluate(()=>{
          try{SaveManager.write(S);return 'WRITTEN'}catch(error){return error.code}
        });
        assert.equal(blocked,'SAVE_LOCKED');
        assert.equal(await owner.evaluate(()=>SaveManager.hasWriter()),true);
        await owner.close();
        await stale.locator('#reloadLatestSave').click();
        await stale.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
        if(await stale.locator('#continueGame').isVisible())await stale.locator('#continueGame').click();
        const recovered=await stale.evaluate(()=>({qi:S.qi,revision:JSON.parse(localStorage.getItem(SaveManager.key))._saveRevision}));
        assert.equal(recovered.qi,saved.qi);
        assert.ok(recovered.revision>=saved.revision);
        assert.deepEqual(errors,[]);
        rows.push({viewport,blocked,saved,recovered,errors:0});
      }finally{await context.close()}
    }
  }finally{await browser.close()}
  fs.writeFileSync(output,JSON.stringify({status:'PASS',rows},null,2));
  console.log(JSON.stringify({status:'PASS',rows}));
})().catch(error=>{console.error(error);process.exitCode=1});
