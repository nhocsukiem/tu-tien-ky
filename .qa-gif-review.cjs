const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
(async()=>{const b=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
const p=await b.newPage({viewport:{width:420,height:420}});
await p.goto('file:///C:/Users/ADMIN/Downloads/Ho%E1%BA%A1t%20c%E1%BA%A3nh%20gieo%20h%E1%BA%A1t%20gi%E1%BB%AFa%20v%C6%B0%E1%BB%9Dn%20n%C3%BAi.gif');
for(let i=0;i<4;i++){await p.screenshot({path:`.qa-art-artifacts/reference-gif-${i}.png`});await p.waitForTimeout(700)}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
