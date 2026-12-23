'use strict';
const {chromium,webkit}=require('./playwright-runtime.cjs');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{for(const [engine,name] of [[chromium,'chromium'],[webkit,'webkit']]){
  const browser=await engine.launch({headless:true});try{
    const page=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8765/');await page.locator('#nameIn').fill('Thử lại');await page.locator('#rAuto').click();await page.locator('#rGo').click();
    await page.evaluate(()=>{S.realm=1;S.life=LIFE[1];S.tl=false;S.legacy=0;S.stone=0;S.herb=0;S.qi=need(S);S.bdp[1]=1;S.boost=1;DaoCo.restore(S);S.seclusion.stageCleared=8;Seclusion.enter(S,{mode:'normal'});S.seclusion.breakthrough.resolved=true;S.seclusion.breakthrough.months=S.seclusion.breakthrough.required;S.seclusion.paused=true;render();save();SeclusionUI.open();Math.random=()=>.999});
    await page.locator('#scAttempt').click();assert(await page.locator('#daoTribulation').isVisible());
    for(let i=0;i<3;i++){const free=page.locator('#daoTribulationChoices button:not([disabled])').first();assert(await free.isVisible());await free.click()}
    assert.match(await page.locator('#daoTribulationArt').getAttribute('src'),/core-failure\.jpg$/);
    await page.screenshot({path:path.join('qa','evidence','v280-rc',`${name}-core-failure.png`)});
    const failed=await page.evaluate(()=>({realm:S.realm,fails:S.fails,dead:S.dead,attempted:S.seclusion.breakthrough.attempted,stone:S.stone,herb:S.herb}));
    assert.equal(failed.realm,1);assert.equal(failed.fails,1);assert.equal(failed.dead,false);assert.equal(failed.attempted,true);assert(failed.stone>=0&&failed.herb>=0);
    await page.getByRole('button',{name:'Tiếp tục tu hành'}).click();
    assert.equal(await page.evaluate(()=>Seclusion.exit(S)),true);
    assert.equal(await page.evaluate(()=>S.seclusion.active),false);
    assert.deepEqual(errors,[]);console.log(JSON.stringify({engine:name,status:'PASS',failed,exitAfterFailure:true,errors}));
  }finally{await browser.close()}
}})().catch(e=>{console.error(e);process.exitCode=1});
