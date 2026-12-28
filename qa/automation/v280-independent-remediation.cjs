'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const base=process.env.V280_TARGET_URL||'http://127.0.0.1:8765/';
const save=fs.readFileSync(path.join(root,'qa/fixtures/final/generated-v272.save'),'utf8');
const evidence=path.join(root,'qa/evidence/v280-independent-remediation');
fs.mkdirSync(evidence,{recursive:true});
const results=[];
async function open(engine,viewport={width:1280,height:720}){
  const browser=await engine.launch({headless:true});
  const context=await browser.newContext({viewport});
  await context.addInitScript(raw=>{
    localStorage.setItem('thamuyen_analytics_choice','declined');
    if(!localStorage.getItem('tutien_save_v2'))localStorage.setItem('tutien_save_v2',raw);
    if(!localStorage.getItem('tutien_changelog_ack_v1'))localStorage.setItem('tutien_changelog_ack_v1',JSON.stringify({version:'2.8.0'}));
  },save);
  if(base.startsWith('http://127.0.0.1:8765/'))await context.route(base+'**',route=>{
    const url=new URL(route.request().url());
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.fulfill({status:404,body:'Not found'});
    const type={'.html':'text/html','.css':'text/css','.js':'application/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';
    return route.fulfill({status:200,contentType:type,body:fs.readFileSync(file)});
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base,{waitUntil:'load',timeout:30000});
  if(await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();
  await page.locator('#continueGame').click();
  return {browser,context,page,errors};
}
async function run(name,engine,fn,viewport){if(process.env.V280_ONLY&&!name.includes(process.env.V280_ONLY))return;let s;try{s=await open(engine,viewport);const detail=await fn(s);assert.deepEqual(s.errors,[]);results.push({name,status:'PASS',detail})}catch(e){results.push({name,status:'FAIL',detail:e.stack||String(e)})}finally{await s?.browser.close()}}
async function main(){
  for(const [label,engine] of [['chromium',chromium],['webkit',webkit]]){
    await run(label+' modal state and decimal',engine,async({page})=>{
      const v=await page.evaluate(()=>{
        stopAuto();S.paused=true;S.qi=ProgressiveCultivation.target(S);S.daoCo.preparation.purity=72.34500000000028;render();
        $('ddPanel').hidden=false;ddPanel.hidden=false;globalThis.ddPanel=$('ddPanel');render();const blocked=$('daoCoPurity').disabled;
        closeDanDao();const unblocked=!$('daoCoPurity').disabled;
        return {blocked,unblocked,value:$('daoCoPurityValue').textContent};
      });
      assert.equal(v.blocked,true);assert.equal(v.unblocked,true);assert.doesNotMatch(v.value,/345000000/);
      return v;
    });
    await run(label+' seclusion duration and goal',engine,async({page})=>{
      await page.evaluate(()=>{stopAuto();S.paused=true;S.qi=0;render();SeclusionUI.prepare()});
      await page.locator('#scDuration').selectOption('condition');
      assert.match(await page.locator('#scEstimate').innerText(),/Mục tiêu:/);
      await page.locator('#scStart').click();
      assert.match(await page.locator('#scModeStatus').innerText(),/điều kiện dừng/);
      const saved=await page.evaluate(()=>S.seclusion.durationKind);
      assert.equal(saved,'condition');
      return saved;
    });
    await run(label+' paths, stats and warning',engine,async({page})=>{
      await page.evaluate(()=>{stopAuto();S.paused=true;S.realm=1;S.qi=0;S.stone=10;S.fails=2;render();DaoNghiepUI.open('paths')});
      assert.equal(await page.locator('.dn-path-art img').count(),4);
      await page.waitForFunction(()=>[...document.querySelectorAll('.dn-path-art img')].every(image=>image.complete&&image.naturalWidth===600&&image.naturalHeight===400),null,{timeout:15000});
      const images=await page.locator('.dn-path-art img').evaluateAll(images=>images.map(image=>({ok:image.complete&&image.naturalWidth===600&&image.naturalHeight===400,src:image.getAttribute('src')})));
      assert(images.every(item=>item.ok));
      await page.locator('[data-dn-action="path"][data-id="sword"]').click();
      assert.match(await page.locator('[data-dn-action="path"][data-id="sword"]').innerText(),/Đạo đang tu/);
      assert.match(await page.locator('[data-dn-action="path"][data-id="body"]').innerText(),/Đổi đạo/);
      if(label==='chromium'){
        await page.evaluate(()=>document.documentElement.dataset.theme='light');
        await page.screenshot({path:path.join(evidence,'path-selected-light-1280x720.png')});
      }
      await page.locator('#closeDaoNghiep').click();
      assert.match(await page.locator('#brkFailureWarning').innerText(),/2\/3/);
      await page.locator('#shortcutStats').click();
      assert.match(await page.locator('#statsPath').innerText(),/Kiếm Tu/);
      return images;
    });
    await run(label+' interrupted batch disclosure',engine,async({page})=>{
      await page.evaluate(()=>{stopAuto();S.paused=true;S.batchPending={kind:'explore',total:10,done:2};S.ev=0;save()});
      await page.reload({waitUntil:'load'});
      if(await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();
      await page.locator('#continueGame').click();
      const reloadState=await page.evaluate(()=>({pending:S.batchPending,ev:S.ev,notice:$('evBatch').textContent,hidden:$('evBatch').hidden,log:S.log[0]?.t}));
      assert.match(reloadState.notice,/2\/10/,JSON.stringify(reloadState));
      await page.evaluate(()=>{S.ev=null;render()});
      assert.match(await page.evaluate(()=>S.log[0].t),/8 lượt chưa thực hiện/);
      assert.equal(await page.evaluate(()=>S.batchPending),undefined);
      return 'Reload disclosed eight unspent trips without replaying rewards';
    });
    await run(label+' history, journal and world labels',engine,async({page})=>{
      await page.evaluate(()=>{stopAuto();S.paused=true;showMenu();Changelog.open($('openChangelogMenu'))});
      await page.locator('#changelogHistory').click();
      const direction=await page.locator('.changelog-history-list button').first().evaluate(node=>getComputedStyle(node).flexDirection);
      assert.equal(direction,'column');
      await page.locator('#closeChangelog').click();
      await page.locator('#continueGame').click();
      await page.locator('#expandJournal').click();
      await page.locator('#readerFilters label').nth(2).click();
      await page.locator('#closeJournal').click();
      assert.equal(await page.locator('#journalAll').isChecked(),true);
      await page.evaluate(()=>WorldUI.open());
      assert.match(await page.locator('#worldHudQi').locator('..').innerText(),/Tu vi cảnh giới/);
      return {direction,journal:'all',world:'whole realm labelled'};
    });
    await run(label+' batch month ranges synthetic',engine,async({page})=>{
      const ranges=await page.evaluate(()=>{
        stopAuto();S.paused=true;const batch={month:S.m,scrollLog:false};$('batchLog').replaceChildren();
        const first=S.m;S.m+=3;appendBatchRow(batch,first,'Lượt một','');
        const second=S.m;S.m+=3;appendBatchRow(batch,second,'Lượt hai','');
        return [...$('batchLog').querySelectorAll('li small')].map(node=>node.textContent);
      });
      assert(ranges.length>=2,JSON.stringify(ranges));
      const values=ranges.slice(0,2).map(text=>[...text.matchAll(/\d+/g)].map(match=>Number(match[0])));
      assert.equal(values[1][0],values[0][1]+1,JSON.stringify(ranges));
      return ranges;
    });
    await run(label+' seclusion event journal single receipt',engine,async({page})=>{
      const result=await page.evaluate(()=>{
        stopAuto();S.paused=true;S.realm=1;S.life=260;S.qi=500;S.seclusion=Seclusion.fresh();S.seclusion.active=true;S.seclusion.instability=70;
        const state=EventEngine.ensureState(S);state.pending='ee_seclusion_qi_deviation';state.pendingActivity='quan';
        const before=S.log.length,choice=EventEngine.choose(S,'stabilize_exit');
        return {choice,added:S.log.length-before,lines:S.log.slice(0,3).map(item=>item.t)};
      });
      assert.equal(result.choice.ok,true,JSON.stringify(result));
      assert.equal(result.added,1,JSON.stringify(result));
      return result;
    });
  }
  const sizes=[[320,568],[360,640],[375,667],[390,844],[412,915],[844,390],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080]];
  for(const [width,height] of sizes){
    await run('chromium layout '+width+'x'+height,chromium,async({page})=>{
      await page.evaluate(()=>{stopAuto();S.paused=true;S.realm=1;render();DaoNghiepUI.open('paths')});
      await page.waitForFunction(()=>[...document.querySelectorAll('.dn-path-art img')].every(image=>image.complete&&image.naturalWidth===600&&image.naturalHeight===400),null,{timeout:10000});
      const measure=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+2,dialog:$('daoNghiepDialog').getBoundingClientRect().toJSON(),images:[...document.querySelectorAll('.dn-path-art img')].map(i=>i.complete&&i.naturalWidth===600&&i.naturalHeight===400)}));
      assert.equal(measure.overflow,false);assert(measure.images.every(Boolean));
      if(width===320||width===1280)await page.screenshot({path:path.join(evidence,'paths-'+width+'x'+height+'.png')});
      return measure;
    },{width,height});
  }
  await run('chromium entry landscape 844x390',chromium,async({page})=>{
    await page.evaluate(()=>showMenu());
    assert.equal(await page.locator('#roll').isVisible(),true);
    assert.equal(await page.locator('.entry-utilities').evaluate(node=>node.open),false);
    await page.screenshot({path:path.join(evidence,'entry-844x390.png')});
    return await page.evaluate(()=>({name:$('nameIn').getBoundingClientRect().toJSON(),overflow:document.documentElement.scrollWidth>innerWidth+2}));
  },{width:844,height:390});
  await run('chromium map 320x568',chromium,async({page})=>{
    await page.evaluate(()=>{stopAuto();WorldUI.open()});
    const positions=await page.locator('.world-map-marker').evaluateAll(nodes=>nodes.map(node=>{const r=node.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}));
    assert(positions.length>=4);
    for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){
      const a=positions[i],b=positions[j];assert(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y);
    }
    await page.screenshot({path:path.join(evidence,'world-320x568.png')});
    return positions;
  },{width:320,height:568});
  await run('chromium inventory 320x568',chromium,async({page})=>{
    await page.locator('#bBag').click();
    const before=await page.locator('#bag .card').boundingBox();
    const filters=page.locator('#bagFilter button');
    assert(await filters.count()>1);
    await filters.nth(1).click();
    const after=await page.locator('#bag .card').boundingBox();
    assert(Math.abs(before.height-after.height)<2);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
    await page.screenshot({path:path.join(evidence,'inventory-320x568.png')});
    return {before:before.height,after:after.height};
  },{width:320,height:568});
  console.log(JSON.stringify(results,null,2));
  fs.writeFileSync(path.join(evidence,'results.json'),JSON.stringify(results,null,2));
  if(results.some(row=>row.status==='FAIL'))process.exitCode=1;
}
main().catch(error=>{console.error(error);process.exitCode=1});
