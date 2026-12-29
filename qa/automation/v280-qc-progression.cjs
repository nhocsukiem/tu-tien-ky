'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {play,results,desktop,foundation}=require('./v280-final-qc-player.cjs');
const out=process.env.V280_QC_EVIDENCE;
if(!out)throw new Error('Set V280_QC_EVIDENCE to an isolated evidence folder.');
const lives=[120,250,500,1000,2000,4000,8000,16000,30000,99999];
const needs=[50,120,250,500,1000,2000,4000,8000,14000];

async function main(){
  for(const [engine,launcher] of Object.entries({chromium,webkit})){
    const browser=await launcher.launch({headless:true});
    try{
      for(let realm=0;realm<9;realm++){
        if(process.env.V280_ONLY&&process.env.V280_ONLY!=='realm-'+realm)continue;
        const fixture={id:'realm-'+realm,assisted:true,state:{realm,qi:24*3**realm*needs[realm],
          m:360,life:lives[realm],bdp:{[realm]:1},boost:1,insightRealm:realm,paused:true,
          tl:false,evT:100000,pT:100000,seclusion:{v:1,active:false,stageCleared:realm===1?8:0}}};
        await play(browser,engine+'-realm-'+realm,desktop,fixture,async({page,at,click,shot,actions})=>{
          await page.evaluate(()=>{Math.random=()=>.1});
          await click('#trialPrepare');await click('#scStart');await click('[data-sc-speed="5"]');
          const deadline=Date.now()+30000;
          while(Date.now()<deadline){
            if(await at('#scEvent').isVisible()){
              await at('#scEventChoices button:enabled').last().click();
              if(await at('#scContinue').isEnabled()&&(await at('#scContinue').innerText()).includes('Tiếp tục'))await click('#scContinue');
            }
            if(await at('#scAttempt').isVisible()&&await at('#scAttempt').isEnabled())break;
            await page.waitForTimeout(60);
          }
          await click('#scAttempt');
          if(realm===1){
            for(let phase=0;phase<3;phase++)await at('#daoTribulationChoices button:enabled').first().click();
            await at('#daoTribulationChoices button').filter({hasText:'Tiếp tục tu hành'}).click();
          }
          const actual=await page.evaluate(previous=>({realm:S.realm,life:S.life,
            pills:S.bdp[previous]||0,fails:S.fails||0,dead:S.dead}),realm);
          actions.push('Result '+JSON.stringify(actual));
          assert.equal(actual.realm,realm+1);
          assert.equal(actual.life,lives[realm+1]);
          assert.equal(actual.pills,0);
          assert.equal(actual.fails,0);
          assert.equal(actual.dead,realm===8);
          await shot('breakthrough-result');
        });
      }
      if(!process.env.V280_ONLY||process.env.V280_ONLY==='export-roundtrip')await play(browser,engine+'-export-roundtrip',desktop,foundation,async({page,at,click,actions,shot})=>{
        await click('#openSettings');
        const downloadEvent=page.waitForEvent('download');
        await click('#exportSaveSettings');
        const download=await downloadEvent;
        const file=path.join(out,engine+'-roundtrip.save');
        await download.saveAs(file);
        const exported=JSON.parse(fs.readFileSync(file,'utf8'));
        assert.equal(exported.name,'QA foundation');
        assert.equal(exported.realm,0);
        assert.equal(exported.qi,1200);
        await click('#closeSettings');await click('#backToMenu');
        await at('#importSave').setInputFiles({name:'corrupt.save',mimeType:'application/octet-stream',buffer:Buffer.from('{broken')});
        await page.waitForFunction(()=>document.getElementById('saveRecoveryStatus').textContent.includes('không đúng định dạng'));
        assert.match(await at('#saveRecoveryStatus').innerText(),/không đúng định dạng/);
        await at('#importSave').setInputFiles(file);await click('#cfy');await click('#continueGame');
        const imported=await page.evaluate(()=>({name:S.name,realm:S.realm,qi:S.qi,m:S.m,stone:S.stone,herb:S.herb}));
        assert.deepEqual(imported,Object.fromEntries(Object.keys(imported).map(key=>[key,exported[key]])));
        await page.reload();await click('#continueGame');
        assert.equal(await page.evaluate(()=>S.name),exported.name);
        actions.push('Exported file and imported state '+JSON.stringify(imported));
        await shot('restored-export');
      });
    }finally{await browser.close()}
  }
  fs.writeFileSync(path.join(out,'progression-results.json'),JSON.stringify(results,null,2));
  for(const row of results)console.log(row.status,row.name,row.error?.split('\n')[0]||'');
  process.exitCode=results.some(row=>row.status==='FAIL')?1:0;
}
main().catch(error=>{console.error(error);process.exitCode=1});
