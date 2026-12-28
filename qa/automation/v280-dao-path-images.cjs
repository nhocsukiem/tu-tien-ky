'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const base=process.env.V280_TARGET_URL||'https://tu-tien-ky-omega.vercel.app/';
const live=!!process.env.V280_TARGET_URL;
const evidence=path.join(root,'qa/evidence/v280-dao-assets',live?'staging':'local');
fs.mkdirSync(evidence,{recursive:true});
const fixture=fs.readFileSync(path.join(root,'qa/fixtures/final/generated-v272.save'),'utf8');
const expected=[
  ['sword','Kiếm Tu','kiem-tu.webp','46f3aa2477a820b0eac92e3b85eb54094198e29c16fcef8dad35a960a614db35'],
  ['body','Thể Tu','the-tu.webp','4fe507d9ad4abf8509395eb531aa981a942947dc541016a37c9cb87feec67f40'],
  ['magic','Pháp Tu','phap-tu.webp','9dc4be5b3f54506109dec8393ea16a1edfcd2f5153080c4424915d0969bfa1f2'],
  ['pill','Đan Tu','dan-tu.webp','0244aacf0dc3e4d5dd43ce76a11fc117fa0bfd57759f2bcd1797234a38acf235']
];
for(const [, ,file,sha] of expected){
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'img/v280',file))).digest('hex'),sha);
}
const sizes=[[1280,720],[1366,768],[1920,1080],[320,568],[360,640],[390,844],[412,915]];
const results=[];
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function session(engine,width=1280,height=720,options={}){
  const context=await engine.newContext({viewport:{width,height},reducedMotion:'reduce'});
  await context.addInitScript(raw=>{
    if(!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',raw);
    localStorage.setItem('thamuyen_analytics_choice','declined');
    localStorage.setItem('tutien_changelog_ack_v1','v2.8.0');
  },fixture);
  if(!live)await context.route(base+'**',async route=>{
    const url=new URL(route.request().url());
    const name=path.basename(url.pathname);
    if(options.fail===name&&url.pathname.startsWith('/img/v280/'))return route.fulfill({status:404,body:'Missing artwork'});
    if(options.slow&&expected.some(([, ,file])=>file===name))await sleep(1200);
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
    const type={'.html':'text/html','.css':'text/css','.js':'application/javascript','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'}[path.extname(file)]||'application/octet-stream';
    return route.fulfill({status:200,contentType:type,body:fs.readFileSync(file)});
  });
  const page=await context.newPage(),errors=[],failed=[],http=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('requestfailed',request=>{if(request.url().startsWith(base))failed.push(request.url())});
  page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400)http.push({url:response.url(),status:response.status()})});
  page.setDefaultTimeout(10000);
  await page.goto(base,{waitUntil:'load',timeout:30000});
  await page.waitForFunction(()=>SaveManager.isCurrent(),null,{timeout:10000});
  await page.locator('#continueGame').click();
  await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;EventEngine.setEnabled(false);render()});
  return {context,page,errors,failed,http};
}
async function inspect(page){
  await page.waitForFunction(()=>document.querySelectorAll('.dn-path-art[data-state=ready]').length===4,null,{timeout:15000});
  const data=await page.evaluate(()=>{
    const cards=[...document.querySelectorAll('#daoNghiepBody .dn-grid:first-of-type .dn-card')];
    const inside=(child,parent)=>{const a=child.getBoundingClientRect(),b=parent.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1};
    const rows=cards.map(card=>{
      const frame=card.querySelector('.dn-path-art'),image=frame?.querySelector('img'),label=card.querySelector('h4'),description=card.querySelector('p'),compat=card.querySelector('small'),button=card.querySelector('button');
      const box=frame?.getBoundingClientRect();
      const canvas=document.createElement('canvas');canvas.width=16;canvas.height=16;
      const ctx=canvas.getContext('2d');if(image?.naturalWidth)ctx.drawImage(image,0,0,16,16);
      const pixels=[...ctx.getImageData(0,0,16,16).data];
      return {name:label?.textContent,src:image?.currentSrc,naturalWidth:image?.naturalWidth,naturalHeight:image?.naturalHeight,complete:image?.complete,
        width:box?.width,height:box?.height,fit:getComputedStyle(image).objectFit,state:frame?.dataset.state,
        textInside:[label,description,compat,button].every(node=>node&&inside(node,card)),
        signature:pixels.reduce((value,pixel)=>Math.imul(value^pixel,16777619)>>>0,2166136261),
        disabled:button?.disabled,selected:card.getAttribute('aria-selected')};
    });
    return {rows,bodyWidth:document.getElementById('daoNghiepBody').clientWidth,bodyScrollWidth:document.getElementById('daoNghiepBody').scrollWidth,docWidth:document.documentElement.scrollWidth,viewport:innerWidth};
  });
  assert.equal(data.rows.length,4);
  for(let index=0;index<4;index++){
    const row=data.rows[index],[,name,file]=expected[index];
    assert.equal(row.name,name);assert.ok(row.src.endsWith('/img/v280/'+file),row.src);
    assert.equal(row.naturalWidth,600);assert.equal(row.naturalHeight,400);assert.equal(row.complete,true);
    assert.equal(row.state,'ready');assert.equal(row.fit,'contain');assert.ok(row.width>80&&Math.abs(row.width/row.height-1.5)<.03);
    assert.equal(row.textInside,true,name+' text outside card');
  }
  assert.equal(new Set(data.rows.map(row=>row.signature)).size,4,'decoded artworks must be distinct');
  assert.ok(data.bodyScrollWidth<=data.bodyWidth+1,'unexpected modal horizontal scrolling');
  assert.ok(data.docWidth<=data.viewport+1,'unexpected document horizontal scrolling');
  assert.ok(Math.max(...data.rows.map(row=>row.width))-Math.min(...data.rows.map(row=>row.width))<1,'image widths differ');
  assert.ok(Math.max(...data.rows.map(row=>row.height))-Math.min(...data.rows.map(row=>row.height))<1,'image heights differ');
  return data;
}
async function run(name,engine,fn,options={}){
  let s;
  try{s=await session(engine,options.width||1280,options.height||720,options);const detail=await fn(s);assert.deepEqual(s.errors,[]);assert.deepEqual(s.failed,[]);if(!options.fail)assert.deepEqual(s.http,[]);results.push({name,status:'PASS',detail})}
  catch(error){results.push({name,status:'FAIL',detail:error.stack||String(error),pageErrors:s?.errors,failedRequests:s?.failed,http:s?.http})}
  finally{await s?.context.close()}
}
(async()=>{
  for(const [browserName,engineType] of [['chromium',chromium],['webkit',webkit]]){
    const browser=await engineType.launch({headless:true});
    for(const [width,height] of sizes){
      await run(browserName+' paths '+width+'x'+height,browser,async({page})=>{
        const states=[];
        for(const theme of ['light','dark']){
          await page.evaluate(value=>applyTheme(value),theme);
          await page.locator('#shortcutDaoNghiep').click();
          const data=await inspect(page);
          assert.ok(data.rows.every(row=>row.disabled&&!JSON.parse(row.selected)),'old save must remain locked at realm 0');
          if(browserName==='chromium'&&((width===1920&&theme==='dark')||(width===390&&theme==='light')||(width===390&&theme==='dark'))){
            await page.screenshot({path:path.join(evidence,`paths-${width}-${theme}-top.png`)});
            if(width===390){await page.locator('#daoNghiepBody').evaluate(element=>{element.scrollTop=element.scrollHeight});await page.screenshot({path:path.join(evidence,`paths-${width}-${theme}-bottom.png`)})}
          }
          states.push({theme,rows:data.rows.map(({name,src,naturalWidth,naturalHeight,width,height,signature})=>({name,src,naturalWidth,naturalHeight,width,height,signature}))});
          await page.locator('#closeDaoNghiep').click();
        }
        return {width,height,states};
      },{width,height});
    }
    await run(browserName+' select change reload and tabs',browser,async({page})=>{
      await page.evaluate(()=>{S.realm=1;S.stone=20;DaoCo.restore(S);render();save()});
      await page.locator('#shortcutDaoNghiep').click();await inspect(page);
      assert.equal(await page.locator('[data-dn-action=path][data-id=sword]').isEnabled(),true);
      await page.locator('[data-dn-action=path][data-id=sword]').click();
      assert.equal(await page.evaluate(()=>DaoNghiep.data(S).path),'sword');
      const before=await page.evaluate(()=>({stone:S.stone,month:S.m}));
      await page.locator('[data-dn-action=path][data-id=body]').click();
      await page.locator('#cfy').click();
      assert.equal(await page.evaluate(()=>DaoNghiep.data(S).path),'body');
      const after=await page.evaluate(()=>({stone:S.stone,month:S.m}));
      assert.equal(after.stone,before.stone-3);assert.equal(after.month,before.month+12);
      const selected=await inspect(page);assert.equal(selected.rows[1].selected,'true');
      for(const [tab,heading] of [['techniques','Công Pháp'],['artifacts','Pháp Bảo'],['core','Kết Đan']]){
        await page.locator('[data-dn-tab='+tab+']').click();assert.match(await page.locator('#daoNghiepBody h3').first().innerText(),new RegExp(heading));
      }
      await page.locator('[data-dn-tab=paths]').click();await inspect(page);
      await page.locator('#closeDaoNghiep').click();
      await page.reload({waitUntil:'load'});await page.waitForFunction(()=>SaveManager.isCurrent());
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'start');
      await page.locator('#continueGame').click();await page.locator('#shortcutDaoNghiep').click();
      const reloaded=await inspect(page);assert.equal(reloaded.rows[1].selected,'true');
      await page.locator('[data-dn-action=seclude]').click();
      assert.equal(await page.locator('#seclusionDialog').isVisible(),true);
      await page.locator('#scClose').click();
      return {before,after,path:'body',reload:'PASS',tabs:'PASS',seclusion:'PASS'};
    });
    await run(browserName+' legacy image cache',browser,async({page})=>{
      const cached=await page.evaluate(async()=>Promise.all(['sword','body','magic','pill'].map(async id=>{
        const response=await fetch('img/v280/path-'+id+'.jpg');return response.ok;
      })));
      assert.deepEqual(cached,[true,true,true,true]);
      await page.locator('#shortcutDaoNghiep').click();
      const data=await inspect(page);
      assert.ok(data.rows.every(row=>row.src.endsWith('.webp')));
      return {legacyJpgCached:4,newWebpRendered:4};
    });
    if(!live){
      await run(browserName+' slow image network',browser,async({page})=>{
        await page.locator('#shortcutDaoNghiep').click();
        const initial=await page.locator('.dn-path-art').evaluateAll(elements=>elements.map(element=>({width:element.getBoundingClientRect().width,height:element.getBoundingClientRect().height,text:element.querySelector('.dn-path-status').textContent})));
        assert.equal(initial.length,4);assert.ok(initial.every(row=>row.width>80&&row.text.includes('Đang tải ảnh')));
        const loaded=await inspect(page);
        for(let index=0;index<4;index++){assert.ok(Math.abs(initial[index].width-loaded.rows[index].width)<1);assert.ok(Math.abs(initial[index].height-loaded.rows[index].height)<1)}
        return {loadingLabel:'visible',layoutShift:false,images:4};
      },{slow:true,width:390,height:844});
      await run(browserName+' missing image fallback',browser,async({page,http})=>{
        await page.locator('#shortcutDaoNghiep').click();
        await page.waitForFunction(()=>document.querySelectorAll('.dn-path-art[data-state=ready]').length===3&&document.querySelectorAll('.dn-path-art[data-state=error]').length===1);
        const fallback=await page.locator('.dn-path-art[data-state=error]').evaluate(frame=>({name:frame.getAttribute('aria-label'),text:frame.querySelector('.dn-path-status').textContent,imageHidden:frame.querySelector('img').hidden,width:frame.getBoundingClientRect().width,height:frame.getBoundingClientRect().height}));
        assert.equal(fallback.name,'Thể Tu');assert.match(fallback.text,/chưa tải được/);assert.equal(fallback.imageHidden,true);
        assert.ok(fallback.width>80&&Math.abs(fallback.width/fallback.height-1.5)<.03);
        assert.equal(http.length,1);assert.equal(http[0].status,404);
        return fallback;
      },{fail:'the-tu.webp'});
    }
    await browser.close();
  }
  fs.writeFileSync(path.join(evidence,'results.json'),JSON.stringify({base,live,results},null,2));
  console.log(JSON.stringify({total:results.length,passed:results.filter(row=>row.status==='PASS').length,failed:results.filter(row=>row.status==='FAIL').map(row=>({name:row.name,detail:row.detail.slice(0,450)}))},null,2));
  if(results.some(row=>row.status==='FAIL'))process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=2});
