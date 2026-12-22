'use strict';
const {chromium,webkit}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const base=process.env.V272_LIVE==='1'?'https://tu-tien-ky-omega.vercel.app/':'http://127.0.0.1:8765/';
const evidence=path.join(root,'qa/evidence/v272-release');
fs.mkdirSync(evidence,{recursive:true});
const fixture=fs.readFileSync(path.join(root,'qa/fixtures/v272-final/FX-05-breakthrough-fail.json'),'utf8');
const unsupportedWorld=fs.readFileSync(path.join(root,'qa/fixtures/v272-final/FX-26-world-v999.json'));
const results=[];
const lum=s=>{const c=(s.match(/[\d.]+/g)||[]).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};

async function check(name,launch){
  const browser=await launch();
  const context=await browser.newContext({viewport:{width:320,height:568},acceptDownloads:true});
  await context.addInitScript(raw=>{
    localStorage.setItem('thamuyen_analytics_choice','declined');
    if(!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',raw);
  },fixture);
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
    await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
    await page.waitForFunction(()=>typeof SeclusionUI!=='undefined'&&SaveManager.hasWriter());
    const priorSave=await page.evaluate(()=>[localStorage.getItem('tutien_save_v2'),localStorage.getItem('tutien_save_v2_recovery_backup')]);
    await page.locator('#importSave').setInputFiles({name:'FX-26-world-v999.json',mimeType:'application/json',buffer:unsupportedWorld});
    await page.waitForFunction(()=>document.querySelector('#saveRecoveryStatus').textContent.includes('Thiên Địa'));
    assert.match(await page.locator('#saveRecoveryStatus').textContent(),/Phiên bản Thiên Địa chưa được hỗ trợ/);
    assert.deepEqual(await page.evaluate(()=>[localStorage.getItem('tutien_save_v2'),localStorage.getItem('tutien_save_v2_recovery_backup')]),priorSave);
    await page.evaluate(()=>{if(ScreenManager.current()==='start')document.getElementById('continueGame').click();stopAuto();S.paused=true;S.bdp={};S.pillGrades={};applyTheme('light');SeclusionUI.prepare()});
    assert.equal(await page.locator('#scStart').isDisabled(),true);
    const reason=await page.locator('#scBlockReason').textContent();
    assert.match(reason,/Thiếu|Chưa đủ/);
    assert.equal(await page.locator('#scBlockReason').isVisible(),true);
    const blocks=await page.evaluate(()=>({reason:document.querySelector('#scBlockReason').getBoundingClientRect().toJSON(),button:document.querySelector('#scStart').getBoundingClientRect().toJSON(),cursor:getComputedStyle(document.querySelector('#scStart')).cursor,background:getComputedStyle(document.querySelector('#scStart')).backgroundColor}));
    assert.ok(blocks.reason.bottom<=blocks.button.top+2&&blocks.reason.top>=0,JSON.stringify(blocks));
    assert.equal(blocks.cursor,'not-allowed');
    await page.screenshot({path:path.join(evidence,`${name}-320-disabled-light.png`)});
    await page.evaluate(()=>{
      SeclusionUI.close();S.qi=11;S.seclusion=Seclusion.fresh();
      const entered=Seclusion.enter(S,{mode:'normal',limitMonths:3,stop:{full:false,lowLife:true,pillOut:false,toxicity:true,injury:true,breakthrough:true},speed:1,_confirmed:true});
      if(!entered)throw Error('Seclusion.enter failed');
      SeclusionUI.open();
      if(!EventEngine.trigger(S,'quan',null,'ee_seclusion_v27_unexpected'))throw Error('target event did not trigger');
      render();SeclusionUI.render();
    });
    const button=page.locator('#scEventChoices button').first();
    assert.equal(await button.isVisible(),true);
    const odds=async()=>button.evaluate(el=>{
      const bg=getComputedStyle(el).backgroundColor;
      return ['.choice-benefit','.choice-risk'].map(q=>({selector:q,color:getComputedStyle(el.querySelector(q)).color,background:bg}));
    });
    const before=await page.evaluate(()=>({log:S.log.length,qi:S.qi}));
    await page.evaluate(()=>{Math.random=()=>0});
    const oddsRatios={};
    for(const state of ['default','hover','focus']){
      if(state==='hover')await button.hover();
      if(state==='focus')await button.focus();
      const colors=await odds();
      oddsRatios[state]=colors.map(color=>({selector:color.selector,ratio:ratio(color.color,color.background)}));
      for(const color of oddsRatios[state])assert.ok(color.ratio>=4.5,`${state}: ${JSON.stringify(color)}`);
    }
    await button.evaluate(el=>{el.disabled=true});
    oddsRatios.disabled=(await odds()).map(color=>({selector:color.selector,ratio:ratio(color.color,color.background)}));
    for(const color of oddsRatios.disabled)assert.ok(color.ratio>=4.5,`disabled: ${JSON.stringify(color)}`);
    await button.evaluate(el=>{el.disabled=false});
    const box=await button.boundingBox();
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
    await page.mouse.down();
    oddsRatios.active=(await odds()).map(color=>({selector:color.selector,ratio:ratio(color.color,color.background)}));
    for(const color of oddsRatios.active)assert.ok(color.ratio>=4.5,`active: ${JSON.stringify(color)}`);
    await page.screenshot({path:path.join(evidence,`${name}-320-event-light.png`)});
    await page.mouse.up();
    const after=await page.evaluate(()=>({log:S.log.length,qi:S.qi,entries:S.log.slice(0,3).map(x=>x.t)}));
    assert.equal(after.log-before.log,1,JSON.stringify(after));
    assert.ok(after.qi>before.qi,JSON.stringify(after));
    await page.evaluate(()=>{document.querySelector('#eventResultClose')?.click();if(S.seclusion?.active)SeclusionUI.open()});
    const speeds=[];
    for(const value of [1,2,5]){
      await page.locator(`[data-sc-speed="${value}"]`).click();
      const selected=await page.locator('[data-sc-speed][aria-pressed="true"]').count();
      const visual=await page.locator(`[data-sc-speed="${value}"]`).evaluate(el=>({border:getComputedStyle(el).borderColor,background:getComputedStyle(el).backgroundColor,mark:getComputedStyle(el,'::before').content}));
      const other=await page.locator(`[data-sc-speed="${value===1?2:1}"]`).evaluate(el=>getComputedStyle(el).backgroundColor);
      assert.equal(selected,1);assert.match(visual.mark,/✓/);assert.notEqual(visual.background,other);speeds.push({value,visual});
    }
    await page.screenshot({path:path.join(evidence,`${name}-320-speed-light.png`)});
    assert.deepEqual(errors,[]);
    results.push({browser:name,environment:base,viewport:'320x568',status:'PASS',reason,blocks,oddsRatios,event:{before,after},speeds});
  }catch(e){results.push({browser:name,environment:base,status:'FAIL',error:e.stack||e.message,errors});process.exitCode=1}
  await browser.close();
}
(async()=>{
  for(const [name,launch] of [['chromium',()=>chromium.launch({headless:true})],['webkit',()=>webkit.launch({headless:true})],['chrome',()=>chromium.launch({headless:true,channel:'chrome'})],['edge',()=>chromium.launch({headless:true,channel:'msedge'})]]){
    await check(name,launch).catch(e=>{results.push({browser:name,status:'BLOCKED',error:e.message});process.exitCode=1});
  }
  fs.writeFileSync(path.join(evidence,`quality-${process.env.V272_LIVE==='1'?'staging':'local'}.json`),JSON.stringify(results,null,2));
  console.log(JSON.stringify(results.map(x=>({browser:x.browser,status:x.status,error:x.error?.slice(0,400)})),null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
