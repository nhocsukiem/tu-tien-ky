'use strict';
// Use an already installed Playwright and Chromium without machine-specific paths.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const roots=[__dirname];
if(process.env.APPDATA)roots.push(path.join(process.env.APPDATA,'npm','node_modules','omniroute','node_modules'));
let chromium;
try{({chromium}=require(require.resolve('playwright',{paths:roots})))}
catch{({chromium}=require('../qa/automation/playwright-runtime.cjs'))}
const cache=path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'AppData','Local'),'ms-playwright');
const installed=fs.existsSync(cache)?fs.readdirSync(cache)
  .filter(name=>name.startsWith('chromium_headless_shell-')).sort().reverse():[];
const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||installed.map(name=>
  path.join(cache,name,'chrome-headless-shell-win64','chrome-headless-shell.exe')).find(file=>fs.existsSync(file));
if(!executablePath)throw new Error('Playwright Chromium headless shell is not installed');
module.exports={chromium,executablePath};
