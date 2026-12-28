'use strict';
const {chromium}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true});try{const context=await browser.newContext();await context.addInitScript(()=>localStorage.setItem('thamuyen_analytics_choice','declined'));const page=await context.newPage();await page.goto('http://127.0.0.1:8765/');if(await page.locator('#changelogDialog').isVisible())await page.locator('#continueFromChangelog').click();await page.locator('#nameIn').fill('Cân bằng');await page.locator('#rAuto').click();await page.locator('#rGo').click();
const result=await page.evaluate(()=>{stopAuto();S.paused=true;let seed=2802026;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const between=(a,b)=>a+Math.floor(random()*(b-a+1));const out=[];
for(const [key,p] of Object.entries(DaoNghiep.paths)){let success=0,gradeCounts=Array(10).fill(0),chanceTotal=0,bonusTotal=0;
  for(let i=0;i<5000;i++){const s=structuredClone(S);s.realm=1;s.life=250;s.root=p.root;s.tl=false;s.legacy=0;s.hurt=0;s.boost=1;s.bdp[1]=1;s.daoCo={v:1,quality:{trucCo:i%3===0?'dia':'pham'},preparation:{realm:1,purity:between(35,95),compression:between(20,90),meridians:between(30,90),instability:between(0,50)},spent:0};
    s.daoNghiep=DaoNghiep.fresh(s.root);s.daoNghiep.path=key;s.daoNghiep.active=p.technique;s.daoNghiep.discovered.push(p.technique);s.daoNghiep.learned=[p.technique];s.daoNghiep.mastery[p.technique]=between(20,80);
    const quality=DaoCo.predict(s).grade,bonus=DaoNghiep.breakthroughBonus(s),chance=Math.min(.95,Math.max(.05,DanDao.breakthroughChance(s)+bonus));chanceTotal+=chance;bonusTotal+=bonus;
    if(random()<chance){success++;gradeCounts[quality]++}
  }out.push({path:key,samples:5000,successRate:success/5000,meanChance:chanceTotal/5000,meanBonus:bonusTotal/5000,successfulGrades:gradeCounts.slice(1)})}
const elite=Array(10).fill(0);for(let i=0;i<5000;i++){
  const s=structuredClone(S);s.realm=1;s.root='Kim';s.tl=false;s.legacy=0;s.hurt=0;s.daoCo={v:1,quality:{trucCo:'thien'},preparation:{realm:1,purity:between(82,100),compression:between(78,100),meridians:between(80,100),instability:between(0,12)},spent:0};
  elite[DaoCo.predict(s).grade]++;
}
return {seed:2802026,method:'seeded formula simulation; varied Dao Co inputs; no forced success',paths:out,elitePreparation:{samples:5000,gradeDistribution:elite.slice(1)}}});
const out=path.join('qa','evidence','v280-rc');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'balance-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));await context.close()}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
