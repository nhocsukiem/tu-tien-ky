'use strict';
// One-off asset export: node dev/optimize-world-map.cjs <source.png> [output.webp]
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const source=process.argv[2];
const output=process.argv[3]||path.join(__dirname,'../img/world/dong-chau-thanh-son.webp');
if(!source)throw new Error('Pass the user supplied PNG path');
(async()=>{
  const bytes=fs.readFileSync(source);
  const browser=await chromium.launch({executablePath});
  try{
    const page=await browser.newPage();
    const result=await page.evaluate(async base64=>{
      const image=new Image();
      image.src='data:image/png;base64,'+base64;
      await image.decode();
      if(image.naturalWidth*3!==image.naturalHeight*4)throw new Error('Source is not 4:3');
      const canvas=document.createElement('canvas');
      canvas.width=image.naturalWidth;
      canvas.height=image.naturalHeight;
      canvas.getContext('2d').drawImage(image,0,0);
      return {width:canvas.width,height:canvas.height,data:canvas.toDataURL('image/webp',.88)};
    },bytes.toString('base64'));
    if(!result.data.startsWith('data:image/webp;base64,'))throw new Error('Browser WebP encoder unavailable');
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,Buffer.from(result.data.split(',')[1],'base64'));
    console.log(JSON.stringify({sourceBytes:bytes.length,outputBytes:fs.statSync(output).size,width:result.width,height:result.height,output}));
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
