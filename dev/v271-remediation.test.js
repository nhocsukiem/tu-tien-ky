'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {loadGame}=require('./harness');
const key='tutien_save_v2';
const base={root:'Chân linh căn',m:192,qi:1200,stone:10,life:120,realm:0,log:[],name:'An',paused:true,mult:1.2,bdp:{0:1}};
const session=extra=>{
  const game=loadGame({seed:31,storage:{[key]:JSON.stringify({...base,...extra})}});
  game.click('continueGame');game.run('S.evT=1e9;S.pT=1e9');return game;
};

test('manual auto pause survives breakthrough, exit, save and reload',()=>{
  const game=session();
  game.run('Math.random=()=>0');
  game.click('bYear');
  game.run('seclusionTick();seclusionTick();seclusionTick();resolveSeclusionBreakthrough()');
  game.click('bYear');
  assert.equal(game.run('S.paused'),true);
  assert.equal(game.run('load().paused'),true);
});

test('chosen breakthrough grade controls chance and consumes that grade',()=>{
  const game=session({pillGrades:{'bdp:0':{low:1,high:1}},bdp:{0:2}});
  const low=game.run("DanDao.breakthroughChance(S)");
  game.run("S.breakthroughGrade='high'");
  const high=game.run("DanDao.breakthroughChance(S)");
  assert.ok(high>low);
  assert.equal(game.run("DanDao.dose(S,'bd').grade"),'high');
  game.run("DanDao.takeDose(S,'bd')");
  assert.deepEqual(game.val("pillQualityRows(S,'bdp:0').map(row=>[row.id,row.quantity])"),[['low',1]]);
});

test('validated import retains the previous raw save as recovery backup',()=>{
  const game=session();
  const previous=game.storage.get(key);
  const imported={...base,name:'Bình',qi:300};
  game.run('SaveManager.importSave('+JSON.stringify(JSON.stringify(imported))+',sane,localStorage.getItem(KEY))');
  assert.equal(game.storage.get(key+'_recovery_backup'),previous);
  assert.equal(JSON.parse(game.storage.get(key)).name,'Bình');
});

test('invalid import leaves the current save and backup untouched',()=>{
  const game=session();
  const previous=game.storage.get(key);
  assert.throws(()=>game.run("SaveManager.importSave('{\"qi\":-1}',sane,localStorage.getItem(KEY))"));
  assert.equal(game.storage.get(key),previous);
  assert.equal(game.storage.has(key+'_recovery_backup'),false);
});

test('analytics does not load on production host until consent',()=>{
  const scripts=[],store=new Map();
  const context={location:{hostname:'tham-uyen.vercel.app'},window:{},
    localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)},
    sessionStorage:{getItem:()=>null,setItem:()=>{}},
    document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild:script=>scripts.push(script)}}};
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/analytics.js'),'utf8'),context);
  assert.equal(scripts.length,0);
  vm.runInContext("setAnalyticsChoice('declined')",context);
  assert.equal(scripts.length,0);
  vm.runInContext("setAnalyticsChoice('accepted')",context);
  assert.equal(scripts.length,1);
  assert.match(scripts[0].src,/^https:\/\/www\.googletagmanager\.com\/gtag\/js\?/);
  vm.runInContext("setAnalyticsChoice('declined')",context);
  assert.equal(context.window['ga-disable-G-HL43PHYD50'],true);
});
