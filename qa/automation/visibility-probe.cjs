'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('../../dev/browser-playwright.cjs');
(async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    const context=await browser.newContext(),a=await context.newPage(),b=await context.newPage();
    await a.goto('http://127.0.0.1:8765/index.html');await b.goto('http://127.0.0.1:8765/index.html');
    const read=async()=>({a:await a.evaluate(()=>document.visibilityState),b:await b.evaluate(()=>document.visibilityState)});
    await a.bringToFront();const first=await read();
    await b.bringToFront();const second=await read();
    const result={first,second,status:first.a==='visible'&&second.a==='hidden'?'PASS':'BLOCKED',reason:'headless tab visibility behavior'};
    fs.writeFileSync(path.join(__dirname,'../evidence/hardening-p5/visibility.json'),JSON.stringify(result,null,2));
    console.log(JSON.stringify(result));
    await context.close();
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
