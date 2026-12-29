'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium,webkit}=require('./playwright-runtime.cjs');
const {play,desktop,mobile,initial,results,foundation,returnToFoundation,openFoundation,craft}=require('./v280-final-qc-player.cjs');
const out=process.env.V280_QC_EVIDENCE;
if(!out)throw new Error('Set V280_QC_EVIDENCE to an isolated evidence folder.');
const fixture=(id,state,theme='light')=>({id,state,theme,assisted:true});
const late=fixture('late',{realm:3,qi:324000,m:3600,life:1033,paused:true,
  stone:40,herb:40,pill:3,heal:2,boost:2,bdp:{3:2},insightRealm:3,
  daoCo:{v:1,preparation:null,quality:{trucCo:'thien',kimDan:9,nguyenAnh:'tuPhu'},spent:0}});

async function prepareEvent(page,id,activity='quan',context){
  return page.evaluate(({id,activity,context})=>{
    stopAuto();EventEngine.clearPending(S);
    const event=EventEngine.trigger(S,activity,context,id);
    render();return event?.id;
  },{id,activity,context});
}

async function main(){
  for(const [kind,launcher] of Object.entries({chromium,webkit})){
    const browser=await launcher.launch({headless:true});
    const run=(id,view,data,fn)=>{
      if(!process.env.V280_ONLY||id.includes(process.env.V280_ONLY))
        return play(browser,kind+'-'+id,view,data,fn);
    };
    try{
      await run('BUG-001-completion',mobile,{...foundation,assisted:true,state:{...foundation.state,evT:100000,pT:100000}},async ui=>{
        await ui.page.evaluate(()=>{Math.random=()=>.05});
        await craft(ui,'5');await returnToFoundation(ui,false);await openFoundation(ui);
        for(const id of ['Purity','Compression','Stability','Meridians']){
          const before=await ui.at('#daoCo'+id+'Value').innerText();
          await ui.click('#daoCo'+id);
          assert.notEqual(await ui.at('#daoCo'+id+'Value').innerText(),before,id);
        }
        await ui.shot('five-crafts-and-four-actions');
      });
      await run('NB-04-enabled',desktop,fixture('auto-enabled',{qi:1200,bdp:{0:1},paused:false,evT:100000,pT:100000}),async({page,click,at,shot})=>{
        await click('#trialPrepare');await click('#scStart');
        await page.evaluate(()=>{stopAuto();Math.random=()=>.05;for(let i=0;i<3;i++)seclusionTick();render()});
        await click('#scAttempt');await click('#scExit');await click('#scClose');
        assert.equal(await page.evaluate(()=>S.paused),false);
        assert.match(await at('#autoLabel').innerText(),/Tạm dừng/);
        await shot('enabled-preference-preserved');
      });
      await run('UXN-05',desktop,fixture('news',{qi:100,paused:true}),async({page,shot})=>{
        const outcome=await page.evaluate(()=>{
          stopAuto();const before=JSON.stringify([S.m,S.qi,S.stone,S.herb]);
          const news=[];for(let i=0;i<4;i++){PASS[3]();news.push(S.log[0].t)}
          return {before,after:JSON.stringify([S.m,S.qi,S.stone,S.herb]),news};
        });
        assert.equal(outcome.before,outcome.after);
        assert.equal(new Set(outcome.news.slice(0,3)).size,3);
        for(let i=1;i<outcome.news.length;i++)assert.notEqual(outcome.news[i],outcome.news[i-1]);
        await shot('varied-world-news');
      });
      await run('BUG-015',mobile,late,async({page,at,click,text,shot})=>{
        // Supply the mature herb through the existing inventory API as a fixture.
        await page.evaluate(()=>{
          LinhDuoc.stock(S,'thanh-nguyen',1000,2,false,6);
          render();
        });
        await click('#shortcutAlchemy');
        await at('#ddPanel .secondary-quick summary').click();
        const lot=await at('#ddIngredientPreference option[value^="lot:"]').first().getAttribute('value');
        await at('#ddIngredientPreference').selectOption(lot);
        await click('#bAlch');
        assert.match(await text('#cft'),/1\.000 năm/);
        await shot('alchemy-age');
        await click('#cfn');await click('#ddClose');await click('#bYear');
        assert.match(await text('#scLife'),/1\.033 năm/);
        await shot('room-age');
      });
      await run('BUG-015-tribulation-loss',mobile,fixture('failure',{realm:1,qi:8640,m:1800,life:250,
        stone:0,boost:1,bdp:{1:1},paused:true,seclusion:{v:1,active:true,stageCleared:8,months:12,paused:true,
          breakthrough:{kind:'realm',months:12,required:12,resolved:true,attempted:false},
          session:{startRealm:1,startMonth:1788,startQi:8640}}}),async({page,at,click,text,shot})=>{
        await click('#scAttempt');
        for(let phase=0;phase<3;phase++){
          if(phase===2)await page.evaluate(()=>{Math.random=()=>.9999});
          await at('#daoTribulationChoices button:enabled').first().click();
        }
        assert.match(await text('#daoTribulationText'),/2\.852 tu vi/);
        await shot('formatted-tribulation-loss');
      });
      await run('BUG-017',desktop,fixture('event-titles',{...late.state,realm:1,qi:6000,life:250,m:1800}),async({page,text,shot})=>{
        const ids=['ee_dao_scroll','ee_spirit_flame','ee_linh_tuyen_2a','ee_linh_tuyen_2b',
          'ee_linh_tuyen_3','ee_sky_resonance','ee_lk_foundation','ee_dan_dao_reflection'];
        for(const id of ids){
          // Force only encounter selection. The displayed content uses the normal renderer.
          await page.evaluate(id=>{S.ee.pending=id;S.ev=null;render()},id);
          const heading=await text('#evT');
          assert.ok(heading.length<50,id+' '+heading);
          assert.ok((await text('#evDesc')).length>heading.length,id);
        }
        await shot('short-title-full-description');
      });
      await run('BUG-020',mobile,fixture('stage',{realm:1,qi:0,m:1800,life:250,paused:true}),async({text,click,shot})=>{
        const main=await text('#stage');
        await click('#bYear');
        assert.match(await text('#scRealm'),new RegExp(main));
        await shot('matching-stage');
      });
      await run('NB-04-UX-11',desktop,fixture('success',{qi:1200,bdp:{0:1},paused:true,gender:'female',evT:100000,pT:100000}),async({page,at,click,text,shot})=>{
        await click('#trialPrepare');await click('#scStart');
        await page.evaluate(()=>{stopAuto();Math.random=()=>0;for(let i=0;i<3;i++)seclusionTick();render()});
        await click('#scAttempt');
        assert.equal(await page.evaluate(()=>S.paused),true);
        assert.match(await page.evaluate(()=>S.log.filter(row=>row.kind==='breakthrough').map(row=>row.t).join(' ')),/Cài đặt/);
        assert.equal(await at('#scOutcomeArt').isVisible(),true);
        assert.match(await at('#scOutcomeArt').getAttribute('src'),/nu-dao-si/);
        await shot('success-and-paused-notice');
      });
      await run('NB-05',desktop,fixture('adverse',{...late.state,qi:310000,evT:100000,pT:100000}),async({page,at,click,shot})=>{
        await click('#bYear');await click('#scStart');
        assert.equal(await prepareEvent(page,'ee_seclusion_v27_backlash'),'ee_seclusion_v27_backlash');
        await at('#scEventChoices button').filter({hasText:'Cắn răng chịu đựng'}).click();
        const journal=await page.evaluate(()=>S.log.map(row=>row.t).join('\n'));
        assert.match(journal,/gắng chịu công pháp phản phệ/);
        assert.doesNotMatch(journal,/điều tức để ngăn công pháp phản phệ/);
        await shot('endurance-journal');
      });
      await run('NB-07-NB-08-NB-09',desktop,fixture('inventory',{...late.state,gen:2,
        ee:{v:1,items:{scrollFragment:1,mysterySeed:1}},
        daoNghiep:{v:1,...initial.daoNghiep,history:[{gen:1,name:'Linh Châu'}],
          artifacts:[{id:'v280-2-1',owner:2,recipe:'phi-kiem',quality:1,stage:1,integrity:100,growth:0}],nextArtifact:2}}),async({page,at,click,text,shot})=>{
        await click('#expandJournal');
        const color=await at('#journalArtifactHistory h3').evaluate(node=>getComputedStyle(node).color);
        assert.equal(color,'rgb(54, 88, 63)');
        await shot('readable-artifact-history');
        await page.keyboard.press('Escape');
        await click('#bBag');
        assert.ok(await at('#bagFilter button').count()>=7);
        for(const button of await at('#bagFilter button').all()){
          const inside=await button.evaluate(node=>{const r=node.getBoundingClientRect(),p=node.parentElement.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1});
          assert.equal(inside,true);
        }
        await at('#bagFilter button').filter({hasText:'Pháp khí'}).click();
        assert.match(await text('#bagl'),/Phi Kiếm/);
        await shot('artifact-filter-visible');await page.keyboard.press('Escape');
        assert.match(await text('#daoCoHistory'),/100% \/ 50% \/ 25%/);
        assert.match(await text('#daoCoHistory'),/tối đa \+10%/);
        await shot('weighted-capped-bonus');
      });
      await run('NB-10-NB-11-UXN-04',desktop,late,async({page,at,click,text,shot})=>{
        await click('#openWorld');
        await page.getByRole('button',{name:'Chọn vị trí Đài Quan Tinh',exact:true}).click();
        await page.evaluate(()=>{Math.random=()=>0;S.evT=100000;S.pT=100000});
        await page.getByRole('button',{name:'Thăm dò cổ trận tại Đài Quan Tinh',exact:true}).click();
        assert.match(await text('#worldRewardValue'),/thương thế tăng/);
        assert.match(await page.evaluate(()=>S.log.find(row=>row.t.includes('thăm dò cổ trận'))?.t||''),/\. Gặp nguy hiểm/);
        await shot('injury-in-receipt');
        assert.match(await at('#worldPlaceImage').getAttribute('src'),/dai-quan-tinh/);
        await page.evaluate(()=>{EventEngine.clearPending(S);S.ev=null;WorldEngine.enter(S,'location:vanhai');render();WorldUI.render()});
        assert.equal(await prepareEvent(page,'ee_world_vanhai_relic','explore',{locationId:'location:vanhai',actionId:'action:vanhai-search'}),'ee_world_vanhai_relic');
        await at('#evim').evaluate(image=>image.decode());
        assert.match(await at('#evim').getAttribute('src'),/world-hero/);
        await shot('cloud-cliff-art');
      });
    }finally{await browser.close()}
  }
  fs.writeFileSync(path.join(out,'additional-retests.json'),JSON.stringify(results,null,2));
  for(const row of results)console.log(row.status,row.name,row.error?.split('\n')[0]||'');
  process.exitCode=results.some(row=>row.status==='FAIL')?1:0;
}
main().catch(error=>{console.error(error);process.exitCode=1});
