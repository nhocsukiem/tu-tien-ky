'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {play}=require('./v280-final-qc-player.cjs');
const out=process.env.V280_QC_EVIDENCE;
if(!out)throw new Error('Set V280_QC_EVIDENCE to an isolated evidence folder.');
const views=[[1920,1080],[1440,900],[1280,720],[1024,768],[768,1024],
  [430,932],[390,844],[375,812],[360,640],[320,568],[844,390]];
const fixture={id:'responsive',state:{realm:3,qi:280000,m:3600,life:1033,gen:2,
  stone:40,herb:40,pill:3,heal:2,boost:2,bdp:{3:2},insightRealm:3,paused:true,
  ee:{items:{scrollFragment:1,mysterySeed:1}},
  daoNghiep:{v:1,history:[{gen:1,name:'Linh Châu'}],
    artifacts:[{id:'v280-2-1',owner:2,recipe:'phi-kiem',quality:1,stage:1,integrity:100,growth:0}],nextArtifact:2}}};
const audits=[];

async function main(){
  for(const [engine,launcher] of Object.entries({chromium,webkit})){
    const browser=await launcher.launch({headless:true});
    try{
      await play(browser,engine+'-responsive',{width:1440,height:900},fixture,async({page,at,click})=>{
        async function audit(screen,width,height,theme){
          const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
          const broken=await page.locator('img:visible').evaluateAll(images=>images
            .filter(image=>image.complete&&image.currentSrc&&!image.naturalWidth).map(image=>image.currentSrc));
          const entry={engine,width,height,theme,screen,overflow,broken,status:overflow||broken.length?'FAIL':'PASS'};
          audits.push(entry);
          fs.writeFileSync(path.join(out,'responsive-audits.json'),JSON.stringify(audits,null,2));
          assert.equal(overflow,false,JSON.stringify(entry));
          assert.deepEqual(broken,[],JSON.stringify(entry));
          if([320,390,1440].includes(width))
            await page.screenshot({path:path.join(out,engine+'-'+width+'-'+theme+'-'+screen+'.png')});
        }
        for(const [width,height] of views){
          await page.setViewportSize({width,height});
          for(const theme of ['light','dark']){
            await click('#openSettings');await at('#themeChoice').selectOption(theme);await click('#closeSettings');
            await audit('main',width,height,theme);
            const age=await at('#age').evaluate(node=>({fits:node.scrollWidth<=node.clientWidth+1,text:node.textContent}));
            assert.equal(age.fits,true,JSON.stringify({width,age}));
            for(const [open,panel] of [['#openSettings','#settingsDialog'],['#shortcutAlchemy','#ddPanel'],
              ['#shortcutGarden','#gardenDialog'],['#shortcutStats','#statsDialog'],
              ['#shortcutExplore','#exploreDialog'],['#bBag','#bag'],['#expandJournal','#journalDialog']]){
              await click(open);await at(panel).waitFor();
              await audit(panel.slice(1),width,height,theme);
              await page.keyboard.press('Tab');
              assert.equal(await at(panel).evaluate(node=>node.contains(document.activeElement)),true,panel);
              await page.keyboard.press('Escape');await at(panel).waitFor({state:'hidden'});
            }
            await click('#shortcutDaoNghiep');
            for(const tab of ['techniques','paths','artifacts','core']){
              await click('[data-dn-tab="'+tab+'"]');
              if(tab==='paths'){
                const images=at('#daoNghiepBody img');
                assert.equal(await images.count(),4);
                for(const image of await images.all())await image.evaluate(image=>image.decode());
              }
              await audit('dao-'+tab,width,height,theme);
            }
            await page.keyboard.press('Escape');
            await click('#bYear');await audit('seclusion',width,height,theme);await click('#scClose');
          }
        }
      });
    }finally{await browser.close()}
  }
  console.log(JSON.stringify({executed:audits.length,failures:audits.filter(row=>row.status==='FAIL')}));
  const {results}=require('./v280-final-qc-player.cjs');
  fs.writeFileSync(path.join(out,'sweep-results.json'),JSON.stringify(results,null,2));
  process.exitCode=results.some(row=>row.status==='FAIL')?1:0;
}
main().catch(error=>{console.error(error);process.exitCode=1});
