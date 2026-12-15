'use strict';
const assert=require('node:assert/strict');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
const url=process.env.QA_BASE_URL||'http://127.0.0.1:8765/index.html';
(async()=>{
  const browser=await chromium.launch({executablePath});
  const results=[];
  try{
    for(const [label,width,height] of [['small-mobile',320,568],['mobile',390,844],['tablet',768,1024],['desktop',1440,900],['wide',1920,1080]]){
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      await page.goto(url);
      assert.equal(await page.locator('#roll').isVisible(),true);
      await page.locator('#rAuto').click();
      await page.locator('#nameIn').fill('Lữ Khách');
      await page.locator('#rGo').click();
      await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;save()});
      assert.match(await page.locator('#realm').innerText(),/Luyện Khí/);
      assert.match(await page.locator('#nextAction').innerText(),/Gợi ý tu hành/);
      assert.equal(await page.locator('#bYear').isVisible(),true);
      assert.equal(await page.locator('.layout-grid .inventory-panel').isVisible(),true);
      assert.equal(await page.locator('.layout-grid .journal').isVisible(),true);
      assert.equal(await page.locator('#expandJournal').isVisible(),true);
      if(width<700){
        const positions=await page.evaluate(()=>({profile:document.querySelector('.profile').getBoundingClientRect().top,cultivation:document.querySelector('#cultivationPanel').getBoundingClientRect().top}));
        assert.ok(positions.profile<positions.cultivation,'character information must lead on mobile');
      }
      if(width>1080){
        assert.equal(await page.locator('.cultivation-scene').isVisible(),true);
        assert.equal(await page.locator('.cultivation-scene img').evaluate(image=>image.complete&&image.naturalWidth>0),true);
      }
      await page.locator('#nextAction').click();
      assert.equal(await page.locator('#gardenDialog').isVisible(),true);
      await page.locator('#gardenDialog .secondary-quick summary').click();
      await page.locator('#bPlant').click();
      assert.equal(await page.locator('#gardenDialog').isHidden(),true);
      assert.match(await page.locator('#log').innerText(),/Thu nhanh|Thu [0-9]/);
      assert.equal(await page.locator('#fx').isHidden(),true);
      await page.locator('#shortcutStats').click();
      assert.equal(await page.locator('#statsDialog').isVisible(),true);
      assert.match(await page.locator('#statsRealm').innerText(),/Luyện Khí/);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#statsDialog').isHidden(),true);
      assert.equal(await page.evaluate(()=>document.activeElement?.id),'shortcutStats');
      await page.locator('#expandJournal').click();
      assert.equal(await page.locator('#journalDialog').isVisible(),true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#journalDialog').isHidden(),true);
      await page.locator('#shortcutAlchemy').click();
      assert.equal(await page.locator('#ddPanel').isVisible(),true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#ddPanel').isHidden(),true);
      await page.locator('#openSettings').click();
      assert.equal(await page.locator('#settingsDialog').isVisible(),true);
      assert.equal(await page.locator('#reduceFx').isChecked(),true);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#settingsDialog').isHidden(),true);
      await page.locator('#bBag').click();
      assert.equal(await page.locator('#bag').isVisible(),true);
      const month=await page.evaluate(()=>{S.paused=false;startAuto();return S.m});
      await page.waitForFunction(before=>S.m>before,month,{timeout:6000});
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#bag').isHidden(),true);
      for(const [shortcut,dialog] of [['expandJournal','journalDialog'],['shortcutAlchemy','ddPanel'],
        ['shortcutGarden','gardenDialog'],['shortcutStats','statsDialog'],['shortcutExplore','exploreDialog'],['openSettings','settingsDialog']]){
        await page.locator('#'+shortcut).click();
        assert.equal(await page.locator('#'+dialog).isVisible(),true);
        assert.equal(await page.evaluate(()=>canAuto()&&!!auto),true,dialog+' must keep cultivation running');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('#'+dialog).isHidden(),true);
        assert.equal(await page.evaluate(id=>document.activeElement?.id===id,shortcut),true);
      }
      await page.evaluate(()=>{stopAuto();S.paused=true});
      await page.locator('#bYear').click();
      assert.match(await page.locator('#seclusionAction').innerText(),/Xuất quan/);
      if(width===390){
        await page.locator('#expandJournal').click();
        assert.equal(await page.evaluate(()=>canAuto()&&!!auto),true,'seclusion must continue behind the journal');
        await page.locator('#closeJournal').click();
      }
      await page.locator('#bYear').click();
      assert.match(await page.locator('#seclusionAction').innerText(),/Bế quan/);
      if(width===390){
        await page.locator('#shortcutStats').click();
        await page.evaluate(()=>{EventEngine.ensureState(S).pending='ee_closed_smooth';EventEngine.ensureState(S).pendingActivity='quan';render()});
        assert.equal(await page.locator('#statsDialog').isHidden(),true);
        assert.equal(await page.locator('#ev').isVisible(),true);
        await page.evaluate(()=>{EventEngine.clearPending(S);render()});
      }
      if(width<700){await page.locator('#mobileActions a[href="#secondaryShortcuts"]').click();assert.equal(await page.locator('#shortcutAlchemy').isVisible(),true)}
      await page.locator('#openWorld').click();
      assert.equal(await page.locator('#worldMapView').isVisible(),true);
      await page.getByRole('button',{name:'Chọn vị trí Cốc Tụ Linh',exact:true}).click();
      assert.equal(await page.locator('#worldPlaceView').isVisible(),true);
      await page.locator('#worldBack').click();
      await page.waitForFunction(()=>ScreenManager.current()==='cultivation');
      await page.evaluate(()=>{S.qi=need()*.8;render();save()});
      assert.equal(await page.locator('#daoCoPanel').isVisible(),true);
      await page.locator('#daoCoToggle').click();
      assert.equal(await page.locator('#daoCoStats').isVisible(),true);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.reload();
      assert.equal(await page.evaluate(()=>!!localStorage.getItem('tutien_save_v2')),true);
      assert.equal(await page.locator('#pname').isVisible(),true);
      assert.deepEqual(errors,[]);
      results.push(`${label}: first-time, windows, timers, navigation, save restore PASS`);
      await context.close();
    }
  }finally{await browser.close()}
  console.log(results.join('\n'));
})().catch(error=>{console.error(error.stack||error);process.exitCode=1});
