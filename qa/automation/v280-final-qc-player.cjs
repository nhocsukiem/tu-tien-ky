'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,webkit}=require('./playwright-runtime.cjs');

const base=process.env.V280_TARGET_URL||'http://127.0.0.1:8765/';
const out=process.env.V280_QC_EVIDENCE||path.resolve(__dirname,'../evidence/v280-final-qc');
const initial=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../fixtures/final/generated-v272.save'),'utf8'));
const results=[];
fs.mkdirSync(out,{recursive:true});

async function play(engine,name,viewport,fixture,test){
  const context=await engine.newContext({viewport,acceptDownloads:true});
  const page=await context.newPage();
  const errors=[];
  const actions=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{
    if(response.url().startsWith(base)&&response.status()>=400)errors.push(response.status()+' '+response.url());
  });
  page.setDefaultTimeout(8500);
  const at=selector=>page.locator(selector);
  const click=async selector=>{actions.push(selector);await at(selector).click()};
  const visible=selector=>at(selector).isVisible();
  const text=selector=>at(selector).innerText();
  const shot=label=>page.screenshot({path:path.join(out,name+'-'+label+'.png')});
  const dismiss=async()=>{
    if(await visible('#analyticsConsent'))await click('#declineAnalyticsConsent');
    if(await visible('#changelogDialog'))await click('#continueFromChangelog');
  };
  const events=async()=>{
    const choices=at('#ev button:enabled').filter({visible:true});
    if(await choices.count()){
      await choices.first().click();
      actions.push('resolve encounter');
      if(await visible('#eventResultClose'))await click('#eventResultClose');
    }
  };
  try{
    if(fixture?.theme)await context.addInitScript(theme=>localStorage.setItem('tutien_theme',theme),fixture.theme);
    await page.goto(base,{waitUntil:'load',timeout:30000});
    await dismiss();
    if(fixture){
      const payload={...initial,name:'QA '+fixture.id,log:initial.log.slice(),...fixture.state};
      await at('#importSave').setInputFiles({name:'isolated-'+fixture.id+'.save',mimeType:'application/octet-stream',
        buffer:Buffer.from(JSON.stringify(payload))});
      await click('#continueGame');
      await dismiss();
    }
    await test({page,at,click,visible,text,shot,events,actions});
    assert.deepEqual(errors,[]);
    results.push({name,status:'PASS',viewport,mode:fixture?.assisted?'imported fixture with state-assisted encounter or outcome setup':fixture?'imported fixture':'fresh profile',actions});
  }catch(error){
    await shot('failure').catch(()=>{});
    results.push({name,status:'FAIL',viewport,mode:fixture?.assisted?'imported fixture with state-assisted encounter or outcome setup':fixture?'imported fixture':'fresh profile',actions,errors,error:error.stack});
  }finally{
    fs.writeFileSync(path.join(out,'executions.json'),JSON.stringify(results,null,2));
    await context.close();
  }
}
const desktop={width:1440,height:900};
const mobile={width:Number(process.env.V280_MOBILE_WIDTH)||390,height:Number(process.env.V280_MOBILE_HEIGHT)||844};
const foundation={id:'foundation',state:{m:660,qi:1200,stone:8,herb:40,bdp:{0:1},paused:true}};
const insight={id:'insight',state:{realm:3,qi:324000,m:3000,life:1000,bdp:{},paused:true,evT:100000,pT:100000}};
const missing={id:'missing',state:{realm:3,qi:324000,m:3000,life:1000,insightRealm:3,bdp:{},paused:true}};
const cultivation={id:'cultivation',state:{qi:400,herb:4,paused:true}};
const odds={id:'odds',state:{realm:2,qi:54000,m:2880,life:500,herb:10,boost:2,bdp:{2:3},
  pillGrades:{'bdp:2':{low:1,medium:2}},daoNghiep:{v:1,...initial.daoNghiep,path:'body'},
  danDao:{v:1,month:2880,toxicity:0,resistance:{},discovered:{}},paused:true}};
const trial={id:'TS-10',theme:'light',state:JSON.parse(fs.readFileSync(path.resolve(__dirname,'../fixtures/final/TS-10-core-tribulation-no-optional-resources.save'),'utf8'))};
const nearFull={id:'near-full',state:{m:660,qi:1199,herb:10,paused:true,evT:100000,pT:100000}};
const recovery={id:'lifespan',state:{realm:3,qi:300000,m:11800,life:1000,paused:true,
  seclusion:{v:1,lifeDamage:142}}};

async function returnToFoundation(ui,stopEarly){
  const {at,click,visible,events}=ui;
  for(let i=0;i<20;i++){
    if(await visible('#fxok'))await click('#fxok');
    if(await visible('#ev'))await events();
    if(await visible('#batchDialog[data-phase=finished]')){
      ui.actions?.push('Batch result '+await at('#batchProgress').innerText()+' · '+await at('#batchStatus').innerText());
      await click('#batchEnd');
      await at('#batchDialog').waitFor({state:'hidden'});
      return;
    }
    if(await visible('#batchDialog')&&stopEarly){
      await click('#batchEnd');
      stopEarly=false;
    }else if(await visible('#batchNext'))await click('#batchNext');
    await ui.page.waitForTimeout(170);
  }
  assert.fail('Batch never reached its dismissible result');
}
async function openFoundation({at,click}){
  if(!await at('#daoCoPurity').isVisible())await click('#daoCoToggle');
  for(const id of ['Purity','Compression','Meridians','Stability']){
    assert.equal(await at('#daoCo'+id+'Meta').innerText().then(s=>s.includes('Đang có thao tác khác')),false,id);
  }
  assert.equal(await at('#daoCoPurity').isEnabled(),true);
}
async function craft({at,click},count){
  await click('#shortcutAlchemy');
  await at('#ddCount').selectOption(count);
  await click('#ddCraft');
  await click('#cfy');
}

if(require.main===module)(async()=>{
  for(const [kind,launcher] of Object.entries({chromium,webkit})){
    if(process.env.V280_ENGINE&&process.env.V280_ENGINE!==kind)continue;
    const browser=await launcher.launch({headless:true});
    const run=(id,viewport,fixture,test)=>{
      if(!process.env.V280_ONLY||id.includes(process.env.V280_ONLY))
        return play(browser,kind+'-'+id,viewport,fixture,test);
    };
    try{
      await run('BUG-001',mobile,foundation,async ui=>{
        await openFoundation(ui);
        await craft(ui,'5');
        await returnToFoundation(ui,false);
        await openFoundation(ui);
        await ui.shot('after-batch-craft');
        await ui.click('#shortcutExplore');
        await ui.at('#expeditionCount').selectOption('10');
        await ui.click('#bExp');
        await returnToFoundation(ui,true);
        await openFoundation(ui);
        await ui.shot('after-expedition-stop');
        const before=await ui.at('#daoCoPurityMeter').getAttribute('value');
        await ui.click('#daoCoPurity');
        assert.notEqual(await ui.at('#daoCoPurityMeter').getAttribute('value'),before);
      });
      await run('BUG-008-NB-12',mobile,trial,async({page,at,click,text,shot})=>{
        assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
        await click('#scAttempt');
        for(const [index,viewport] of [mobile,desktop,mobile].entries()){
          await page.setViewportSize(viewport);
          const choice=at('#daoTribulationChoices button:disabled').first();
          await choice.waitFor();
          const geometry=await choice.evaluate(button=>{
            const [label,reason,effect]=button.children;
            const box=node=>node.getBoundingClientRect();
            return {stacked:box(label).bottom<=box(reason).top&&box(reason).bottom<=box(effect).top,
              theme:getComputedStyle(button.closest('.dao-tribulation-shell')).backgroundColor,
              overflow:button.scrollWidth>button.clientWidth+1};
          });
          assert.deepEqual(geometry,{stacked:true,theme:'rgb(248, 243, 232)',overflow:false});
          assert.match(await text('#daoTribulationText'),/Xác suất đột phá hiện tại/);
          await shot('phase-'+(index+1));
          await at('#daoTribulationChoices button:enabled').first().click();
        }
      });
      await run('BUG-021',desktop,nearFull,async({at,click,text,shot,page})=>{
        await click('#bYear');
        await at('#scDuration').selectOption('full');
        await click('#scStart');
        await at('#scState').filter({hasText:'Tu vi đã viên mãn.'}).waitFor();
        assert.equal(await at('#scContinue').isDisabled(),true);
        assert.match(await text('#scRisk'),/tạm ngừng trôi/);
        const age=await text('#scAge');
        await page.waitForTimeout(1200);
        assert.equal(await text('#scAge'),age);
        await shot('time-stopped');
      });
      await run('UXN-03',desktop,foundation,async({at,click,shot})=>{
        await click('#shortcutAlchemy');
        await at('#ddPanel summary').filter({hasText:'Luyện nhanh'}).click();
        await at('#alchemyBatch').selectOption('1');
        await click('#bAlch');
        await click('#cfy');
        if(await at('#fxskip').isVisible())await click('#fxskip');
        await click('#fxok');
        assert.equal(await at('#bAlch').isVisible(),true);
        await shot('quick-crafting-context-retained');
      });
      await run('NB-01',desktop,insight,async ui=>{
        const {at,click,text,shot,page}=ui;
        assert.match(await text('#nextActionText'),/ngộ đạo/);
        await click('#nextAction');
        assert.match(await text('#scPrepareTitle'),/ngộ đạo/);
        assert.equal(await at('#scStart').isEnabled(),true);
        await shot('available');
        await click('#scClose');
        await click('#bInsight');
        await click('#scClose');
        await click('#shortcutDaoNghiep');
        await click('[data-dn-action="seclude"]');
        await click('#scStart');
        await at('[data-sc-speed="5"]').click();
        await at('#scExit').waitFor();
        for(let i=0;i<200;i++){
          if(await ui.visible('#scEvent')){
            await at('#scEvent button:enabled').first().click();
            if(await at('#scContinue').isEnabled())await click('#scContinue');
          }
          if((await text('#scState')).includes('hết thời hạn'))break;
          await page.waitForTimeout(150);
        }
        assert.match(await text('#scState'),/hết thời hạn/);
        await click('#scExit');
        await click('#scClose');
        assert.match(await text('#trialInsight'),/Đã ngộ đạo/);
        assert.match(await text('#trialPill'),/0\/1/);
        await shot('insight-granted-prerequisites-preserved');
      });
      await run('NB-02',desktop,missing,async({at,click,text,shot})=>{
        await click('#bYear');
        assert.equal(await at('#scStart').isDisabled(),true);
        if(!await at('[data-sc-mode="death"]').isVisible())await click('#scAdvanced summary');
        await click('[data-sc-mode="death"]');
        await at('#scDeathAgree').check();
        assert.equal(await at('#scStart').isDisabled(),true);
        assert.match(await text('#scBlockReason'),/Thiếu Hóa Thần Đan/);
        await shot('death-mode-blocked');
      });
      await run('NB-03-NB-06',mobile,cultivation,async({at,click,page,shot})=>{
        await click('#nextAction');
        await at('#settingsDialog').waitFor();
        assert.equal(await at('#bAuto').isVisible(),true);
        await click('#closeSettings');
        await click('#bYear');
        await at('#scPrepare').waitFor();
        await page.setViewportSize({width:768,height:1024});
        await at('#scJournal').waitFor();
        assert.ok(await at('#scJournal li').count());
        await shot('resized-journal');
      });
      await run('BUG-010-NB-05',desktop,odds,async({at,click,text,shot})=>{
        const main=await text('#trialPercent');
        await click('#trialPrepare');
        assert.match(await text('#scBreakthroughPlan'),new RegExp('Xác suất '+main));
        await at('#scGrade').selectOption('medium');
        const selected=await text('#trialPercent');
        assert.notEqual(selected,main);
        assert.match(await text('#scBreakthroughPlan'),new RegExp('Xác suất '+selected));
        await shot('setup-matches-main');
        await click('#scStart');
        await at('#scEventDescription').waitFor();
        assert.match(await text('#scEventDescription'),/Nguyên Anh/);
        await shot('realm-specific-preparation-event');
      });
      await run('UXN-01-UXN-02-UX-08',mobile,recovery,async({at,click,text,shot})=>{
        assert.match(await text('#lifeDamage'),/Sinh cơ hao thêm/);
        assert.equal(await at('#lifeWarning').isVisible(),true);
        await click('#bYear');
        await at('#scDuration').selectOption('60');
        assert.match(await text('#scEstimate'),/vượt quá thọ nguyên/);
        await shot('remaining-life-warning');
      });
      await run('fresh-profile',mobile,null,async({page,at,click,shot})=>{
        await at('#nameIn').fill('Hành trình QA');
        if(await at('#rAuto').isVisible()&&await at('#rAuto').isEnabled())await click('#rAuto');
        await click('#rGo');
        await at('#pname').waitFor();
        assert.match(await at('#pname').innerText(),/Hành trình QA/);
        await click('#shortcutGarden');
        await at('#gardenDialog').waitFor();
        await page.keyboard.press('Escape');
        await at('#gardenDialog').waitFor({state:'hidden'});
        await shot('first-life');
      });
    }finally{await browser.close()}
  }
  fs.writeFileSync(path.join(out,'player-retests.json'),JSON.stringify(results,null,2));
  for(const row of results)console.log(row.status,row.name,row.error?.split('\n')[0]||'');
  process.exitCode=results.some(row=>row.status==='FAIL')?1:0;
})().catch(error=>{console.error(error);process.exitCode=1});

module.exports={play,desktop,mobile,foundation,initial,results,returnToFoundation,openFoundation,craft};
