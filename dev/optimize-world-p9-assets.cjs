'use strict';
// node dev/optimize-world-p9-assets.cjs <hero.png> <composite.png> <grotto.png>
const fs=require('node:fs');
const path=require('node:path');
const {chromium,executablePath}=require('./browser-playwright.cjs');
const [heroSource,compositeSource,grottoSource]=process.argv.slice(2);
if(!heroSource||!compositeSource||!grottoSource)throw new Error('Pass all three user supplied PNG paths');
const outputs=[
  {source:heroSource,file:'world-hero.webp',sourceSize:[2172,724],crop:[0,0,2172,724],size:[1920,640],maxBytes:350000},
  // Bottom right panel only: excludes the horizontal divider and left/bottom labels.
  {source:compositeSource,file:'son-mon.webp',sourceSize:[2172,724],crop:[1445,362,480,360],size:[640,480],maxBytes:100000},
  {source:grottoSource,file:'coc-tu-linh.webp',sourceSize:[1448,1086],crop:[0,0,1448,1086],size:[640,480],maxBytes:100000}
];
(async()=>{
  const browser=await chromium.launch({executablePath});
  try{
    const page=await browser.newPage();
    for(const spec of outputs){
      const sourceBytes=fs.readFileSync(spec.source);
      const result=await page.evaluate(async ({base64,sourceSize,crop,size,maxBytes})=>{
        const img=new Image();
        img.src='data:image/png;base64,'+base64;
        await img.decode();
        if(img.naturalWidth!==sourceSize[0]||img.naturalHeight!==sourceSize[1])throw new Error('Unexpected PNG dimensions');
        if(crop[2]*size[1]!==crop[3]*size[0])throw new Error('Crop would stretch image');
        const canvas=document.createElement('canvas');
        canvas.width=size[0];canvas.height=size[1];
        canvas.getContext('2d').drawImage(img,...crop,0,0,...size);
        for(const quality of [.88,.85,.82,.79,.76]){
          const data=canvas.toDataURL('image/webp',quality);
          if(!data.startsWith('data:image/webp;base64,'))throw new Error('WebP encoder unavailable');
          const bytes=Math.floor((data.length-data.indexOf(',')-1)*.75);
          if(bytes<=maxBytes||quality===.76)return {data,quality};
        }
      },{base64:sourceBytes.toString('base64'),sourceSize:spec.sourceSize,crop:spec.crop,size:spec.size,maxBytes:spec.maxBytes});
      const output=path.join(__dirname,'../img/world',spec.file);
      fs.mkdirSync(path.dirname(output),{recursive:true});
      fs.writeFileSync(output,Buffer.from(result.data.split(',')[1],'base64'));
      console.log(JSON.stringify({file:spec.file,sourceBytes:sourceBytes.length,outputBytes:fs.statSync(output).size,
        sourceSize:spec.sourceSize,crop:spec.crop,size:spec.size,quality:result.quality}));
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
