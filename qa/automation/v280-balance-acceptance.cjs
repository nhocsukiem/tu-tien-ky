'use strict';
const {chromium}=require('./playwright-runtime.cjs');
const fs=require('node:fs'),path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true});try{
  const page=await browser.newPage();await page.goto('http://127.0.0.1:8765/');
  const results=await page.evaluate(()=>{
    stopAuto();const originalState=S,originalRandom=Math.random;let seed=280280;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};Math.random=random;
    const between=(a,b)=>a+Math.floor(random()*(b-a+1));
    const base=structuredClone(S),paths=Object.entries(DaoNghiep.paths),summary=[];
    const scenarios=[{id:'basic-unfunded-formula',mode:'normal',months:6,resources:0,choice:'free'},{id:'prepared-formula',mode:'death',months:18,resources:8,choice:'best'}];
    try{for(const scenario of scenarios)for(const [pathId,path] of paths){let successes=0,chanceSum=0,masterySum=0,stoneSpent=0,herbSpent=0,healSpent=0,ageMonths=0;const grades=Array(10).fill(0),choices={};
      for(let i=0;i<1500;i++){
        const s=structuredClone(base);S=s;s.root='Chân linh căn (Kim, Mộc, Thủy, Thổ)';s.tl=false;s.mult=1.2;s.legacy=0;s.realm=1;s.life=250;s.hurt=0;s.demon=0;s.boost=1;s.bdp[1]=1;s.stone=scenario.resources;s.herb=scenario.resources;s.heal=scenario.resources?1:0;
        s.daoCo={v:1,quality:{trucCo:i%3===0?'dia':'pham'},preparation:{realm:1,purity:between(35,85),compression:between(20,82),meridians:between(30,85),instability:between(0,48)},spent:0};
        s.daoNghiep=DaoNghiep.fresh(s.root);s.daoNghiep.path=pathId;s.daoNghiep.discovered=[path.technique];s.daoNghiep.learned=[path.technique];s.daoNghiep.active=path.technique;s.daoNghiep.mastery[path.technique]=0;s.daoNghiep.goal='insight';
        s.seclusion={v:1,active:true,mode:scenario.mode,months:scenario.months,instability:0,breakthrough:{kind:'realm',resolved:true,attempted:false}};
        DaoNghiep.progress(s,scenario.months);s.m+=scenario.months;masterySum+=s.daoNghiep.mastery[path.technique];ageMonths+=scenario.months+12;
        let trialBonus=0;
        for(let phase=0;phase<3;phase++){
          const available=DaoNghiep.tribulationChoices[phase].filter(option=>(!option.requires||option.requires(s))&&Object.entries(option.cost||{}).every(([key,value])=>s[key]>=value));
          const chosen=scenario.choice==='free'?available.find(option=>!option.cost):available.reduce((best,option)=>!best||option.bonus(s)>best.bonus(s)?option:best,null);
          choices[chosen.id]=(choices[chosen.id]||0)+1;
          trialBonus=Math.min(.12,trialBonus+chosen.bonus(s));
          for(const [key,value] of Object.entries(chosen.cost||{})){s[key]-=value;if(key==='stone')stoneSpent+=value;if(key==='herb')herbSpent+=value;if(key==='heal')healSpent+=value}
          chosen.effect?.(s);
        }
        const quality=DaoCo.predict(s).grade,baseChance=DanDao.breakthroughChance(s),chance=baseChance>=1?1:Math.max(.05,Math.min(.95,baseChance+DaoNghiep.breakthroughBonus(s)+Seclusion.breakthroughBonus(s)+trialBonus));
        chanceSum+=chance;if(random()<chance){successes++;grades[quality]++}
      }
      summary.push({scenario:scenario.id,path:pathId,samples:1500,successRate:successes/1500,meanChance:chanceSum/1500,meanMastery:masterySum/1500,meanMonths:ageMonths/1500,grades:grades.slice(1),choiceCounts:choices,meanCosts:{stone:stoneSpent/1500,herb:herbSpent/1500,heal:healSpent/1500}});
    }
    const guarantee=structuredClone(base);guarantee.realm=1;guarantee.tl=true;guarantee.boost=0;guarantee.bdp[1]=1;
    const guaranteedBase=DanDao.breakthroughChance(guarantee);
    const artifact=[];
    for(const [pathId,path] of paths){let successes=0,failures=0,evolved=0,repaired=0;for(let i=0;i<500;i++){
      const s=structuredClone(base);S=s;s.rolling=false;s.rolled=true;s.dead=false;s.ev=null;s.ee=null;s.seclusion.active=false;s.root='Chân linh căn (Kim, Mộc, Thủy, Thổ)';s.realm=2;s.gen=1;s.stone=12;s.herb=0;s.daoNghiep=DaoNghiep.fresh(s.root);s.daoNghiep.path=pathId;LinhDuoc.restore(s);LinhDuoc.addGeneric(s,12,0);
      const result=DaoNghiep.refine(s,path.artifact);if(!result)continue;if(!result.success){failures++;continue}successes++;
      DaoNghiep.bind(s,result.artifact.id);s.seclusion={v:1,active:true};s.daoNghiep.goal='nurture';DaoNghiep.progress(s,25);if(result.artifact.stage>1)evolved++;
      s.seclusion.active=false;DaoNghiep.damage(s,35);if(DaoNghiep.repair(s,result.artifact.id))repaired++;
    }artifact.push({path:pathId,samples:500,successes,failures,evolved,repaired})}
    return {seed:280280,classification:'seeded production-formula simulation; not full player gameplay',scenarios:summary,guaranteedHeavenlyRootBase:guaranteedBase,artifact};
    }finally{S=originalState;Math.random=originalRandom}
  });
  if(results.artifact.some(row=>row.successes+row.failures!==row.samples||row.evolved!==row.successes||row.repaired!==row.successes))throw Error('Artifact simulation did not complete every sample');
  const out=path.join('qa','evidence','v280-acceptance');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'balance-acceptance.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({status:'PASS',scenarios:results.scenarios.length,artifact:results.artifact,guaranteedHeavenlyRootBase:results.guaranteedHeavenlyRootBase}));
  await page.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
