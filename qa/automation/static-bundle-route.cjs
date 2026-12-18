'use strict';
const fs=require('node:fs');
const path=require('node:path');
const bundle=path.resolve(__dirname,'../..',process.env.V272_BUNDLE||'.');
const host='https://v272.local';
async function install(context){
  await context.route(host+'/**',route=>{
    const source=new URL(route.request().url());
    const target=path.resolve(bundle,'.'+decodeURIComponent(source.pathname==='/'?'/index.html':source.pathname));
    if(!target.startsWith(bundle+path.sep)||!fs.existsSync(target))return route.fulfill({status:404,body:'Not found'});
    const type={'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.webmanifest':'application/manifest+json'}[path.extname(target)]||'application/octet-stream';
    return route.fulfill({status:200,contentType:type,body:fs.readFileSync(target)});
  });
}
module.exports={host,install};
