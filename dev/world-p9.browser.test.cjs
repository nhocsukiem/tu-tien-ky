'use strict';
const {seedGameplayPreferences,serveGameplayFixture}=require('./gameplay-browser-fixture.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const ROOT=path.resolve(__dirname,'..');
const URL=process.env.QA_BASE_URL||'http://127.0.0.1:8765/index.html';
const OUT=process.env.QA_EVIDENCE_DIR?path.join(path.resolve(process.env.QA_EVIDENCE_DIR),'world-p9'):path.join(os.tmpdir(),'tham-uyen-test-evidence','world-p9');
fs.mkdirSync(OUT,{recursive:true});

async function start(page){
  await seedGameplayPreferences(page);
  if(!process.env.QA_BASE_URL)await serveGameplayFixture(page);
  await page.goto(URL);
  await page.waitForFunction(()=>window.SaveManager?.hasWriter?.()===true);
  await page.locator('#rAuto').click();
  await page.locator('#nameIn').fill('Lữ Khách');
  await page.locator('#rGo').click();
  await page.evaluate(()=>{stopAuto();S.paused=true;S.evT=1e9;S.pT=1e9;save()});
  await page.locator('#openWorld').click();
}

test('P9 map, data-driven markers and 5 viewports in both themes',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    for(const [width,height] of [[375,812],[390,844],[1024,768],[1280,800],[1920,1080]]){
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      const page=await context.newPage();
      const errors=[];
      page.on('pageerror',error=>errors.push(String(error)));
      await start(page);
      const before=await page.evaluate(()=>({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)}));
      for(const theme of ['dark','light']){
        await page.locator('#worldThemeChoice').selectOption(theme);
        const metrics=await page.evaluate(async()=>{
          const img=document.querySelector('.world-map-art img');
          const art=document.querySelector('.world-map-art');
          const hero=new Image();
          hero.src=new URL('img/world/world-hero.webp',location.href).href;
          await hero.decode();
          const thumbs=[...document.querySelectorAll('.world-location-thumb img')];
          await Promise.all(thumbs.map(image=>image.decode()));
          const places=WorldEngine.locations().filter(item=>WorldEngine.ancestors(item.id)[0]?.id==='world:phamtien');
          return {overflow:document.documentElement.scrollWidth-innerWidth,
            imageLoaded:img.complete&&img.naturalWidth>0,
            ratio:img.naturalWidth/img.naturalHeight,
            frameRatio:art.clientWidth/art.clientHeight,
            heroRatio:hero.naturalWidth/hero.naturalHeight,
            heroApplied:getComputedStyle(document.querySelector('.world-hero-art')).backgroundImage.includes('world-hero.webp'),
            thumbsLoaded:thumbs.length===places.filter(item=>item.thumbnailSrc).length&&thumbs.every(image=>image.naturalWidth>0&&image.naturalHeight>0),
            thumbSources:thumbs.map(image=>image.getAttribute('src')),
            expectedThumbSources:places.map(place=>place.thumbnailSrc).filter(Boolean),
            markers:document.querySelectorAll('.world-map-marker').length,
            mapped:places.filter(item=>item.mapPosition).length,
            theme:document.documentElement.dataset.theme,
            pageHeight:document.documentElement.scrollHeight};
        });
        assert.ok(metrics.overflow<=0,`${width} ${theme}: horizontal overflow ${metrics.overflow}`);
        assert.equal(metrics.imageLoaded,true);
        assert.equal(metrics.ratio,4/3);
        assert.ok(Math.abs(metrics.frameRatio-4/3)<.02);
        assert.equal(metrics.heroRatio,3);
        assert.equal(metrics.heroApplied,true);
        assert.equal(metrics.thumbsLoaded,true);
        assert.deepEqual(metrics.thumbSources,metrics.expectedThumbSources);
        assert.equal(metrics.markers,metrics.mapped);
        assert.equal(metrics.theme,theme);
        const header=await page.evaluate(()=>{
          const brand=document.querySelector('.world-brand').getBoundingClientRect();
          const select=document.querySelector('#worldThemeChoice').getBoundingClientRect();
          const back=document.querySelector('#worldBack').getBoundingClientRect();
          const bar=document.querySelector('.world-topbar').getBoundingClientRect();
          return {brandBottom:brand.bottom,selectTop:select.top,backTop:back.top,
            selectBottom:select.bottom,backBottom:back.bottom,
            selectHeight:select.height,backHeight:back.height,
            inside:select.left>=bar.left&&back.right<=bar.right};
        });
        assert.ok(Math.abs(header.selectTop-header.backTop)<=2,`${width} ${theme}: header controls not aligned`);
        assert.ok(header.selectHeight>=42&&header.backHeight>=42);
        assert.equal(header.inside,true);
        if(width<=620)assert.ok(header.brandBottom<header.selectTop,`${width} ${theme}: mobile header rows overlap`);
        if(width>=1024){
          const gap=await page.evaluate(()=>document.querySelector('.world-map-panel').getBoundingClientRect().bottom-document.querySelector('.world-side').getBoundingClientRect().bottom);
          assert.ok(gap<=2,`${width} ${theme}: empty space below location panel ${gap}px`);
        }
        await page.screenshot({path:path.join(OUT,`after-${theme}-${width}x${height}.png`),fullPage:true});
        console.log(JSON.stringify({width,height,theme,pageHeight:metrics.pageHeight,markers:metrics.markers}));
      }
      assert.deepEqual(await page.evaluate(()=>({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)})),before);
      await page.getByRole('button',{name:'Chọn vị trí Cốc Tụ Linh trên bản đồ'}).click();
      assert.equal(await page.evaluate(()=>S.world.currentLocationId),'location:coctu');
      assert.deepEqual(await page.evaluate(()=>({m:S.m,qi:S.qi,stone:S.stone,ee:JSON.stringify(S.ee)})),before);
      await page.evaluate(()=>{
        ContentRegistry.register({id:'location:uitest',type:'location',parentId:'region:thanhson',name:'Điểm thử UI',mapPosition:{x:50,y:50}});
        WorldUI.render();
      });
      assert.equal(await page.locator('.world-map-marker').count(),5);
      assert.equal(await page.locator('.world-location').count(),5);
      await page.locator('#worldBack').click();
      assert.equal(await page.evaluate(()=>ScreenManager.current()),'cultivation');
      assert.deepEqual(errors,[]);
      await context.close();
    }
  }finally{await browser.close()}
});

test('P9 reconstructed P5 before views for visual comparison',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    for(const [width,height] of [[390,844],[1280,800]]){
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
      const page=await context.newPage();
      await start(page);
      await page.evaluate(()=>{
        const art=document.querySelector('.world-map-art');
        art.querySelector('img').hidden=true;
        art.querySelector('.world-map-markers').hidden=true;
        for(const name of ['world-orbit world-orbit-one','world-orbit world-orbit-two']){
          const orbit=document.createElement('div');orbit.className=name;art.append(orbit);
        }
        const glyph=document.createElement('span');glyph.className='world-map-glyph';glyph.textContent='山';art.append(glyph);
      });
      await page.addStyleTag({content:`
        .world-shell{max-width:1320px;padding:30px 24px 52px}
        .world-hero{min-height:204px;padding:34px 38px}
        .world-breadcrumb{margin:25px 0 22px}
        .world-grid{grid-template-columns:minmax(0,1.24fr) minmax(330px,1fr);gap:20px}
        .world-map-panel,.world-current,.world-catalog{padding:22px}
        .world-section-heading{margin-bottom:18px}
        .world-map-art{height:clamp(330px,38vw,490px);aspect-ratio:auto;display:grid;place-items:center;background:radial-gradient(circle at 52% 54%,color-mix(in srgb,var(--jade) 25%,transparent),transparent 27%),linear-gradient(150deg,color-mix(in srgb,var(--jade-deep) 73%,#080e0d),#091613)}
        .world-map-art::after{display:none}.world-map-art::before{content:"";position:absolute;inset:0;opacity:.25;background:repeating-linear-gradient(120deg,transparent 0 26px,color-mix(in srgb,var(--gold) 18%,transparent) 27px,transparent 28px 52px)}
        .world-map-glyph{position:relative;color:color-mix(in srgb,var(--gold) 80%,#fff);font-size:clamp(110px,15vw,225px);line-height:1;text-shadow:0 12px 35px #071410}
        .world-orbit{position:absolute;left:50%;top:50%;width:56%;aspect-ratio:1;border:1px solid color-mix(in srgb,var(--gold) 45%,transparent);border-radius:50%;transform:translate(-50%,-50%) rotate(-18deg)}
        .world-orbit-two{width:83%;border-color:color-mix(in srgb,var(--jade) 42%,transparent)}
        .world-side{gap:20px}.world-resources{margin-top:18px}.world-locations{gap:10px;margin-top:16px}
        .world-location{grid-template-columns:minmax(0,1fr) auto;gap:12px;padding:14px}.world-location-thumb{display:none}
        .world-footer{margin-top:28px;padding-top:18px}
        @media(max-width:850px){.world-grid{grid-template-columns:1fr}.world-map-art{height:380px}.world-side{grid-template-columns:1fr}}
        @media(max-width:620px){.world-shell{padding:16px 14px 34px}.world-hero{min-height:0;padding:25px 22px}.world-traveler{margin-top:24px;padding:11px 13px}.world-breadcrumb{margin:18px 0}.world-map-panel,.world-current,.world-catalog{padding:17px}.world-map-art{height:310px}.world-location{grid-template-columns:1fr}.world-location button{width:100%}}
      `});
      for(const theme of ['dark','light']){
        await page.locator('#worldThemeChoice').selectOption(theme);
        await page.screenshot({path:path.join(OUT,`before-reconstructed-${theme}-${width}x${height}.png`),fullPage:true});
      }
      await context.close();
    }
  }finally{await browser.close()}
});
