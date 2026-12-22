'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const host='https://tu-tien-ky-omega.vercel.app';
const fixture=path.resolve(root,'qa/fixtures/v272-final/FX-20-seclusion-v.json');
const validFixture=path.resolve(root,'qa/fixtures/v272-final/FX-01-valid-v271.json');
const initial={root:'Chân linh căn',m:192,qi:11,stone:7,life:120,realm:0,log:[],name:'An',paused:true,gen:2};

(async()=>{
  for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
    const browser=await engine.launch({headless:true});
    const context=await browser.newContext({acceptDownloads:true});
    const active=JSON.stringify(initial),backup=JSON.stringify({...initial,name:'Recovery'});
    await context.addInitScript(([a,b])=>{
      if(!localStorage.getItem('thamuyen_analytics_choice'))localStorage.setItem('thamuyen_analytics_choice','declined');
      if(!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',a);
      if(!localStorage.getItem('tutien_save_v2_recovery_backup'))localStorage.setItem('tutien_save_v2_recovery_backup',b);
    },[active,backup]);
    await context.route(host+'/**',route=>{
      const u=new URL(route.request().url());
      const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
      if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
      const mime={'.html':'text/html','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
      return route.fulfill({status:200,contentType:mime,body:fs.readFileSync(file)});
    });
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    try{
      await page.goto(host+'/',{waitUntil:'load'});
      for(let i=0;i<2;i++){
        await page.locator('#importSave').setInputFiles({name:path.basename(fixture),mimeType:'application/json',buffer:fs.readFileSync(fixture)});
        await page.waitForFunction(()=>document.querySelector('#saveRecoveryStatus').textContent.includes('Bế quan'),undefined,{timeout:5000})
          .catch(async e=>{throw new Error(e.message+'; status='+await page.locator('#saveRecoveryStatus').textContent()+
            '; fileTextMethod='+await page.evaluate(()=>typeof File.prototype.text)+
            '; errors='+errors.join('|'))});
        const slots=await page.evaluate(()=>[localStorage.getItem('tutien_save_v2'),localStorage.getItem('tutien_save_v2_recovery_backup')]);
        assert.deepEqual(slots,[active,backup]);
      }
      await page.screenshot({path:path.join(root,`qa/evidence/v272-local/${name}-invalid-import.png`)});
      await page.locator('#importSave').setInputFiles({name:path.basename(validFixture),mimeType:'application/json',buffer:fs.readFileSync(validFixture)});
      await page.locator('#cfy').click();
      await page.waitForFunction(()=>document.querySelector('#saveRecoveryStatus').textContent.includes('Đã nhập'));
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2')).name),
        JSON.parse(fs.readFileSync(validFixture,'utf8')).name);
      assert.equal(await page.evaluate(()=>localStorage.getItem('tutien_save_v2_recovery_backup')),active);
      await page.locator('#restoreBackup').click();
      await page.locator('#cfy').click();
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tutien_save_v2')).name),'An');
      await page.reload({waitUntil:'load'});
      assert.equal(await page.evaluate(()=>SaveManager.read(sane)?.name),'An');
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({engine:name,status:'PASS',repeatedInvalidImports:2,activeUnchanged:true,backupUnchanged:true,validHistoricalImport:true,backupRecovery:true,refreshReadable:true}));
    }catch(e){console.error(name,e);process.exitCode=1}
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
