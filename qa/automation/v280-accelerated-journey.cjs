'use strict';
// UI actions and unseeded RNG only. Timer acceleration preserves game rules.
const {chromium}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path');
const out=process.env.V280_QC_EVIDENCE||path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});
const required=['character','luyen-khi','truc-co','path','discovery','learned','comprehension','truc-co-stages','breakthrough-materials','core-preparation','core-phase-1','core-phase-2','core-phase-3','ket-dan','refined','bound','nurtured','evolved','damaged','repaired','death','reincarnation','history-and-reset','save-integrity'];
(async()=>{const browser=await chromium.launch({headless:true});try{
  let context,page;const rolls=[],errors=[],milestones={},actions=[],clickFailures=[];
  for(let attempt=0;attempt<60;attempt++){
    context=await browser.newContext({viewport:{width:1366,height:768}});
    await context.addInitScript(()=>{const original=setInterval;window.setInterval=(fn,ms,...args)=>original(fn,window.__qaTimerAcceleration?Math.min(ms,8):ms,...args)});
    page=await context.newPage();await page.goto(process.env.V280_TARGET_URL||'http://127.0.0.1:8765/',{waitUntil:'load'});
    if(await page.locator('#analyticsConsent').isVisible())await page.locator('#declineAnalyticsConsent').click();
    if(await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();
    await page.waitForFunction(()=>typeof S==='object'&&S?.rolling);await page.locator('#nameIn').fill('Hành Trình Tự Nhiên');await page.locator('#genderMale').check();await page.locator('#rAuto').click();
    const roll=await page.evaluate(()=>({root:S.root,mult:S.mult,gender:S.gender}));rolls.push(roll);fs.writeFileSync(path.join(out,'natural-rolls.json'),JSON.stringify(rolls,null,2));
    if(roll.mult>=1.6)break;
    await context.close();context=null;page=null;
  }
  if(!page)throw Error('Không có linh căn phù hợp trong 60 lượt thức tỉnh tự nhiên');
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
  await page.locator('#rGo').click();
  await page.locator('#openSettings').click();await page.locator('#bAuto').click();await page.locator('#closeSettings').click();
  await page.evaluate(()=>window.__qaTimerAcceleration=true);actions.push('Paused automatic cultivation through Settings; cultivation proceeds through player seclusion actions.');
  const mark=(id,s)=>{if(!milestones[id]){milestones[id]={month:s.m,realm:s.realm,age:Math.floor(s.m/12),action:actions.at(-1)||'khởi tạo'};fs.writeFileSync(path.join(out,'natural-milestones.json'),JSON.stringify({milestones,last:s,errors},null,2));}};
  const visible=async selector=>{const node=page.locator(selector).first();return await node.count()&&await node.isVisible()};
  const click=async(selector,force=false)=>{if(!await visible(selector))return false;try{await page.locator(selector).first().click({timeout:750,force});actions.push(selector);return true}catch(error){if(clickFailures.length<20)clickFailures.push({selector,reason:String(error.message).split('\n')[0]});return false}};
  const snapshot=()=>page.evaluate(()=>({m:S.m,root:S.root,mult:S.mult,realm:S.realm,qi:S.qi,target:need(S),life:S.life,stone:S.stone,boost:S.boost,formationCost:ptCost(),herb:S.herb,pill:bdHave(),dead:S.dead,gen:S.gen,path:S.daoNghiep?.path,explorations:S.daoNghiep?.explorations||0,discovered:S.daoNghiep?.discovered||[],learned:S.daoNghiep?.learned||[],mastery:S.daoNghiep?.mastery||{},stageCleared:S.seclusion?.stageCleared||0,breakthrough:S.seclusion?.breakthrough||null,breakthroughStartRealm:S.seclusion?.session?.startRealm,secluded:!!S.seclusion?.active,paused:!!S.seclusion?.paused,stop:S.seclusion?.stopReason||null,trial:S.daoNghiep?.tribulation||null,artifacts:S.daoNghiep?.artifacts||[],bound:S.daoNghiep?.bound,history:S.daoNghiep?.history||[]}));
  const begin=Date.now();let last=null,repairBefore=null,deathGen=null,stall=0,prior='';
  for(let turn=0;turn<6000&&Date.now()-begin<(Number(process.env.V280_JOURNEY_LIMIT_MS)||600000);turn++){
    last=await snapshot();if(turn%25===0){fs.writeFileSync(path.join(out,'natural-progress.json'),JSON.stringify({turn,elapsedMs:Date.now()-begin,milestones,last,errors},null,2));fs.writeFileSync(path.join(out,'natural-checkpoint.save'),await page.evaluate(()=>localStorage.getItem('tutien_save_v2'))||'');}
    if(!last.dead)mark('character',last);
    if(last.realm===0&&last.qi>100)mark('luyen-khi',last);
    if(last.realm>=1)mark('truc-co',last);
    if(last.path)mark('path',last);
    if(last.explorations>=4&&last.discovered.length>=2)mark('discovery',last);
    if(last.learned.includes('huyen-nguyen'))mark('learned',last);
    if((last.mastery['huyen-nguyen']||0)>=25)mark('comprehension',last);
    if(last.stageCleared>=8)mark('truc-co-stages',last);
    if(last.realm===1&&last.pill>0)mark('breakthrough-materials',last);
    if(last.realm===1&&last.breakthroughStartRealm===1&&last.breakthrough?.kind==='realm'&&last.breakthrough.resolved)mark('core-preparation',last);
    for(let i=1;i<=3;i++)if((last.trial?.choices?.length||0)>=i)mark('core-phase-'+i,last);
    if(last.realm>=2)mark('ket-dan',last);
    if(last.artifacts.length)mark('refined',last);
    const artifact=last.artifacts.find(a=>a.id===last.bound);
    const artifactStone=last.realm===1?last.learned.includes('huyen-nguyen')?0:2:last.realm>=2?!last.artifacts.length?3:!last.bound?2:artifact?.integrity<100?1:0:0;
    const neededStone=Math.max(artifactStone,last.qi>=last.target-1&&last.boost<1?last.formationCost:0);
    if(artifact)mark('bound',last);
    if(artifact?.growth>0||artifact?.stage>1)mark('nurtured',last);
    if(artifact?.stage>1)mark('evolved',last);
    if(artifact?.integrity<100){mark('damaged',last);repairBefore=artifact.integrity}
    if(milestones.damaged&&artifact?.integrity>repairBefore)mark('repaired',last);
    if(last.dead){mark('death',last);deathGen=last.gen;if(!milestones.repaired)break}
    if(last.gen>1&&!milestones.repaired)break;
    if(deathGen&&last.gen>deathGen){mark('reincarnation',last);if(last.history.some(x=>x.gen===deathGen)&&!last.bound&&!last.artifacts.length)mark('history-and-reset',last)}
    if(milestones['history-and-reset']){fs.writeFileSync(path.join(out,'natural-pre-reload.json'),JSON.stringify({milestones,last,errors},null,2));await page.reload({waitUntil:'load'});if(await page.locator('#continueGame').isVisible()&&await page.locator('#continueGame').isEnabled())await page.locator('#continueGame').click();await page.waitForFunction(()=>typeof S==='object'&&S.gen>1);const saved=await snapshot();if(saved.gen===last.gen&&saved.history.length===last.history.length&&!saved.bound)mark('save-integrity',saved);break}
    const fingerprint=[last.realm,last.qi,last.m,last.stone,last.herb,last.stageCleared,last.trial?.phase,last.artifacts.length,last.dead].join(':');stall=fingerprint===prior?stall+1:0;prior=fingerprint;if(stall>400)break;
    if(await visible('#daoTribulation')){if(await click('#daoTribulationChoices button:not([disabled])')&&last.trial?.phase===2)mark('core-phase-3',await snapshot());continue}
    if(await visible('#fx')){const atCard=await snapshot();if(atCard.dead){mark('death',atCard);deathGen=atCard.gen}if(!await click('#fxskip'))await click('#fxok');continue}
    if(await visible('#eventResult')){await click('#eventResultClose');continue}
    if(await visible('#cf')){await click('#cfy');continue}
    if(await visible('#ev')){await click('#evO button:not([disabled])');continue}
    if(await visible('#batchDialog')){if(await visible('#batchNext')){await click('#batchNext');continue}if(await page.locator('#batchDialog').getAttribute('data-phase')==='finished'){await click('#batchEnd');continue}await page.waitForTimeout(25);continue}
    if(last.dead){if(!await click('#journeyRebirth'))await page.waitForTimeout(20);continue}
    if(await visible('#seclusionDialog')){
      if(milestones.repaired&&await visible('#scPrepare')){
        if(!await page.locator('#scAdvanced').evaluate(el=>el.open))await click('#scAdvanced summary');
        await click('[data-sc-mode="death"]');
        await page.locator('#scDeathAgree').check();
        await page.locator('#scDuration').selectOption('custom');await page.locator('#scCustomMonths').fill('6000');
        for(const id of ['scStopFull','scStopLife','scStopPills','scStopToxicity','scStopInjury'])await page.locator('#'+id).uncheck();
        await click('#scStart');if(!(await snapshot()).dead)await click('[data-sc-speed="5"]');
        actions.push('Player accepted death-seclusion risk, chose a 6000-month fixed duration and disabled optional stops after equipment milestones. No game state or outcomes changed by test.');continue;
      }
      if(await visible('#scEvent')){await click('#scEventChoices button:not([disabled])');continue}
      if(!last.secluded){if(await visible('#scDuration'))try{await page.locator('#scDuration').selectOption('condition',{timeout:1000})}catch(_){};if(await click('#scStart'))continue;if(await click('#scClose'))continue;if(await click('#scExit'))continue;if(await click('#scReenter'))continue;await page.waitForTimeout(20);continue}
      if(last.breakthrough?.resolved&&await click('#scAttempt'))continue;
      if((last.breakthrough?.attempted||last.breakthrough?.resolved||last.stop)&&await click('#scExit'))continue;
      if(last.paused&&await click('#scContinue'))continue;
      await page.waitForTimeout(25);continue;
    }
    if(await visible('#daoNghiepDialog')){await click('#closeDaoNghiep');continue}
    if(await visible('#exploreDialog')){if(milestones.repaired){await page.locator('#expeditionCount').selectOption('10');if(await click('#bExp'))continue}if((last.stone<neededStone||last.explorations<4||!last.discovered.includes('huyen-nguyen'))&&await click('#bExp'))continue;await click('#closeExplore');continue}
    if(await visible('#gardenDialog')){if(milestones.repaired){if(!await visible('#bPlantBatch'))await click('.garden-shell .secondary-quick summary');if(await click('#bPlantBatch',true))continue}if(last.herb<8){if(!await visible('#bPlant'))await click('.garden-shell .secondary-quick summary');if(await click('#bPlant',true))continue}await click('#closeGarden');continue}
    if(await visible('#ddPanel')){if(last.pill<1){if(!await visible('#bAlchB'))await click('#ddPanel .secondary-quick summary');if(await click('#bAlchB'))continue}await click('#ddClose');continue}
    if(last.realm>=1&&!last.path){await click('#shortcutDaoNghiep');await click('[data-dn-action="path"][data-id="magic"]');await click('#closeDaoNghiep');continue}
    if(last.realm>=1&&last.discovered.includes('huyen-nguyen')&&!last.learned.includes('huyen-nguyen')&&last.stone>=2){await click('#shortcutDaoNghiep');await click('[data-dn-tab="techniques"]');await click('[data-dn-action="learn"][data-id="huyen-nguyen"]');await click('#closeDaoNghiep');continue}
    if(last.realm>=1&&last.learned.includes('huyen-nguyen')&&(last.mastery['huyen-nguyen']||0)<25){await click('#shortcutDaoNghiep');await click('[data-dn-action="goal"][data-id="insight"]');await click('#closeDaoNghiep');await click('#bYear');continue}
    if(last.realm>=2){
      if(!artifact&&last.artifacts.length&&last.stone>=2){await click('#shortcutDaoNghiep');await click('[data-dn-tab="artifacts"]');await click('[data-dn-action="bind"]');await click('#closeDaoNghiep');continue}
      if(!last.artifacts.length&&last.stone>=3&&last.herb>=4){await click('#shortcutDaoNghiep');await click('[data-dn-tab="artifacts"]');await click('[data-dn-action="refine"][data-id="phi-kiem"]');await click('#closeDaoNghiep');continue}
      if(artifact&&artifact.stage<2&&last.qi<last.target-1){await click('#shortcutDaoNghiep');await click('[data-dn-action="goal"][data-id="nurture"]');await click('#closeDaoNghiep');await click('#bYear');continue}
      if(artifact&&artifact.integrity<100&&last.stone>=1){await click('#shortcutDaoNghiep');await click('[data-dn-tab="artifacts"]');await click('[data-dn-action="repair"]');await click('#closeDaoNghiep');continue}
    }
    if(milestones.repaired){await click('#bYear');continue}
    if(last.herb<8){await click('#shortcutGarden');continue}
    if(last.realm>=1&&(last.stone<neededStone||last.explorations<4||!last.discovered.includes('huyen-nguyen'))){await click('#shortcutExplore');continue}
    if(last.qi>=last.target-1&&last.pill<1){await click('#shortcutAlchemy');continue}
    if(last.qi>=last.target-1&&last.boost<1&&last.stone>=last.formationCost&&await click('#bStone'))continue;
    if(await click('#bYear'))continue;
    await page.waitForTimeout(30);
  }
  const missing=required.filter(id=>!milestones[id]);const result={classification:'accelerated UI gameplay; unseeded RNG; selected favorable root from normal UI rolls; no gameplay-state, resource or outcome injection',status:missing.length||errors.length?'INCOMPLETE':'PASS',rolls,elapsedMs:Date.now()-begin,milestones,missing,actions:actions.length,recentActions:actions.slice(-30),clickFailures,last,errors};
  fs.writeFileSync(path.join(out,'natural-journey.json'),JSON.stringify(result,null,2));await page.screenshot({path:path.join(out,'natural-journey-final.png')});console.log(JSON.stringify({status:result.status,elapsedMs:result.elapsedMs,completed:required.length-missing.length,total:required.length,missing,last,errors}));
  await context.close();if(missing.length||errors.length)process.exitCode=2;
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
