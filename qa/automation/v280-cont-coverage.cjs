'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {play,initial,desktop,mobile,results}=require('./v280-final-qc-player.cjs');
const out=process.env.V280_QC_EVIDENCE||'qa/evidence/v280-cont-coverage';fs.mkdirSync(out,{recursive:true});
process.env.V280_QC_EVIDENCE=out;
const fixture=(id,extra={})=>({id,assisted:true,state:{realm:0,qi:300,m:300,life:100,herb:100,stone:100,pill:20,heal:10,paused:true,evT:10000000,pT:10000000,...extra}});
const read=page=>page.evaluate(()=>({m:S.m,qi:S.qi,realm:S.realm,life:S.life,stone:S.stone,herb:S.herb,pill:S.pill,heal:S.heal,hurt:S.hurt,hm:S.hm,root:S.root,gender:S.gender,name:S.name,paused:S.paused,daoNghiep:S.daoNghiep,seclusion:S.seclusion,danDao:S.danDao,garden:S.garden}));
async function advanced(ui){if(!await ui.at('#scAdvanced').evaluate(el=>el.open))await ui.click('#scAdvanced summary')}
async function finish(ui){
 for(let i=0;i<200;i++){
  if(await ui.visible('#ev'))await ui.events();
  if(await ui.visible('#scEvent'))await ui.at('#scEventChoices button:enabled').first().click();
  const state=await read(ui.page);
  if(state.seclusion?.paused||!state.seclusion?.active)return state;
  await ui.page.waitForTimeout(40);
 }
 throw Error('Session did not reach its declared stop within 200 UI polls');
}
async function main(){for(const [kind,launcher] of Object.entries({chromium,webkit})){
 const browser=await launcher.launch({headless:true});
 const original=browser.newContext.bind(browser);
 browser.newContext=async options=>{const context=await original(options);await context.addInitScript(()=>{const interval=setInterval;window.setInterval=(fn,ms,...args)=>interval(fn,Math.min(ms,100),...args)});return context};
 const run=async(id,covers,data,fn,view=desktop)=>{
  if(process.env.V280_ONLY&&!id.includes(process.env.V280_ONLY))return;
  await play(browser,kind+'-'+id,view,data,fn);const row=results.at(-1);row.covers=covers;row.base=process.env.V280_TARGET_URL||'http://127.0.0.1:8765/';
  fs.writeFileSync(path.join(out,'coverage-results.json'),JSON.stringify(results,null,2));console.log(row.status,row.name,row.error?.split('\n')[0]||'');
 };
 try{
 await run('creation-inputs',['TC-001','TC-003','TC-004','TC-005','TC-080'],null,async ui=>{
  const {at,click,page,shot}=ui;
  assert.match(await page.title(),/Thâm Uyên/);
  assert.equal(await at('#rGenBadge').isVisible(),false,'UX-15: a fresh first-life creation screen hides the generation badge');
  await at('#nameIn').fill('   ');await at('#nameIn').press('Tab');
  await click('#rAuto');
  assert(await at('#rGo').isDisabled()||await at('#rAuto').isDisabled()||!!await at('#nameError').innerText());
  await at('#nameIn').fill('Đặng Nguyễn Thị Ánh Dương Việt Nam Thử Nghiệm Dài Hơn Giới Hạn');
  assert.equal((await at('#nameIn').inputValue()).length,20);assert.match(await at('#nameIn').inputValue(),/^Đặng/);
  await at('#genderMale').check();const root=(await read(page)).root;
  await page.reload({waitUntil:'load'});assert.equal((await read(page)).root,root);
  await click('#rGo');assert.equal((await read(page)).gender,'male');assert.match(await at('body').innerText(),/2\.8\.0/);await click('#shortcutStats');
  assert.match(await at('#statsPortrait').getAttribute('src'),/dao-si\.jpg/);await shot('male-stats');
 },mobile);
 await run('settings-auto-and-theme',['TC-013','TC-051','TC-076'],fixture('settings'),async ui=>{
  const {page,at,click,shot}=ui;await click('#openSettings');
  const before=(await read(page)).m;await page.waitForTimeout(150);assert.equal((await read(page)).m,before);
  await click('#bAuto');await click('#closeSettings');await page.waitForFunction(m=>S.m>m,before);
  await click('#openSettings');await click('#bAuto');const paused=(await read(page)).m;await page.waitForTimeout(150);assert.equal((await read(page)).m,paused);
  for(const theme of ['light','dark']){await at('#themeChoice').selectOption(theme);await shot(theme)}
  await click('#closeSettings');await page.reload({waitUntil:'load'});await click('#continueGame');await click('#openSettings');assert.equal(await at('#themeChoice').inputValue(),'dark');
 });
 await run('duration-pause-methods',['TC-014','TC-016','TC-018','TC-019','TC-072'],fixture('duration',{realm:8,qi:1,life:100000}),async ui=>{
  const {at,click,page,shot}=ui;await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.99});await click('#bYear');await at('#scDuration').selectOption('custom');
  for(const invalid of ['0','99999','2.5']){await at('#scCustomMonths').fill(invalid);assert(await at('#scStart').isDisabled());assert(await at('#scCustomError').isVisible())}
  await at('#scCustomMonths').fill('17');await advanced(ui);await click('[data-sc-mode="refine"]');
  assert.equal(await at('[data-sc-mode="refine"]').getAttribute('aria-pressed'),'true');
  await click('[data-sc-mode="normal"]');await at('#scDuration').selectOption('condition');await click('#scStart');
  await click('[data-sc-speed="5"]');assert.match(await at('#scModeStatus').innerText(),/điều kiện dừng/);
  await click('#scContinue');await page.waitForFunction(()=>S.seclusion.paused);const m=(await read(page)).m;await page.waitForTimeout(180);assert.equal((await read(page)).m,m);
  await click('#scContinue');await page.waitForFunction(m=>S.m>m,m);if(await ui.visible('#scEvent'))await at('#scEventChoices button:enabled').first().click();await click('#scExit');await page.waitForFunction(()=>!!S.seclusion.lastSummary);
  assert((await read(page)).seclusion.lastSummary.months>0);await shot('recap');
 });
 await run('auto-full-totals',['TC-015'],fixture('full-stop',{qi:1199}),async ui=>{
  const {at,click,page,actions}=ui;await page.evaluate(()=>{EventEngine.setEnabled(false);Math.random=()=>.99});await click('#bYear');await at('#scDuration').selectOption('full');await click('#scStart');await page.waitForFunction(()=>S.seclusion?.paused);
  const before=await read(page);assert.equal(before.qi,1200);await click('#scExit');await page.waitForFunction(()=>!!S.seclusion.lastSummary);const after=await read(page);assert.equal(after.seclusion.lastSummary.qiGain,1);assert.equal(after.seclusion.lastSummary.months,after.m-300);actions.push(JSON.stringify(after.seclusion.lastSummary));
 });
 await run('duration-memory-selection',['TC-093'],fixture('memory'),async ui=>{
  await ui.page.evaluate(()=>EventEngine.setEnabled(false));await ui.click('#bYear');await ui.at('#scDuration').selectOption('custom');await ui.at('#scCustomMonths').fill('17');
  await ui.click('#scStart');await ui.click('#scExit');if(await ui.visible('#scClose'))await ui.click('#scClose');await ui.click('#bYear');
  assert.equal(await ui.at('#scDuration').inputValue(),'custom');assert.equal(await ui.at('#scCustomMonths').inputValue(),'17');
  ui.actions.push('Seclusion: open, select custom, enter 17, start, exit, close, reopen = 7 recorded actions plus value selection; automatic threshold progression remains deferred.');await ui.shot('remembered');
 });
 await run('path-change-cost',['TC-026','TC-071','TC-095'],fixture('path',{realm:2,qi:10000,life:500,stone:6}),async ui=>{
  const {click,at,page}=ui;await click('#shortcutDaoNghiep');let before=await read(page);
  await click('[data-dn-action="path"][data-id="sword"]');let after=await read(page);assert.equal(after.stone,before.stone);assert.equal(after.m,before.m);
  await click('[data-dn-action="path"][data-id="magic"]');assert(await at('#cf').isVisible());await click('#cfn');assert.equal((await read(page)).daoNghiep.path,'sword');
  await click('[data-dn-action="path"][data-id="magic"]');await click('#cfy');after=await read(page);assert.equal(after.stone,before.stone-3);assert.equal(after.m,before.m+12);assert.equal(after.daoNghiep.path,'magic');
  await click('[data-dn-action="path"][data-id="body"]');await click('#cfy');assert.equal((await read(page)).stone,0);
  const buttons=at('[data-dn-action="path"]');assert(await buttons.filter({hasText:'Đổi'}).count()>0);await ui.shot('no-stones');
 });
 await run('journal-filter-isolation',['TC-046','TC-047'],fixture('journal',{log:[{t:'qa-good',c:'g',kind:'cultivation'},{t:'qa-risk',c:'b',kind:'injury'},{t:'qa-note',c:'y',kind:'event'}]}),async ui=>{
  const {click,at,page}=ui;const before=await at('#log').innerText();await click('#expandJournal');
  await click('#readerFilters label:last-child');assert.match(await at('#readerLog').innerText(),/qa-risk/);assert.doesNotMatch(await at('#readerLog').innerText(),/qa-good/);
  await click('#closeJournal');assert.equal(await at('#journalAll').isChecked(),true);assert.equal(await at('#log').innerText(),before);
  assert.equal(await page.evaluate(()=>S.log.filter(x=>x.t==='qa-risk').length),1);await ui.shot('main-filter-reset');
 });
 await run('import-html-cancel-confirm',['TC-065','TC-113'],fixture('import-secure'),async ui=>{
  const {page,at,click}=ui;await click('#backToMenu');
  const before=await page.evaluate(()=>localStorage.getItem(SaveManager.key));
  const payload={...initial,name:'<b>QA</b>',paused:true};
  await at('#importSave').setInputFiles({name:'html.save',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});
  await at('#cf').waitFor({state:'visible'});assert(await at('#cf').isVisible());assert.equal(await at('#cf b').count(),0);await click('#cfn');assert.equal(await page.evaluate(()=>localStorage.getItem(SaveManager.key)),before);
  await at('#importSave').setInputFiles({name:'html2.save',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});await click('#cfy');
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem(SaveManager.key)).name==='<b>QA</b>');
  await at('#nameIn').fill('Thay Thế QA');await click('#rAuto');await click('#rGo');assert(await at('#cf').isVisible());await click('#cfn');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(SaveManager.key)).name),'<b>QA</b>');
 });
 await run('settings-changelog-analytics',['TC-074','TC-087','TC-090','TC-094','TC-102'],fixture('menus'),async ui=>{
  const {click,at,page,shot}=ui;await click('#openSettings');
  for(const theme of ['light','dark']){await at('#themeChoice').selectOption(theme);await shot(theme);assert(await at('#settingsDialog').isVisible())}
  await click('#openChangelogSettings');assert.match(await at('#changelogSubtitle').innerText(),/2\.8\.0/);await click('#changelogHistory');await click('[data-version="v2.7.2"]');assert.match(await at('#changelogSubtitle').innerText(),/2\.7\.2/);
  await page.keyboard.press('Escape');await page.waitForFunction(()=>document.activeElement.id==='openSettings');
  for(const [open,dialog] of [['#shortcutStats','#statsDialog'],['#bBag','#bag'],['#shortcutGarden','#gardenDialog'],['#shortcutExplore','#exploreDialog']]){
   await click(open);await page.keyboard.press('Tab');assert(await at(dialog).evaluate(el=>el.contains(document.activeElement)));await page.keyboard.press('Escape');assert.equal(await at(dialog).isVisible(),false);
  }
 });
 await run('garden-cycle',['TC-033','TC-034','TC-057','TC-073'],fixture('garden',{garden:{v:1,month:300,liquid:50,seeds:{'thanh-nguyen':4},plots:Array(6).fill(null),lots:[]}}),async ui=>{
  const {click,at,page,shot}=ui;await click('#shortcutGarden');
  await at('#gardenBody button').filter({hasText:'Gieo vào ô 1'}).click();assert.equal((await read(page)).garden.seeds['thanh-nguyen'],3);
  const initialLiquid=(await read(page)).garden.liquid;await at('#gardenBody button').filter({hasText:/^Tưới/}).click();assert((await read(page)).garden.liquid<initialLiquid);await shot('sprout');
  await at('.plot').nth(1).click();await at('#gardenBody button').filter({hasText:'Gieo vào ô 2'}).click();assert.equal((await read(page)).garden.seeds['thanh-nguyen'],2);
  await click('#closeGarden');await click('#bYear');await at('#scDuration').selectOption('6');await click('#scStart');await click('[data-sc-speed="5"]');await finish(ui);await click('#scExit');await click('#scClose');
  await click('#shortcutGarden');assert.equal(await at('.plot[data-state="mature"]').count(),2);await shot('two-mature-plants');
  const before=await read(page);await at('#gardenBody button').filter({hasText:/Thu hoạch tất cả/}).click();const after=await read(page);assert.equal(after.herb,before.herb+2);assert.equal(after.garden.plots.filter(Boolean).length,0);
  await click('#gardenTab1');assert.match(await at('#gardenBody').innerText(),/Thanh Nguyên/);await click('#gardenTab2');assert.match(await at('#gardenBody').innerText(),/hạt/i);await click('#gardenTab3');assert.match(await at('#gardenBody').innerText(),/linh dịch/i);
 });
 await run('world-five-locations',['TC-044','TC-045','TC-058','TC-084'],fixture('world',{realm:4,qi:100000,m:3600,life:2000,insightRealm:4}),async ui=>{
  const {at,click,page,shot}=ui;await page.evaluate(()=>{Math.random=()=>.99});await click('#openWorld');
  for(const label of ['Cốc Tụ Linh','Sơn Môn','Lối Rừng','Vân Hải','Đài Quan Tinh']){
   const choose=at('#worldLocations').getByRole('button',{name:new RegExp('Chọn vị trí .*'+label)});await choose.click();
   assert.match(await at('#worldCurrentName').innerText(),new RegExp(label));
   const before=await read(page);await at('#worldActionList button:enabled').first().click();
   if(await ui.visible('#ev'))await ui.events();if(await ui.visible('#eventResultClose'))await click('#eventResultClose');
   const after=await read(page);assert(after.m>before.m);assert(await at('#worldReward').isVisible()||await at('#worldExploreFeedback').isVisible());
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await shot(label);
   await click('#worldMapBack');
  }
  await click('#worldBack');const name=await at('#pname').innerText();await click('#openWorld');assert.match(await at('#worldCharacter').innerText(),new RegExp(name));
 },{width:320,height:568});
 await run('ordinary-refine-and-pill',['TC-019','TC-037'],fixture('methods',{realm:2,qi:41000,life:500,hurt:1,hm:10,daoNghiep:{v:1,path:'magic',discovered:['huyen-nguyen'],learned:['huyen-nguyen'],active:'huyen-nguyen'},danDao:{v:1,month:300,toxicity:0,resistance:{},discovered:{}}}),async ui=>{
  const {page,at,click,shot}=ui;await page.evaluate(()=>EventEngine.setEnabled(false));await click('#shortcutStats');const injuredRate=await at('#statsRate').innerText();await click('#closeStats');
  await click('#shortcutAlchemy');await at('#ddFormula').selectOption('heal');const before=await read(page);await click('#ddUse');assert((await read(page)).hurt<before.hurt);await at('#ddFormula').selectOption('qi');const qiBefore=(await read(page)).qi;await click('#ddUse');assert((await read(page)).qi>qiBefore);await click('#ddClose');
  await click('#shortcutStats');assert.notEqual(await at('#statsRate').innerText(),injuredRate);await click('#closeStats');
  await click('#bYear');await advanced(ui);await click('[data-sc-mode="refine"]');await at('#scDuration').selectOption('3');await click('#scStart');await finish(ui);await click('#scExit');await click('#scClose');
  await click('#bYear');await advanced(ui);await click('[data-sc-mode="pill"]');await at('#scDuration').selectOption('12');await click('#scStart');await finish(ui);await click('#scExit');assert((await read(page)).seclusion.lastSummary.pillsUsed>=1);await shot('pill-recap');
 });
 await run('recovery-offline-and-background',['TC-069'],fixture('offline'),async ui=>{
  const {page,click}=ui;await click('#saveNow');const before=await read(page);await page.context().setOffline(true);await page.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'))});
  await page.waitForTimeout(100);await page.context().setOffline(false);await page.reload({waitUntil:'load'});await click('#continueGame');const after=await read(page);for(const key of ['m','qi','herb','stone','realm'])assert.equal(after[key],before[key]);
  ui.actions.push('Network disconnected; visibility/pagehide lifecycle dispatched in isolated context; reconnected, reloaded and continued. Actual OS background suspension remains separately documented.');
 });
 await run('death-mode-consent-and-exports',['TC-017','TC-049','TC-050'],fixture('death',{m:1176,life:100,qi:100,hurt:0}),async ui=>{
  const {click,at,page,shot}=ui;await click('#bYear');await advanced(ui);await click('[data-sc-mode="death"]');assert(await at('#scStart').isDisabled());await at('#scDeathAgree').check();await at('#scDuration').selectOption('custom');await at('#scCustomMonths').fill('60');
  for(const id of ['scStopFull','scStopLife','scStopInjury','scStopToxicity'])await at('#'+id).uncheck();await click('#scStart');
  await page.waitForFunction(()=>S.dead,{timeout:15000});assert((await read(page)).seclusion.lifeDamage>0);
  await at('#deathDownloadButton').waitFor({state:'visible'});const downloaded=page.waitForEvent('download');await click('#deathDownloadButton');const download=await downloaded;assert.match(download.suggestedFilename(),/\.png$/i);await download.saveAs(path.join(out,kind+'-death.png'));
  await click('#deathShareButton');assert((await at('#deathShareStatus').innerText()).length>0||await ui.visible('#deathSharePreview'));await shot('death-card');
 });
 }finally{await browser.close()}
 }
 fs.writeFileSync(path.join(out,'coverage-results.json'),JSON.stringify(results,null,2));process.exitCode=results.some(r=>r.status==='FAIL')?1:0;
}
main().catch(e=>{console.error(e);process.exitCode=1});
