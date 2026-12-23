'use strict';
const path=require('node:path');
let playwright;
try{playwright=require('playwright')}
catch(first){
  try{playwright=require(path.join(path.dirname(process.execPath),'node_modules','playwright'))}
  catch(_){throw new Error('Playwright chưa có. Trong qa/automation chạy npm install rồi npx playwright install chromium webkit.',{cause:first})}
}
module.exports=playwright;
