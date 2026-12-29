'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {play,initial,desktop,results}=require('./v280-final-qc-player.cjs');
const out=process.env.V280_QC_EVIDENCE;if(!out)throw Error('Set isolated evidence directory');fs.mkdirSync(out,{recursive:true});
const fixture=(id,state={})=>({id,assisted:true,state:{realm:0,qi:300,m:300,life:100000,paused:true,herb:100,stone:100,pill:20,heal:20,evT:1000000,pT:1000000,...state}});
async function quiet(page){await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.99})}
async function closeRoom(ui){if(await ui.visible('#scClose'))await ui.click('#scClose');else if(await ui.visible('#scExit'))await ui.click('#scExit');await ui.at('#seclusionDialog').waitFor({state:'hidden'})}
async function batchEnd(ui){const until=Date.now()+30000;while(Date.now()<until){if(await ui.visible('#ev'))await ui.events();if(await ui.visible('#eventResultClose'))await ui.click('#eventResultClose');if(await ui.at('#batchDialog').getAttribute('data-phase')==='finished')return;if(await ui.visible('#batchNext')&&await ui.at('#batchNext').isEnabled())await ui.click('#batchNext');await ui.page.waitForTimeout(50)}throw Error('Batch did not finish')}
async function main(){for(const [kind,launcher]of Object.entries({chromium,webkit})){
 if(process.env.V280_ENGINE&&process.env.V280_ENGINE!==kind)continue;const browser=await launcher.launch({headless:true});const original=browser.newContext.bind(browser);
 browser.newContext=async options=>{const context=await original(options);await context.addInitScript(()=>{const interval=setInterval;window.setInterval=(fn,ms,...args)=>interval(fn,Math.min(ms,30),...args)});return context};
 const run=async(id,covers,data,fn)=>{if(process.env.V280_ONLY&&!id.includes(process.env.V280_ONLY))return;await play(browser,kind+'-'+id,desktop,data,fn);results.at(-1).covers=covers;fs.writeFileSync(path.join(out,'final-case-results.json'),JSON.stringify(results,null,2));console.log(results.at(-1).status,kind+'-'+id,results.at(-1).error?.split('\n')[0]||'')};
 try{
 await run('early-hint-navigation',['TC-007'],fixture('hint',{pill:0,herb:0}),async ui=>{
  assert.match(await ui.at('#nextActionText').innerText(),/Thu linh thảo/);await ui.click('#nextAction');assert(await ui.at('#gardenDialog').isVisible());await ui.shot('hint-opens-garden');
 });
 await run('inventory-filter-expand-use',['TC-048'],fixture('inventory-use',{realm:2,qi:1000,life:500,ee:{items:{mysterySeed:1,scrollFragment:1}},daoNghiep:{v:1,artifacts:[{id:'v280-1-1',owner:1,recipe:'phi-kiem',quality:1,stage:1,growth:0,integrity:100}],nextArtifact:2}}),async ui=>{
  const {page,at,click,actions,shot}=ui;await quiet(page);await click('#bBag');
  const categories=await at('#bagFilter button').count();assert(categories>=6);
  for(let i=0;i<categories;i++){const button=at('#bagFilter button').nth(i);if(await button.isEnabled())await button.click()}
  await at('#bagFilter button').first().click();await at('#bagSort').selectOption('name');await at('#bagSort').selectOption('count');
  const item=at('#bagl .storage-item').filter({has:page.getByText('Tụ Linh Đan',{exact:true})});await item.locator('summary').click();
  const before=await page.evaluate(()=>({pill:S.pill,qi:S.qi}));await item.getByRole('button',{name:'Dùng Tụ Linh Đan',exact:true}).click();const after=await page.evaluate(()=>({pill:S.pill,qi:S.qi}));assert.equal(after.pill,before.pill-1);assert(after.qi>before.qi);actions.push(JSON.stringify({categories,before,after}));await shot('inventory-item-used');
 });
 await run('number-and-copy-audit',['TC-012'],fixture('numbers',{qi:1100,daoCo:{v:1,preparation:{realm:0,purity:55.199999999999996,compression:28.399999999999999,meridians:60.79999999999999,instability:20.39999999999999}}}),async ui=>{
  const {page,at,click,shot,actions}=ui;await quiet(page);await click('#daoCoToggle');
  for(const id of ['daoCoPurityValue','daoCoCompressionValue','daoCoMeridiansValue','daoCoStabilityValue'])assert.doesNotMatch(await at('#'+id).innerText(),/\d[.,]\d{5,}/);
  assert.match(await at('#ring').innerText(),/Cảnh giới/);
  await click('#bYear');if(!await at('#scAdvanced').evaluate(el=>el.open))await click('#scAdvanced summary');await click('[data-sc-mode="refine"]');await at('#scDuration').selectOption('3');await click('#scStart');await page.waitForFunction(()=>S.seclusion.paused);
  await click('#scExit');await page.waitForFunction(()=>!!S.seclusion.lastSummary);await closeRoom(ui);
  for(const id of ['daoCoPurityValue','daoCoCompressionValue','daoCoMeridiansValue','daoCoStabilityValue'])assert.doesNotMatch(await at('#'+id).innerText(),/\d[.,]\d{5,}/);
  actions.push('Rounded foundation numbers checked after actual refining seclusion.');await shot('rounded-after-seclusion');
 });
 await run('alchemy-budget-and-double-input',['TC-035','TC-036'],fixture('budget',{herb:10}),async ui=>{
  const {page,at,click,actions,shot}=ui;await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.1});await click('#shortcutAlchemy');await at('#ddFormula').selectOption('qi');await at('#ddCount').selectOption('5');
  const before=await page.evaluate(()=>({herb:S.herb,m:S.m,pill:S.pill,quote:DanDao.quote(S,'qi')}));const count=Math.min(5,before.quote.max);assert(count>0&&count<=5);await at('#ddCraft').dblclick();assert(await at('#cf').isVisible());assert.match(await at('#cf').innerText(),new RegExp(String(count)));await shot('honest-budget-preview');
  await at('#cfy').dblclick();await batchEnd(ui);assert.match(await at('#batchProgress').innerText(),new RegExp(count+'/'+count));const after=await page.evaluate(()=>({herb:S.herb,m:S.m,pill:S.pill}));assert.equal(after.herb,before.herb-count*before.quote.r.cost);assert.equal(after.m,before.m+count*before.quote.months);assert(after.pill>before.pill);actions.push(JSON.stringify({before,after,count}));await click('#batchEnd');
 });
 await run('rapid-craft-explore-artifact',['TC-066'],fixture('rapid',{realm:2,qi:1000,life:2000}),async ui=>{
  const {page,at,click,actions}=ui;await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.1});await click('#shortcutDaoNghiep');await click('[data-dn-tab="artifacts"]');
  const before=await page.evaluate(()=>({count:S.daoNghiep.artifacts.length,stone:S.stone,herb:S.herb,cost:DaoNghiep.cost(S,'phi-kiem'),m:S.m}));await at('[data-dn-action="refine"][data-id="phi-kiem"]').dblclick();await at('#cfy').dblclick();
  const after=await page.evaluate(()=>({count:S.daoNghiep.artifacts.length,stone:S.stone,herb:S.herb,m:S.m}));assert.equal(after.count,before.count+1);assert.equal(after.stone,before.stone-before.cost.stone);assert.equal(after.herb,before.herb-before.cost.herb);assert.equal(after.m,before.m+3);await click('#closeDaoNghiep');
  await quiet(page);await click('#shortcutExplore');await at('#expeditionCount').selectOption('1');const trips=await page.evaluate(()=>S.daoNghiep.explorations);await at('#bExp').dblclick();assert.equal(await page.evaluate(()=>S.daoNghiep.explorations),trips+1);actions.push(JSON.stringify({before,after,trips}));
 });
 for(const [toxicity,penalty]of [[20,8],[50,16],[75,25]])await run('toxicity-'+toxicity,['TC-038'],fixture('toxicity-'+toxicity,{realm:2,qi:1000,danDao:{v:1,month:300,toxicity,resistance:{},discovered:{}}}),async ui=>{
  const {page,at,click,actions,shot}=ui;await quiet(page);const rate=await at('#cultRate').innerText();await click('#shortcutAlchemy');assert.match(await at('#ddToxicity').innerText(),new RegExp('−'+penalty+'%'));actions.push(JSON.stringify({toxicity,penalty,rate,actual:await at('#ddToxicity').innerText()}));await shot('penalty');
 });
 await run('seed-chain-five-stages',['TC-043'],fixture('seed-chain'),async ui=>{
  const {page,at,click,actions,shot}=ui;const ids=['ee_seed_found','ee_seed_plant','ee_seed_mutate','ee_seed_alch','ee_seed_cult'];
  const before=await page.evaluate(()=>({herb:S.herb,pill:S.pill,qi:S.qi}));
  for(const [i,id]of ids.entries()){
   const entered=await page.evaluate(id=>{const event=EventEngine.get(id);const activity=event.category;const eligible=EventEngine.isEventEligible(event,S,activity);if(!eligible)return {eligible};const result=EventEngine.trigger(S,activity,null,id);render();return {eligible,id:result?.id}},id);
   assert.equal(entered.eligible,true,'Previous player choice unlocks '+id);assert.equal(entered.id,id);assert(await at('#ev').isVisible());await shot('stage-'+(i+1));await at('#evO button:enabled').first().click();if(await ui.visible('#eventResultClose'))await click('#eventResultClose');actions.push('Selected eligible encounter '+id+' after prerequisite unlock, choice through UI');
  }
  const after=await page.evaluate(()=>({herb:S.herb,pill:S.pill,qi:S.qi,chain:S.ee.chains.secret_seed,items:S.ee.items}));assert.equal(after.herb,before.herb-1);assert.equal(after.pill,before.pill);assert(after.qi>before.qi);assert.equal(after.items.mysterySeed||0,0);assert.equal(after.items.violetFlower||0,0);actions.push(JSON.stringify(after));
 });
 await run('injury-speed-and-probability',['TC-055'],fixture('injury',{qi:400,hurt:1,hm:10}),async ui=>{
  const {page,at,click,actions}=ui;await quiet(page);const before=await page.evaluate(()=>({rate:cultivationGain(1,'cultivation'),chance:effectiveBreakthroughChance(),hurt:S.hurt}));const rate=await at('#cultRate').innerText();
  await click('#shortcutAlchemy');await at('#ddFormula').selectOption('heal');await click('#ddUse');await click('#ddClose');const after=await page.evaluate(()=>({rate:cultivationGain(1,'cultivation'),chance:effectiveBreakthroughChance(),hurt:S.hurt}));assert(after.hurt<before.hurt);assert(after.rate>before.rate);assert(after.chance>before.chance);assert.notEqual(await at('#cultRate').innerText(),rate);await click('#bYear');assert((await at('#scEstimate').innerText()).length>0);actions.push(JSON.stringify({before,after}));
 });
 await run('nine-truc-co-steps-and-body-trial',['TC-021','TC-022','TC-054'],fixture('nine-steps',{realm:1,qi:959,bdp:{1:1},boost:1,daoNghiep:{v:1,path:'body'},seclusion:{v:1,stageCleared:0}}),async ui=>{
  const {page,at,click,actions,shot}=ui;await quiet(page);const transitions=[];
  async function enterAndWait(){
   await click('#bYear');await at('#scDuration').selectOption('full');await click('#scStart');
   await page.waitForFunction(()=>S.seclusion?.paused||S.seclusion?.breakthrough?.resolved,null,{timeout:60000});
   return page.evaluate(()=>({stage:S.seclusion.stageCleared,ready:!!S.seclusion.breakthrough?.resolved,qi:S.qi,m:S.m}));
  }
  for(let step=0;step<8;step++){
   let state=await enterAndWait();
   if(!state.ready){await click('#scExit');await page.waitForFunction(()=>!!S.seclusion.lastSummary);await closeRoom(ui);state=await enterAndWait()}
   assert(state.ready);assert.equal(state.stage,step);await at('#scAttempt').dblclick();
   const after=await page.evaluate(()=>({stage:S.seclusion.stageCleared,qi:S.qi,m:S.m}));assert.equal(after.stage,step+1);transitions.push({before:state,after});
   await click('#scExit');await closeRoom(ui);
  }
  let state=await enterAndWait();if(!state.ready){await click('#scExit');await closeRoom(ui);state=await enterAndWait()}
  assert.equal(state.stage,8);await page.evaluate(()=>Math.random=()=>.1);await click('#scAttempt');
  const titles=[];for(let phase=0;phase<3;phase++){
   titles.push(await at('#daoTribulationTitle').innerText());await shot('body-phase-'+phase);
   if(phase===2){const body=at('#daoTribulationChoices button').filter({hasText:/Thuận thiên ứng kiếp/});assert(await body.count()>0);assert.equal(await body.first().isEnabled(),true);assert.match(await body.first().innerText(),/3,5/)}
   await at('#daoTribulationChoices button:enabled').first().click();
  }
  assert.match(titles[0],/Ngưng tụ/);assert.match(titles[1],/Tâm ma/);assert.match(titles[2],/Lôi kiếp/);
  const final=await page.evaluate(()=>({realm:S.realm,grade:S.daoCo.quality.kimDan,pill:S.bdp[1]||0}));assert.equal(final.realm,2);assert(final.grade>=1&&final.grade<=9);assert.equal(final.pill,0);
  await page.reload({waitUntil:'load',timeout:30000});await click('#continueGame');assert.equal(await page.evaluate(()=>S.daoCo.quality.kimDan),final.grade);actions.push(JSON.stringify({transitions,titles,final}));
 });
 }finally{await browser.close()}
}fs.writeFileSync(path.join(out,'final-case-results.json'),JSON.stringify(results,null,2));process.exitCode=results.some(row=>row.status==='FAIL')?1:0}
main().catch(error=>{console.error(error);process.exitCode=1});
