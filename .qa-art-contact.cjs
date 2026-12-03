const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('fs'),path=require('path');
const files=[];
function visit(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){const name=path.join(dir,item.name);if(item.isDirectory())visit(name);else if(/\.(png|jpe?g|webp|svg)$/i.test(name))files.push(name.replace(/\\/g,'/'))}}
visit('img');
fs.mkdirSync('.qa-art-artifacts',{recursive:true});
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto('http://127.0.0.1:52100/index.html');
 const metadata=[];
 for(let start=0;start<files.length;start+=20){
  const chunk=files.slice(start,start+20);
  const data=await page.evaluate(async chunk=>{
   const dims=await Promise.all(chunk.map(async src=>{const im=new Image();im.src='/'+src;try{await im.decode();return [im.naturalWidth,im.naturalHeight]}catch{return [0,0]}}));
   document.head.innerHTML='<title>Kiểm kê mỹ thuật</title>';
   document.body.innerHTML='<main></main>';
   document.body.style='margin:0;background:#e5e0d3;color:#162520;font:13px Arial,sans-serif';
   const main=document.querySelector('main');main.style='display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:12px';
   chunk.forEach((src,i)=>{const card=document.createElement('div');card.style='background:#f6f2e8;border:1px solid #9b8d66;padding:6px;min-width:0';
    const img=new Image();img.src='/'+src;img.style='display:block;width:100%;height:160px;object-fit:contain;background:#17332c';
    const label=document.createElement('div');label.style='overflow-wrap:anywhere';label.textContent=src+' · '+dims[i].join('×');card.append(img,label);main.append(card)});
   await Promise.all([...main.querySelectorAll('img')].map(im=>im.decode().catch(()=>{})));
   return dims;
  },chunk);
  chunk.forEach((file,i)=>metadata.push({file,bytes:fs.statSync(file).size,width:data[i][0],height:data[i][1]}));
  await page.screenshot({path:`.qa-art-artifacts/contact-${Math.floor(start/20)+1}.png`,fullPage:true});
 }
 fs.writeFileSync('.qa-art-artifacts/asset-metadata.json',JSON.stringify(metadata,null,2));
 console.log(JSON.stringify({count:metadata.length,totalBytes:metadata.reduce((a,b)=>a+b.bytes,0),broken:metadata.filter(x=>!x.width).map(x=>x.file)}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
