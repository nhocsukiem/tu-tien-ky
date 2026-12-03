const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe'});
 const page=await browser.newPage();await page.goto('http://127.0.0.1:52100/index.html');
 for(const item of [
  {source:'garden-bed-source.png',target:'garden-bed.webp',width:1280,height:720,quality:.79},
  {source:'seed-source.png',target:'spirit-seed.webp',width:320,height:320,quality:.86},
  {source:'garden-bed-hole-source.png',target:'garden-bed-hole.webp',width:1280,height:720,quality:.79},
 ]){
  if(!fs.existsSync('img/cinema/'+item.source))continue;
  const result=await page.evaluate(async item=>{
   const image=new Image();image.src='/img/cinema/'+item.source;await image.decode();
   const canvas=document.createElement('canvas');canvas.width=item.width;canvas.height=item.height;
   const context=canvas.getContext('2d');
   const sourceRatio=image.naturalWidth/image.naturalHeight,targetRatio=item.width/item.height;
   let sx=0,sy=0,sw=image.naturalWidth,sh=image.naturalHeight;
   if(sourceRatio>targetRatio){sw=sh*targetRatio;sx=(image.naturalWidth-sw)/2}
   else{sh=sw/targetRatio;sy=(image.naturalHeight-sh)/2}
   context.drawImage(image,sx,sy,sw,sh,0,0,item.width,item.height);
   const alpha=context.getImageData(0,0,1,1).data[3];
   return {data:canvas.toDataURL('image/webp',item.quality).split(',')[1],alpha,sourceSize:[image.naturalWidth,image.naturalHeight]};
  },item);
  const path='img/cinema/'+item.target;fs.writeFileSync(path,Buffer.from(result.data,'base64'));
  console.log(JSON.stringify({path,bytes:fs.statSync(path).size,alpha:result.alpha,sourceSize:result.sourceSize}));
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
