'use strict';
// Historical gameplay suites assume the privacy choice and release notice were read.
// Fresh-profile acceptance runs without this preloader.
const {seedGameplayPreferences}=require('../../dev/gameplay-browser-fixture.cjs');
const playwright=require('./playwright-runtime.cjs');
for(const engine of [playwright.chromium,playwright.webkit]){
  const launch=engine.launch.bind(engine);
  engine.launch=async options=>{
    const browser=await launch(options);
    const newContext=browser.newContext.bind(browser);
    browser.newContext=async options=>{
      const context=await newContext(options);
      const newPage=context.newPage.bind(context);
      context.newPage=async()=>{
        const page=await newPage();
        await seedGameplayPreferences(page);
        return page;
      };
      return context;
    };
    const newPage=browser.newPage.bind(browser);
    browser.newPage=async options=>{
      const page=await newPage(options);
      await seedGameplayPreferences(page);
      return page;
    };
    return browser;
  };
}
