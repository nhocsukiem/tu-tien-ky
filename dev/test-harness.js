'use strict';
// Tests the TEST HARNESS itself: where it lives, what it loads and in which order, and that it cannot hide errors.
const fs=require('fs'),path=require('path');
const {loadGame,ROOT,htmlInfo}=require('./harness');
let pass=0,fail=0;
const ok=(name,cond,extra)=>{cond?pass++:fail++;console.log('  ['+(cond?'OK':'FAIL')+'] '+name+(extra?'  '+extra:''))};
const throws=(f)=>{try{f();return null}catch(e){return e}};

console.log('1. Location and project root');
ok('harness.js lives at <root>/dev/harness.js',path.dirname(require.resolve('./harness'))===path.join(ROOT,'dev'),'-> '+require.resolve('./harness'));
ok('lib.js lives at <root>/dev/lib.js',fs.existsSync(path.join(ROOT,'dev','lib.js')));
ok("ROOT = path.resolve(__dirname,'..') is the folder that contains index.html",path.resolve(path.dirname(require.resolve('./harness')),'..')===ROOT&&fs.existsSync(path.join(ROOT,'index.html')),'-> '+ROOT);
ok('ROOT also contains js/, css/, img/',['js','css','img'].every(d=>fs.statSync(path.join(ROOT,d)).isDirectory()));

console.log('2. Script loading order');
const {scripts}=htmlInfo();
const g=loadGame({seed:1});
ok('harness loads exactly the scripts listed in index.html, in the same order',JSON.stringify(g.scripts)===JSON.stringify(scripts));
ok('no script is listed twice',new Set(scripts).size===scripts.length);
const onDisk=fs.readdirSync(path.join(ROOT,'js')).filter(f=>f.endsWith('.js')).map(f=>'js/'+f).sort();
ok('every js/*.js file on disk is loaded by index.html (nothing orphaned)',JSON.stringify(onDisk)===JSON.stringify([...scripts].sort()),'('+onDisk.length+' files)');
ok('every listed script file exists',scripts.every(s=>fs.existsSync(path.join(ROOT,s))));
const before=(a,b)=>scripts.indexOf(a)>=0&&scripts.indexOf(b)>=0&&scripts.indexOf(a)<scripts.indexOf(b);
ok('domain and world dependencies load before game; game initializes before garden and dialogs',
  scripts[0]==='js/linh-duoc.js'&&scripts[1]==='js/dao-co.js'&&scripts[2]==='js/character.js'&&
  [['js/content-registry.js','js/world-data.js'],['js/world-data.js','js/world-engine.js'],
    ['js/world-engine.js','js/save-manager.js'],['js/screen-manager.js','js/game.js'],
    ['js/save-manager.js','js/seclusion.js'],['js/seclusion.js','js/game.js'],
    ['js/world-ui.js','js/game.js'],['js/game.js','js/garden-ui.js'],
    ['js/game.js','js/dialogs.js']].every(([a,b])=>before(a,b)));
const EXPECT={'js/character.js':['newLife','need','gain','calmMind','restTrack','healPill','healStone','canBreak','hurtUp'],'js/events.js':['EV','EVENTS','PASS','raiseEvent','pick','nextEv','nextP','passive','kyngo','giveDan'],
  'js/assets.js':['IMG'],'js/fx.js':['fxCard','fxShow','fxClose','deathCard'],'js/alchemy.js':['plant','alchemy','alchemyOnce'],'js/tribulation.js':['tribulation','KIEP'],
  'js/bag.js':['openBag','closeBag'],'js/confirm.js':['askConfirm'],'js/activity-cards.js':['bequan'],'js/game.js':['render','advance','cult','explore','breakthrough','die','reborn','startAuto','save','load']};
let missing=[];
for(const [f,names] of Object.entries(EXPECT))for(const n of names)if(g.run('typeof '+n)==='undefined')missing.push(f+':'+n);
ok('each script defines the symbols it is responsible for',missing.length===0,missing.join(', '));
ok('ui-effects.js registered its pointerdown listener; game.js registered pagehide and visibilitychange (auto-save)',g.listenerCount('pointerdown')>=1&&g.listenerCount('pagehide')>=1&&g.listenerCount('visibilitychange')>=1,'(pointerdown '+g.listenerCount('pointerdown')+', pagehide '+g.listenerCount('pagehide')+', visibilitychange '+g.listenerCount('visibilitychange')+')');
const wrong=scripts.filter(s=>s!=='js/game.js').concat('js/game.js');
const neg=throws(()=>loadGame({scripts:['js/game.js'].concat(scripts.filter(s=>s!=='js/game.js'))}));
ok('order matters: loading game.js FIRST fails loudly (so a wrong order would be caught)',!!neg,neg?'-> '+neg.message.slice(0,70):'');

console.log('3. The stub DOM cannot hide errors');
ok("unknown element id returns null, like a browser",g.ctx.document.getElementById('no-such-id')===null);
const e1=throws(()=>g.run("document.getElementById('no-such-id').hidden=true"));
ok('using a missing element throws a TypeError',e1&&e1.name==='TypeError',e1?'-> '+e1.message.slice(0,60):'');
const e2=throws(()=>g.run("document.getElementById('log').unsupportedHarnessCanary"));
ok('reading an unsupported DOM property throws',e2&&/unsupported property 'unsupportedHarnessCanary'/.test(e2.message));
const e3=throws(()=>g.run("document.getElementById('log').foo=1"));
ok('writing an unsupported DOM property throws',e3&&/unsupported property 'foo'/.test(e3.message));
ok('alert/confirm/prompt do not exist (sandboxed pages block them)',['alert','confirm','prompt'].every(n=>g.run('typeof '+n)==='undefined'));
ok('index.html parsing sees the hidden attribute (ev, bag, fx, roll are hidden in the HTML)',['ev','bag','fx','roll'].every(i=>g.info.ids[i]&&g.info.ids[i].hidden===true));
ok('elements the game does not touch at start keep their HTML state (ev, bag, fx hidden)',g.el('ev').hidden===true&&g.el('bag').hidden===true&&g.el('fx').hidden===true);
// Option A: lần đầu show roll, có save → main game (roll hidden)
ok('the game shows #roll at start when no save (first time: choose traits)',g.el('roll').hidden===false);
ok('a resumable save opens on the menu and Continue enters gameplay',(()=>{
  const h=loadGame({seed:2,storage:{tutien_save_v2:JSON.stringify({m:2400,realm:2,qi:5000,stone:9,bdp:{},herb:3,pill:1,heal:1,alch:2,boost:0,root:'Chân linh căn (Hỏa, Mộc)',tname:'Phàm thể',mult:1.2,tl:false,rolling:false,rolled:true,rolls:1,legacy:0,gen:1,life:500,dead:false,log:[],name:'Tester',ev:null})}});
  const offered=!h.el('roll').hidden&&!h.el('continueGame').hidden;
  h.click('continueGame');
  return offered&&h.el('roll').hidden&&h.val('S.name')==='Tester';
})());
ok('console.error from the game is captured (tests assert none occurred)',(()=>{const h=loadGame({seed:1});h.run("console.error('x')");return h.logs.some(l=>l[0]==='error')})());

console.log('4. Deferred code is not dropped (timers are queued)');
const h=loadGame({seed:3});
h.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;S.realm=2;S.dead=false;S.deathShown=false;fxBusy=false;tribuOn=false;die('test death')");
ok('die() queues deathCard instead of losing it',h.pendingTimers()>0&&h.el('fx').hidden===true);
h.flush();
ok('after flush() the death card is really shown',h.el('fx').hidden===false&&h.el('fxres').hidden===false);
const h2=loadGame({seed:3});
h2.run("toggleRoll();$('nameIn').value='Tester';startLife();S.evT=1e12;S.pT=1e12;stopAuto();startAuto()");
const m0=h2.run('S.m');h2.advance(2000);
ok('startAuto() registers a real interval: advancing the clock runs cultivation ticks',h2.run('S.m')>m0,'(S.m '+m0+' -> '+h2.run('S.m')+')');
ok('click(id) runs the HTML onclick attribute of #bBag',(()=>{const k=loadGame({seed:4});k.run("toggleRoll();$('nameIn').value='Tester';startLife();S.evT=1e12;S.pT=1e12;stopAuto();fxBusy=false");k.click('bBag');return k.el('bag').hidden===false})());

console.log('5. Determinism');
ok('same seed gives the same random stream',loadGame({seed:9}).run('[Math.random(),Math.random()]').join()===loadGame({seed:9}).run('[Math.random(),Math.random()]').join());
ok('different seed gives a different stream',loadGame({seed:9}).run('Math.random()')!==loadGame({seed:10}).run('Math.random()'));


console.log('6. Canaries: runtime errors must surface, never be swallowed');
(()=>{
  const c=loadGame({seed:2,dropIds:['evim']});
  c.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S.realm=2");
  const k=[...Array(17).keys()].find(i=>c.run('EV['+i+'].img'));            // the event that has an image
  const e=throws(()=>{c.run('S.ev='+k+';render()')});
  ok('removing #evim from the HTML makes the real render() path throw a TypeError',e&&e.name==='TypeError',e?'-> '+e.message.slice(0,60):'');
})();
(()=>{
  const c=loadGame({seed:2});
  c.ctx.setTimeout(()=>{throw new Error('boom from a timer')},0);
  const e=throws(()=>c.flush());
  ok('an exception inside a deferred timer callback propagates to the test',e&&/boom from a timer/.test(e.message));
})();
(()=>{
  const c=loadGame({seed:2});
  c.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S.realm=3;S.stone=7;S.herb=5;S.name='Han Lap';save()");
  const raw=c.storage.get('tutien_save_v2');
  ok('save() really wrote to storage (the game swallows save errors, so we check the result)',!!raw&&c.stats.saves>0,'(setItem calls: '+c.stats.saves+')');
  const same=JSON.stringify(JSON.parse(raw))===JSON.stringify(JSON.parse(c.run('JSON.stringify(S)')));
  ok('the saved JSON equals the live state S',same);
  const back=c.val('(()=>{const s=load();return s&&{realm:s.realm,stone:s.stone,herb:s.herb,name:s.name}})()');
  ok('load() reads the same save back (the game swallows load errors, so we check the result)',back&&back.realm===3&&back.stone===7&&back.herb===5&&back.name==='Han Lap');
})();
(()=>{
  const c=loadGame({seed:2});
  const missingBefore=c.stats.nullLookups;
  const lookupsBefore=c.stats.lookups;
  c.run("document.getElementById('missing-counter-canary')");
  ok('stats counters are live (DOM reads/writes and lookups are counted)',
    c.stats.lookups===lookupsBefore+1&&c.stats.domReads>0&&c.stats.domWrites>0&&
    c.stats.nullLookups===missingBefore+1,JSON.stringify(c.stats));
})();

console.log('\nharness tests: '+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
