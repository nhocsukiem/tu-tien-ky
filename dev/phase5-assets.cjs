'use strict';
// Reproducible crops from artwork supplied with the Phase 5 request.
const {chromium}=require('C:/Program Files/nodejs/node_modules/playwright');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'img','dao-co');
const source={
  journey:'C:/Users/ADMIN/Downloads/Hành trình tu luyện giữa núi non huyền ảo-2.png',
  spring:'C:/Users/ADMIN/Downloads/Linh Tuyền Ngọc Bích Giữa Núi Mây-1.png',
  meditation:'C:/Users/ADMIN/Downloads/Thiền Định Bên Liên Hoa Ngọc Bích-3.png'
};
const specs=[
  ['spring','spring',[0,0,1672,939],720,405],
  ['cave','journey',[842,0,830,451],720,390],
  ['truc-co','journey',[0,463,539,476],540,476],
  ['kim-dan','journey',[551,463,565,476],540,455],
  ['nguyen-anh','journey',[1126,463,546,476],540,470],
  ['purity','meditation',[350,80,1020,610],360,215],
  ['compression','journey',[560,480,540,405],360,215],
  ['meridians','journey',[0,480,530,400],360,215],
  ['stability','journey',[850,35,780,410],360,215]
];
async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:'C:/Users/ADMIN/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe'});
  const page=await browser.newPage();
  for(const [name,key,rect,width,height] of specs){
    const bytes=fs.readFileSync(source[key]);
    const data=await page.evaluate(async ({uri,rect,width,height})=>{
      const img=new Image();img.src=uri;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
      const ctx=canvas.getContext('2d');ctx.drawImage(img,...rect,0,0,width,height);
      return canvas.toDataURL('image/webp',.79).split(',')[1];
    },{uri:'data:image/png;base64,'+bytes.toString('base64'),rect,width,height});
    const file=path.join(out,name+'.webp');fs.writeFileSync(file,Buffer.from(data,'base64'));
    console.log(path.relative(root,file),width,height,fs.statSync(file).size);
  }
  await browser.close();
}
main().catch(error=>{console.error(error);process.exitCode=1});
