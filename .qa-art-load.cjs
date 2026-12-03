const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:52100/index.html');
 const result=await p.evaluate(async()=>{
  const paths=['img/cinema/garden-bed.webp','img/cinema/garden-bed-hole.webp','img/cinema/spirit-seed.webp'];
  const loaded=await Promise.all(paths.map(async path=>{const image=new Image();image.src=path;await image.decode();return {path,width:image.naturalWidth,height:image.naturalHeight}}));
  const nav=performance.getEntriesByType('navigation')[0];
  return {loaded,domContentLoadedMs:Math.round(nav.domContentLoadedEventEnd),loadMs:Math.round(nav.loadEventEnd),reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches};
 });
 result.assetBytes=result.loaded.reduce((n,item)=>n+fs.statSync(item.path).size,0);
 result.errors=errors;console.log(JSON.stringify(result));await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
