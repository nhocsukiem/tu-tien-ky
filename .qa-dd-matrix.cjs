const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('fs');
const path=require('path');
const base=path.join(__dirname,'.qa-dd-artifacts');
fs.mkdirSync(base,{recursive:true});
const fullSizes=[[1920,1080],[1600,900],[1536,864],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[390,844],[375,812]];
const sizes=process.env.DD_EDGE==='1'?[[1440,900],[1280,720]]:process.env.DD_TARGETED==='1'?[[1920,1080],[1366,768],[1024,768],[390,844]]:fullSizes;
const zooms=process.env.DD_EDGE==='1'?[1.1,1.25]:[.8,.9,1,1.1,1.25,1.5];
const recipes=['qi','heal','bd','detox','essence'];
const shots=new Set(['1920x1080','1366x768','768x1024','390x844']);
async function start(page,port,auto){
 await page.goto(`http://localhost:${port}/qa${auto?'?vao=1':''}`,{waitUntil:'domcontentloaded'});
 if(!auto)await page.locator('#play').click();
 await page.getByText('Tiếp tục tu hành').click();
 await page.locator('#ddOpen').click();
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const pages=[];
 for(const profile of [{name:'early',port:51464,auto:false},{name:'mid',port:51465,auto:true}]){
  const context=await browser.newContext({viewport:{width:1366,height:768}});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await start(page,profile.port,profile.auto);
  pages.push({...profile,context,page,errors});
 }
 const all=[],fail=[];
 for(const theme of ['dark','light'])for(const [vw,vh] of sizes)for(const zoom of zooms){
  const w=Math.round(vw/zoom),h=Math.round(vh/zoom);
  for(const p of pages){
   const {page,name}=p;
   await page.setViewportSize({width:w,height:h});
   await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
   for(const recipe of recipes){
    await page.locator('#ddFormula').selectOption(recipe);
    for(const requirement of [false,true])for(const effects of [false,true]){
     await page.evaluate(({requirement,effects})=>{document.querySelector('#ddEligibilityDetails').open=requirement;document.querySelector('#ddDoseQuality').open=effects}, {requirement,effects});
     const m=await page.evaluate(()=>{
      const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,right:r.right}};
      const q=s=>document.querySelector(s),shell=q('.dd-shell'),side=q('.dd-sidebar'),lib=q('.dd-library'),crafting=q('.dd-crafting'),dose=q('#ddDose'),art=q('#ddArt'),req=q('#ddRequirements'),action=q('.dd-actions'),content=q('.dd-content');
      const visible=e=>!!e&&!e.hidden&&getComputedStyle(e).display!=='none';
      const children=[...lib.children].filter(visible);
      const last=children.at(-1);
      const width=document.documentElement.clientWidth;
      return {viewport:{w:width,h:document.documentElement.clientHeight},shell:rect(shell),side:rect(side),lib:rect(lib),crafting:rect(crafting),dose:rect(dose),art:rect(art),req:rect(req),action:rect(action),content:rect(content),shellScroll:shell.scrollHeight-shell.clientHeight,docOverflow:document.documentElement.scrollWidth-width,shellOverflow:shell.scrollWidth-shell.clientWidth,libInnerGap:lib.getBoundingClientRect().bottom-last.getBoundingClientRect().bottom,topRowGap:Math.abs(side.getBoundingClientRect().bottom-lib.getBoundingClientRect().bottom),grid:getComputedStyle(content).gridTemplateColumns,reqGrid:getComputedStyle(req).gridTemplateColumns,artFit:getComputedStyle(art).objectFit,close:rect(q('#ddClose')),craft:rect(q('#ddCraft')),useVisible:visible(q('#ddUse')),qualityVisible:visible(q('#ddDoseQuality'))};
     });
     const record={profile:name,theme,viewport:`${vw}x${vh}`,zoom,recipe,requirement,effects,...m};
     all.push(record);
     const issue=[];
     if(m.docOverflow>2||m.shellOverflow>2)issue.push('horizontal overflow');
     if(m.libInnerGap>20)issue.push('right inner gap '+m.libInnerGap.toFixed(1));
     if(m.artFit!=='contain')issue.push('art aspect fit');
     if(w>850&&m.art.w>201)issue.push('art oversized');
     if(w>1200&&m.topRowGap>100)issue.push('top row gap '+m.topRowGap.toFixed(1));
     if(m.close.right>m.shell.right+2||m.craft.right>m.shell.right+2)issue.push('action clipped');
     if(issue.length)fail.push({profile:name,theme,viewport:`${vw}x${vh}`,zoom,recipe,requirement,effects,issue});
    }
   }
   if(zoom===1&&name==='mid'&&shots.has(`${vw}x${vh}`)){
    await page.locator('#ddFormula').selectOption('essence');
    await page.evaluate(()=>{document.querySelector('#ddEligibilityDetails').open=true;document.querySelector('#ddDoseQuality').open=true});
    await page.screenshot({path:path.join(base,`${theme}-${vw}x${vh}.png`)});
    if(vw===1366){await page.locator('.dd-shell').evaluate(e=>e.scrollTop=e.scrollHeight);await page.screenshot({path:path.join(base,`${theme}-${vw}x${vh}-lower.png`)});await page.locator('.dd-shell').evaluate(e=>e.scrollTop=0)}
   }
  }
 }
 const summary={count:all.length,failCount:fail.length,fail:fail.slice(0,30),pageErrors:pages.map(p=>({profile:p.name,errors:p.errors})),maxDesktopTopRowGap:Math.max(...all.filter(x=>x.viewport.w>1200).map(x=>x.topRowGap)),maxInnerGap:Math.max(...all.map(x=>x.libInnerGap)),maxArt:Math.max(...all.map(x=>x.art.w)),scrollAt100:all.filter(x=>x.zoom===1&&x.profile==='mid'&&!x.requirement&&!x.effects&&x.recipe==='qi').map(x=>({theme:x.theme,viewport:x.viewport,scroll:x.shellScroll,topGap:x.topRowGap}))};
 fs.writeFileSync(path.join(base,process.env.DD_EDGE==='1'?'summary-edge.json':process.env.DD_TARGETED==='1'?'summary-targeted.json':'summary.json'),JSON.stringify(summary,null,2));
 console.log(JSON.stringify(summary));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
