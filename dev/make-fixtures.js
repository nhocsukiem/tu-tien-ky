'use strict';
// Generates the frozen save fixtures in dev/fixtures/ from the REAL game code: each state is built with the game's own
// functions and written by the game's own save(), so the files are exactly what a real save looks like.
// Safety: it only writes inside dev/fixtures/, and it never overwrites an existing file unless --regenerate is given.
// It never touches any browser or any real player save.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {loadGame}=require('./harness');
const DIR=path.join(__dirname,'fixtures');
const regenerate=process.argv.includes('--regenerate');
const K2='tutien_save_v2',K1='tutien_save_v1';
const md5=s=>crypto.createHash('md5').update(s).digest('hex');

// Build a state through the game and return the exact string its save() wrote.
function viaGame(build,opts){
  const g=loadGame(Object.assign({seed:20260101},opts||{}));
  g.run('toggleRoll();startLife();stopAuto();S.name="Han Lap";');
  const idx=name=>g.run(`EV.findIndex(e=>e.t.indexOf(${JSON.stringify(name)})>=0)`);
  build(g,idx);
  g.run('save()');
  return g.storage.get(K2);
}
const edit=(json,fn)=>{const o=JSON.parse(json);fn(o);return JSON.stringify(o)};

const FX=[];
const add=(id,key,desc,content,expect,ext)=>FX.push({id,key,desc,content,
  expect:Object.assign({saved:!(expect.newGame||(expect.fields&&expect.fields.rolling===true))},expect),ext:ext||'json'});

add('f01-choose-screen',K2,'brand new game, still on the choose-linh-can screen',
  (()=>{const g=loadGame({seed:1});g.run('save()');return g.storage.get(K2)})(),
  {loaded:true,fields:{rolling:true,realm:0,ev:null}});
add('f02-early-life',K2,'early Luyen Khi life: some herbs and stones, a few log lines',
  viaGame(g=>g.run('S.realm=0;S.m=30*12;S.qi=need()*0.4;S.herb=4;S.hqs=6;S.stone=3;say("Một dòng nhật ký thử.","g");say("Một dòng khác.","y")')),
  {loaded:true,fields:{realm:0,herb:4,stone:3,name:'Han Lap',rolling:false,ev:null}});
add('f03-pending-event-numeric',K2,'a choice event is pending: S.ev is the old numeric index (bi canh event)',
  viaGame((g,idx)=>g.run(`S.realm=2;S.life=LIFE[2];S.m=200*12;S.qi=need()*0.3;S.stone=6;S.evT=300;S.pT=100;S.ev=${idx('bí cảnh')}`)),
  {loaded:true,pendingEvent:true,fields:{realm:2,stone:6}});
add('f04-pending-event-gated',K2,'a gated event is pending (spring: only valid while injured), player injured with a Hoi Thuong Dan',
  viaGame((g,idx)=>g.run(`S.realm=1;S.life=LIFE[1];S.m=90*12;S.hurt=1;S.heal=1;S.ev=${idx('suối')}`)),
  {loaded:true,pendingEvent:true,fields:{realm:1,hurt:1,heal:1}});
add('f05-injured-tam-ma',K2,'Hoa Than, seriously injured, 2 accumulated breakthrough failures, healing pills in the bag',
  viaGame(g=>g.run('S.realm=4;S.life=LIFE[4];S.m=700*12;S.qi=need()*0.6;S.hurt=2;S.fails=2;S.heal=3;S.pill=2')),
  {loaded:true,fields:{realm:4,hurt:2,fails:2,heal:3,pill:2}});
add('f06-inventory',K2,'Nguyen Anh with a full inventory: herbs with quality, stones, pills, a breakthrough pill and a formation layer',
  viaGame(g=>g.run('S.realm=3;S.life=LIFE[3];S.m=300*12;S.qi=need()*0.5;S.herb=20;S.hqs=30;S.stone=60;S.pill=5;S.heal=4;S.bdp={3:2};S.boost=2;S.alch=8')),
  {loaded:true,fields:{realm:3,herb:20,hqs:30,stone:60,pill:5,heal:4,boost:2,alch:8},bdp3:2});
add('f07-late-game',K2,'Dai Thua, many years old, after several reincarnations',
  viaGame(g=>g.run('S.realm=7;S.life=LIFE[7];S.m=9000*12;S.qi=need()*0.4;S.legacy=40;S.gen=6;S.stone=300')),
  {loaded:true,fields:{realm:7,gen:6,legacy:40,stone:300}});
add('f08-dead-pending-reincarnation',K2,'the character just died (old age); the death was not yet shown to the player',
  viaGame(g=>g.run('S.realm=3;S.life=LIFE[3];S.m=(LIFE[3]+1)*12;S.dead=true;S.deathShown=false;S.dmsg="Thọ nguyên cạn kiệt, ngươi tọa hóa."')),
  {loaded:true,fields:{dead:true,realm:3},reborn:true});
add('f09-old-partial-save',K2,'hand-written OLD save: only the fields early versions had (no heal, bdp, fails, hurt, boost...)',
  JSON.stringify({root:'Chân linh căn (Kim, Mộc)',tname:'Phàm thể',mult:1.2,m:3000,qi:50,life:120,realm:0,log:[],name:'Cu',rolling:false,rolled:true,rolls:2,herb:3,pill:1,stone:2}),
  {loaded:true,fields:{realm:0,name:'Cu',herb:3,pill:1,stone:2,heal:0},failsIsZero:true});
add('f10-corrupt-json',K2,'corrupt save: truncated JSON text',
  '{"root":"Chân linh căn (Kim)","realm":3,"qi":12',{newGame:true},'txt');
add('f11-invalid-realm',K2,'valid JSON but impossible data: realm 99',
  JSON.stringify({root:'x',tname:'t',mult:1,m:1,qi:1,life:100,realm:99,log:[],name:'X',rolling:false,rolled:true,rolls:1}),{newGame:true});
add('f12-pending-out-of-range',K2,'pending event index 999 (no such event): must be dropped, game still loads',
  edit(FX.find(f=>f.id==='f03-pending-event-numeric').content,o=>{o.ev=999}),
  {loaded:true,fields:{realm:2,ev:null},pendingEvent:false});
add('f13-pending-string-id',K2,'pending event stored as a string id (what a future engine may write): the legacy game drops it',
  edit(FX.find(f=>f.id==='f03-pending-event-numeric').content,o=>{o.ev='leg_cave'}),
  {loaded:true,fields:{realm:2,ev:null},pendingEvent:false,note:'CURRENT legacy behavior; a later phase will change this on purpose, after review'});
add('f14-future-fields',K2,'a save carrying fields the legacy game does not know (items, flags, buffs, chains, event history): they must survive load+save',
  edit(FX.find(f=>f.id==='f06-inventory').content,o=>{o.items={seed_huyen:1};o.flags={seed_watered:true};o.buffs=[{id:'x',until:99,mods:{gain:0.1}}];o.chains={seed:{step:2,since:10}};o.evh={leg_cave:{n:2,lastDraw:5}};o.evq=[];o.bt=12.5;o.draws=7}),
  {loaded:true,fields:{realm:3,stone:60},extraKeys:['items','flags','buffs','chains','evh','evq','bt','draws']});
add('f15-old-v1-key',K1,'a save stored under the OLD key tutien_save_v1: the game must ignore it and start fresh, leaving it untouched',
  FX.find(f=>f.id==='f02-early-life').content,{newGame:true,leftoverV1:true});
add('f16-pending-event-numeric-string',K2,'pending event stored as the string "2": the legacy load() check (s.ev>=0&&s.ev<EV.length) lets numeric-looking strings through',
  edit(FX.find(f=>f.id==='f03-pending-event-numeric').content,o=>{o.ev='2'}),
  {loaded:true,pendingEvent:'string-index',fields:{realm:2},note:'CURRENT legacy behavior (JS coercion). Relevant to the Phase 1 S.ev migration.'});

fs.mkdirSync(DIR,{recursive:true});
const index=[];let wrote=0,kept=0;
for(const f of FX){
  const file=f.id+'.'+f.ext,p=path.join(DIR,file);
  if(fs.existsSync(p)&&!regenerate){kept++}
  else{fs.writeFileSync(p,f.content);wrote++}
  index.push({id:f.id,file,key:f.key,desc:f.desc,expect:f.expect,md5:md5(fs.readFileSync(p,'utf8'))});
}
const ip=path.join(DIR,'index.json');
fs.writeFileSync(ip,JSON.stringify(index,null,1));   // metadata only; the fixture files themselves are never overwritten without --regenerate
console.log('fixtures: '+wrote+' written, '+kept+' already present and left untouched'+(regenerate?' (--regenerate)':'')+' -> '+DIR);
