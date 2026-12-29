'use strict';
const {seedGameplayPreferences}=require('./gameplay-browser-fixture.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium,executablePath}=require('./browser-playwright.cjs');

test('mobile seclusion journal label and toggle do not overlap',async()=>{
  const browser=await chromium.launch({headless:true,executablePath});
  try{
    for(const viewport of [{width:320,height:568},{width:360,height:640},{width:480,height:800}]){
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      try{
        await seedGameplayPreferences(page);
        await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'networkidle'});
        await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
        if(await page.locator('#analyticsConsent').isVisible())await page.locator('#declineAnalyticsConsent').click();
        await page.locator('#rAuto').click();
        await page.locator('#nameIn').fill('Journal regression');
        await page.locator('#rGo').click();
        await page.evaluate(()=>{stopAuto();S.paused=true;render()});
        await page.locator('#bYear').click();
        await page.locator('#scStart').click();
        await page.evaluate(()=>{stopAuto();S.seclusion.paused=true;render()});
        const boxes=await page.evaluate(()=>{
          const button=document.querySelector('#scJournalToggle');
          const arrow=button.querySelector('span');
          const text=document.createRange();text.selectNodeContents(button.firstChild);
          const box=rect=>({left:rect.left,right:rect.right});
          return {button:box(button.getBoundingClientRect()),text:box(text.getBoundingClientRect()),
            arrow:box(arrow.getBoundingClientRect())};
        });
        assert.ok(boxes.text.right+8<=boxes.arrow.left,JSON.stringify({viewport,boxes}));
        assert.ok(boxes.arrow.right<=boxes.button.right,JSON.stringify({viewport,boxes}));
        const before=await page.locator('#scJournal').evaluate(element=>element.hidden);
        await page.locator('#scJournalToggle').click();
        const after=await page.evaluate(()=>({hidden:document.querySelector('#scJournal').hidden,
          expanded:document.querySelector('#scJournalToggle').getAttribute('aria-expanded'),
          dialogHidden:document.querySelector('#seclusionDialog').hidden}));
        assert.notEqual(after.hidden,before,JSON.stringify({viewport,before,after}));
        assert.deepEqual(errors,[]);
      }finally{await page.close()}
    }
  }finally{await browser.close()}
});
