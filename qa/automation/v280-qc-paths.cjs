'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {play,results,desktop}=require('./v280-final-qc-player.cjs');
const out=process.env.V280_QC_EVIDENCE;
if(!out)throw new Error('Set V280_QC_EVIDENCE to an isolated evidence folder.');
const paths=[['sword','thanh-phong','phi-kiem'],['body','huyen-cot','than-giap'],
  ['magic','huyen-nguyen','linh-chau'],['pill','tu-linh','dan-lo']];

async function main(){
  for(const [engine,launcher] of Object.entries({chromium,webkit})){
    const browser=await launcher.launch({headless:true});
    try{
      for(const [dao,technique,recipe] of paths){
        if(process.env.V280_ONLY&&process.env.V280_ONLY!==dao)continue;
        const fixture={id:'path-'+dao,assisted:true,state:{realm:2,qi:1000,life:500,m:720,paused:true,
          root:'Chân linh căn (Kim, Mộc, Thủy, Thổ)',stone:100,herb:100,evT:100000,pT:100000,
          daoNghiep:{v:1,discovered:paths.map(row=>row[1])}}};
        await play(browser,engine+'-path-'+dao,desktop,fixture,async({page,at,click,actions,shot})=>{
          await click('#shortcutDaoNghiep');await click('[data-dn-action="path"][data-id="'+dao+'"]');
          await click('[data-dn-tab="techniques"]');
          await click('[data-dn-action="learn"][data-id="'+technique+'"]');
          assert.equal(await page.evaluate(()=>S.daoNghiep.active),technique);
          assert.equal(await page.evaluate(()=>S.stone),98);
          await click('[data-dn-tab="artifacts"]');
          const before=await page.evaluate(recipe=>({stone:S.stone,herb:S.herb,m:S.m,cost:DaoNghiep.cost(S,recipe)}),recipe);
          await page.evaluate(()=>{Math.random=()=>.05});
          await click('[data-dn-action="refine"][data-id="'+recipe+'"]');await click('#cfy');
          const crafted=await page.evaluate(()=>({stone:S.stone,herb:S.herb,m:S.m,artifacts:S.daoNghiep.artifacts}));
          assert.equal(crafted.artifacts.length,1);
          assert.equal(crafted.artifacts[0].recipe,recipe);
          assert.equal(crafted.stone,before.stone-before.cost.stone);
          assert.equal(crafted.herb,before.herb-before.cost.herb);
          assert.equal(crafted.m,before.m+3);
          await click('[data-dn-action="bind"]');
          assert.equal(await page.evaluate(()=>S.daoNghiep.bound),crafted.artifacts[0].id);
          await click('[data-dn-action="goal"][data-id="nurture"]');await click('#closeDaoNghiep');
          await click('#bYear');await at('#scDuration').selectOption('custom');
          await at('#scCustomMonths').fill(dao==='magic'?'50':'25');await click('#scStart');await click('[data-sc-speed="5"]');
          await page.waitForFunction(()=>S.seclusion?.stopReason==='Đã hết thời hạn bế quan.',null,{timeout:20000});
          await click('#scExit');await click('#scClose');
          const grown=await page.evaluate(()=>({artifact:DaoNghiep.artifact(S),path:S.daoNghiep.path,active:S.daoNghiep.active}));
          assert.equal(grown.artifact.stage,dao==='magic'?3:2);
          assert.equal(grown.artifact.integrity,100);
          await click('#shortcutStats');
          assert.notEqual(await at('#statsPath').innerText(),'Chưa chọn');
          assert.notEqual(await at('#statsTechnique').innerText(),'Chưa trang bị');
          assert.notEqual(await at('#statsArtifact').innerText(),'Chưa nhận chủ');
          await shot('equipped-attributes');await page.keyboard.press('Escape');
          await page.reload();await click('#continueGame');
          assert.deepEqual(await page.evaluate(()=>({artifact:DaoNghiep.artifact(S),path:S.daoNghiep.path,active:S.daoNghiep.active})),grown);
          actions.push('Craft, bind, nurture and reload '+JSON.stringify({before,crafted,grown}));
        });
      }
      if(!process.env.V280_ONLY||process.env.V280_ONLY==='repair'){
        const saved=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../fixtures/final/TS-14-damaged-bound-artifact.save'),'utf8'));
        await play(browser,engine+'-repair-TS-14',desktop,{id:'TS-14',state:saved},async({page,click,actions,shot})=>{
          const before=await page.evaluate(()=>({integrity:DaoNghiep.artifact(S).integrity,stone:S.stone}));
          await click('#shortcutDaoNghiep');await click('[data-dn-tab="artifacts"]');await click('[data-dn-action="repair"]');
          const after=await page.evaluate(()=>({integrity:DaoNghiep.artifact(S).integrity,stone:S.stone}));
          assert.ok(after.integrity>before.integrity);assert.equal(after.stone,before.stone-1);
          actions.push('TS-14 repair '+JSON.stringify({before,after}));await shot('repair-cost-and-integrity');
        });
      }
    }finally{await browser.close()}
  }
  fs.writeFileSync(path.join(out,'path-results.json'),JSON.stringify(results,null,2));
  for(const row of results)console.log(row.status,row.name,row.error?.split('\n')[0]||'');
  process.exitCode=results.some(row=>row.status==='FAIL')?1:0;
}
main().catch(error=>{console.error(error);process.exitCode=1});
