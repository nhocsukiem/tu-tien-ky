'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml',
  '.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.webm':'video/webm'};

// These gameplay fixtures start after the privacy choice and release notice.
async function seedGameplayPreferences(page){
  await page.addInitScript(()=>{
    localStorage.setItem('thamuyen_analytics_choice','declined');
    localStorage.setItem('tutien_changelog_ack_v1','v2.8.0');
  });
}

async function serveGameplayFixture(page,options={}){
  await page.route('http://127.0.0.1:8765/**',async route=>{
    const url=new URL(route.request().url());
    const file=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));
    if(!file.startsWith(root+path.sep))return route.fulfill({status:404});
    await options.beforeAsset?.(url.pathname);
    const headers=url.pathname==='/index.html'&&options.policy?{'content-security-policy':options.policy}:{};
    try{
      const body=fs.readFileSync(file);
      await route.fulfill({body,headers,contentType:types[path.extname(file)]||'application/octet-stream'});
    }catch(error){
      if(error.code!=='ENOENT')throw error;
      await route.fulfill({status:404});
    }
  });
}

async function continueSavedGame(page){
  const control=page.locator('#continueGame');
  if(await control.isVisible())await control.click();
}

module.exports={seedGameplayPreferences,serveGameplayFixture,continueSavedGame};
