'use strict';
const {seedGameplayPreferences}=require('./gameplay-browser-fixture.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const root=path.resolve(__dirname,'..');
const fileUrl='file:///'+path.join(root,'index.html').replace(/\\/g,'/').replace(/ /g,'%20');
const save={root:'Chân linh căn',m:960,qi:500,stone:10,life:120,realm:2,log:[],name:'Lữ Khách',
  paused:true,mult:1.2,dead:true,dmsg:'Thọ nguyên cạn kiệt, ngươi tọa hóa.',pts:7,legacy:7,
  gen:1,rolling:false,alch:12,milestones:[{gen:1,realm:1,name:'Trúc Cơ',age:30,quality:'Địa Đạo Trúc Cơ'},
    {gen:1,realm:2,name:'Kim Đan',age:62,quality:'Kim Đan III Phẩm'}]};
async function loadDeath(page,url){
  await seedGameplayPreferences(page);
  await page.goto(url);
  await page.waitForFunction(()=>typeof LinhDuoc!=='undefined'&&typeof showMenu==='function');
  await page.evaluate(saved=>{
    localStorage.setItem('tutien_save_v2',JSON.stringify(saved));
    showMenu();
  },save);
  try{await page.locator('#deathSharePreview').waitFor({state:'visible',timeout:8000})}
  catch(error){
    console.error('Death share state',await page.evaluate(()=>({
      status:document.querySelector('#deathShareStatus')?.textContent,
      share:document.querySelector('#deathShareButton')?.textContent,
      dead:typeof S==='object'&&S.dead,
      art:typeof DEATH_ACHIEVEMENT_ART,
    })));
    throw error;
  }
  assert.equal(await page.locator('#deathShare').isVisible(),true);
  assert.match(await page.locator('#deathSharePreview').getAttribute('src'),/^data:image\/png;base64,/);
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'fxt');
  assert.equal(await page.locator('#fxres').evaluate(element=>element.scrollTop),0);
}

test('death card exports a real PNG when the game is opened as a local file',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',error=>errors.push(String(error)));
    await loadDeath(page,fileUrl);
    assert.equal(await page.locator('#deathShareButton').isVisible(),true);
    const summary=await page.evaluate(async()=>{
      S.log=[{kind:'alchemy',t:'Luyện thành công 1 viên Tụ Linh Đan'},
        {kind:'herb',t:'Thu 1 gốc Thanh Nguyên Thảo'}];
      S.world.progress.exploreVisits=23;
      return (await DeathShare.make(S)).summary;
    });
    assert.deepEqual([summary.realmIndex,summary.alchemySuccess,summary.harvests,summary.visits],[2,1,1,23]);
    assert.equal(summary.name,'Lữ Khách');
    assert.equal(summary.realm,'Kết Đan');
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#deathDownloadButton').click();
    const download=await downloadPromise;
    assert.equal(download.suggestedFilename(),'tham-uyen-kiep-1.png');
    const bytes=fs.readFileSync(await download.path());
    assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1200,1320]);
    assert.deepEqual(errors,[]);
    await context.close();
  }finally{await browser.close()}
});

test('share action sends only the PNG file when file sharing is supported',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844}});
    const page=await context.newPage();
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'canShare',{value:data=>data.files?.[0]?.type==='image/png'});
      Object.defineProperty(navigator,'share',{value:async data=>{
        window.sharedPayload={keys:Object.keys(data),type:data.files?.[0]?.type,count:data.files?.length};
      }});
    });
    await loadDeath(page,fileUrl);
    await page.locator('#deathShareButton').click();
    assert.deepEqual(await page.evaluate(()=>window.sharedPayload),
      {keys:['files'],type:'image/png',count:1});
    assert.match(await page.locator('#deathShareStatus').innerText(),/Đã gửi ảnh/);
    await context.close();
  }finally{await browser.close()}
});

test('share action copies only the PNG when native file sharing is unavailable',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844}});
    const page=await context.newPage();
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'share',{value:undefined});
      window.ClipboardItem=class{constructor(data){this.types=Object.keys(data);this.file=data['image/png']}};
      Object.defineProperty(navigator,'clipboard',{value:{write:async items=>{
        window.copiedPayload={count:items.length,types:items[0].types,fileType:items[0].file.type};
      }}});
    });
    await loadDeath(page,fileUrl);
    assert.equal(await page.locator('#deathShareButton').innerText(),'Sao chép ảnh');
    await page.locator('#deathShareButton').click();
    assert.deepEqual(await page.evaluate(()=>window.copiedPayload),
      {count:1,types:['image/png'],fileType:'image/png'});
    assert.match(await page.locator('#deathShareStatus').innerText(),/Đã sao chép ảnh PNG/);
    await context.close();
  }finally{await browser.close()}
});

test('share action downloads the PNG if copying is denied',async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
    const page=await context.newPage();
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'share',{value:undefined});
      window.ClipboardItem=class{constructor(data){this.types=Object.keys(data)}};
      Object.defineProperty(navigator,'clipboard',{value:{write:async()=>{throw Error('denied')}}});
    });
    await loadDeath(page,fileUrl);
    const downloadPromise=page.waitForEvent('download');
    await page.locator('#deathShareButton').click();
    const download=await downloadPromise;
    assert.equal(download.suggestedFilename(),'tham-uyen-kiep-1.png');
    assert.match(await page.locator('#deathShareStatus').innerText(),/ảnh PNG đã được tải về/);
    await context.close();
  }finally{await browser.close()}
});
