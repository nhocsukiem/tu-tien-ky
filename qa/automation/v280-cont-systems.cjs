'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {play,initial,desktop,results,returnToFoundation}=require('./v280-final-qc-player.cjs');
const out=process.env.V280_QC_EVIDENCE;if(!out)throw Error('Set isolated evidence directory');
fs.mkdirSync(out,{recursive:true});
const fixture=(id,state={})=>({id,assisted:true,state:{qi:300,m:300,paused:true,herb:100,stone:100,pill:20,heal:20,evT:1000000,pT:1000000,...state}});
async function settleBatch(ui){
 const deadline=Date.now()+30000;
 while(Date.now()<deadline){
  if(await ui.visible('#fxok'))await ui.click('#fxok');
  if(await ui.visible('#ev'))await ui.events();
  if(await ui.visible('#eventResultClose'))await ui.click('#eventResultClose');
  if(await ui.at('#batchDialog').getAttribute('data-phase')==='finished'){
   const ranges=await ui.at('#batchLog > li').evaluateAll(rows=>rows.map(row=>row.firstElementChild?.textContent));
   let previous=0;for(const range of ranges){const found=range.match(/([\d.]+)–([\d.]+)/);if(found){const start=Number(found[1].replaceAll('.','')),end=Number(found[2].replaceAll('.',''));assert.equal(start,previous+1);assert(end>=start);previous=end}}
   ui.actions.push('Contiguous month ranges '+JSON.stringify(ranges));
   ui.actions.push('Batch summary '+await ui.at('#batchProgress').innerText()+' '+await ui.at('#batchTotals').innerText());await ui.click('#batchEnd');return;
  }
  if(await ui.visible('#batchNext')&&await ui.at('#batchNext').isEnabled())await ui.click('#batchNext');
  await ui.page.waitForTimeout(50);
 }
 throw Error('Batch did not finish within 30 seconds');
}
async function main(){for(const [kind,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});const original=browser.newContext.bind(browser);
 browser.newContext=async opts=>{const ctx=await original(opts);await ctx.addInitScript(()=>{const interval=setInterval;window.setInterval=(fn,ms,...args)=>interval(fn,Math.min(ms,20),...args)});return ctx};
 const run=async(id,covers,data,fn)=>{if(process.env.V280_ONLY&&!id.includes(process.env.V280_ONLY))return;await play(browser,kind+'-'+id,desktop,data,fn);const row=results.at(-1);row.covers=covers;fs.writeFileSync(path.join(out,'systems-results.json'),JSON.stringify(results,null,2));console.log(row.status,row.name,row.error?.split('\n')[0]||'')};
 try{
 await run('failure-accounting',['TC-009','TC-055'],fixture('failure',{qi:1200,bdp:{0:1},hurt:0,hm:0,life:120}),async ui=>{
  const {page,at,click,shot,actions}=ui;await page.evaluate(()=>{Math.random=()=>.99;EventEngine.setEnabled(false)});
  const chance=await at('#trialChance').innerText().catch(()=>at('#bBreak').innerText());
  await click('#trialPrepare');await click('#scStart');await click('[data-sc-speed="5"]');await page.waitForFunction(()=>S.seclusion?.breakthrough?.resolved);
  const before=await page.evaluate(()=>({m:S.m,qi:S.qi,pill:S.bdp[0],fails:S.fails||0,life:S.life}));await click('#scAttempt');
  const after=await page.evaluate(()=>({m:S.m,qi:S.qi,pill:S.bdp[0]||0,fails:S.fails,hurt:S.hurt,life:S.life}));
  assert.equal(after.pill,before.pill-1);assert.equal(after.m,before.m+60);assert.equal(after.life,before.life);assert.equal(after.qi,Math.floor(before.qi*.7));assert.equal(after.fails,before.fails+1);assert(after.hurt>0);
  assert.match(await at('#scOutcome').innerText(),/thất bại/);actions.push(JSON.stringify({before,after,chance}));await shot('failed-attempt');
 });
 await run('batch-six-and-reload-two',['TC-039','TC-040','TC-041'],fixture('exploration',{realm:1,qi:100,life:2000}),async ui=>{
  const {page,at,click,shot,actions}=ui;await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.99});
  await click('#shortcutExplore');await at('#expeditionCount').selectOption('1');let m=await page.evaluate(()=>S.m);await click('#bExp');if(await ui.visible('#fxok'))await click('#fxok');assert((await page.evaluate(()=>S.m))>m);
  for(let batch=0;batch<6;batch++){
   if(!await ui.visible('#exploreDialog'))await click('#shortcutExplore');await at('#expeditionCount').selectOption('10');m=await page.evaluate(()=>S.m);await click('#bExp');
   await settleBatch(ui);assert((await page.evaluate(()=>S.m))>m);actions.push('Completed actual x10 exploration batch '+(batch+1));
  }
  if(!await ui.visible('#exploreDialog'))await click('#shortcutExplore');await at('#expeditionCount').selectOption('10');await click('#bExp');
  await page.waitForFunction(()=>S.batchPending?.done===1);await click('#batchNext');
  await page.waitForFunction(()=>S.batchPending?.done===2,{timeout:20000});const before=await page.evaluate(()=>({m:S.m,stone:S.stone,herb:S.herb}));await page.reload({waitUntil:'load'});await click('#continueGame');
  await page.waitForFunction(()=>S.log.some(row=>/2\/10.*đã dừng khi tải lại/.test(row.t)));
  const after=await page.evaluate(()=>({m:S.m,stone:S.stone,herb:S.herb}));assert.deepEqual(after,before);await shot('two-of-ten-reload-notice');
 });
 for(let realm=0;realm<9;realm++)await run('realm-play-'+realm,realm===3?['TC-096']:realm>=4?['TC-098','TC-097']:['TC-097'],fixture('realm-play-'+realm,{realm,qi:1,m:360,life:100000,insightRealm:realm}),async ui=>{
  const {page,at,click,shot,actions}=ui;await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.99});
  await click('#shortcutGarden');assert.equal(await at('.plot:not(:disabled)').count(),Math.min(6,2+Math.floor(realm/2)));await click('#closeGarden');
  await click('#shortcutStats');assert((await at('#statsRealm').innerText()).length>0);await click('#closeStats');
  await click('#bYear');await at('#scDuration').selectOption('1');const m=await page.evaluate(()=>S.m);await click('#scStart');await page.waitForFunction(()=>S.seclusion?.paused);assert.equal(await page.evaluate(()=>S.m),m+1);
  await click('#scExit');if(await ui.visible('#scClose'))await click('#scClose');await click('#saveNow');
  await page.reload({waitUntil:'load'});await click('#continueGame');assert.equal(await page.evaluate(()=>S.realm),realm);actions.push('Imported realm '+realm+' remained playable through garden, stats, one month of seclusion and refresh.');await shot('realm-playable');
 });
 await run('higher-abode',['TC-097'],fixture('abode',{realm:6,qi:1,life:8000}),async ui=>{
  const {at,page,click}=ui;await click('#openWorld');await at('#worldLocations').getByRole('button',{name:'Chọn vị trí Đài Quan Tinh',exact:true}).click();await click('#worldBack');await click('#bYear');assert.match(await at('#scCaveRank').innerText(),/Thiên/);assert.match(await at('#scCaveName').innerText(),/Quan Tinh/);
 });
 await run('paths-rate-and-cost',['TC-052','TC-053','TC-071'],fixture('path-quotes',{realm:2,qi:10000,life:500}),async ui=>{
  const {page,at,click,actions,shot}=ui;await page.evaluate(()=>EventEngine.setEnabled(false));await click('#shortcutStats');const rate=await at('#statsRate').innerText();await click('#closeStats');
  await click('#shortcutDaoNghiep');await click('[data-dn-action="path"][data-id="magic"]');await click('#closeDaoNghiep');await click('#shortcutStats');assert.notEqual(await at('#statsRate').innerText(),rate);await click('#closeStats');await click('#shortcutDaoNghiep');await click('[data-dn-tab="artifacts"]');
  const off=await page.evaluate(()=>DaoNghiep.refineChance(S,'phi-kiem'));const offText=await at('#daoNghiepBody').innerText();
  await click('[data-dn-tab="paths"]');await click('[data-dn-action="path"][data-id="sword"]');await click('#cfy');await click('[data-dn-tab="artifacts"]');const on=await page.evaluate(()=>DaoNghiep.refineChance(S,'phi-kiem'));assert(on>off);assert.notEqual(await at('#daoNghiepBody').innerText(),offText);actions.push(JSON.stringify({swordRecipeOffPath:off,swordRecipeMatchingPath:on}));await shot('matching-path');
 });
 for(const dao of ['sword','body','magic','pill'])await run('long-path-'+dao,['TC-027','TC-067','TC-068'],fixture('long-'+dao,{realm:8,qi:1,m:3600,life:100000,daoNghiep:{v:1,...initial.daoNghiep,path:dao}}),async ui=>{
  const {page,at,click,actions,shot}=ui;await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.99;const interval=setInterval;window.setInterval=(fn,_ms,...args)=>interval(fn,2,...args)});
  const months=dao==='magic'?1536:252;await click('#bYear');await at('#scDuration').selectOption('custom');await at('#scCustomMonths').fill(String(months));
  const before=await page.evaluate(()=>({m:S.m,qi:S.qi,now:performance.now()}));await click('#scStart');await click('[data-sc-speed="5"]');
  await page.waitForFunction(()=>S.seclusion?.paused,null,{timeout:180000});const after=await page.evaluate(()=>({m:S.m,qi:S.qi,months:S.seclusion.months,now:performance.now()}));assert.equal(after.m-before.m,months);assert.equal(after.months,months);assert(after.qi>before.qi);actions.push(JSON.stringify({dao,before,after,mode:'imported state; accelerated native timers; selected no-encounter outcome'}));await shot('long-seclusion');
 });
 }finally{await browser.close()}
}fs.writeFileSync(path.join(out,'systems-results.json'),JSON.stringify(results,null,2));process.exitCode=results.some(row=>row.status==='FAIL')?1:0}
main().catch(error=>{console.error(error);process.exitCode=1});
