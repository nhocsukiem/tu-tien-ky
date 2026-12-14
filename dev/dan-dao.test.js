'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {loadGame}=require('./harness');

function game(){
  const g=loadGame({search:'?events=v2'});
  g.click('rAuto');
  g.el('nameIn').value='Đan Sư';
  g.run('render()');
  g.click('rGo');
  g.flush();
  g.el('reduceFx').checked=true;
  g.run('stopAuto(); Object.assign(S,{paused:true,m:192,life:1000,evT:1e8,pT:1e8,realm:0,herb:0,hqs:0,alch:0,tl:false}); render(); save()');
  return g;
}
function near(expected,actual){assert.ok(Math.abs(expected-actual)<1e-9,expected+' ≠ '+actual)}

test('Đan Đạo · nút luyện, điều kiện hiển thị và thao tác dùng cùng luật',()=>{
  const g=game();
  const cases=[
    {name:'thiếu linh thảo',setup:'S.herb=0',kind:'qi'},
    {name:'đủ điều kiện',setup:'S.herb=10',kind:'qi'},
    {name:'thiếu cảnh giới',setup:'S.herb=20;S.realm=0',kind:'essence'},
    {name:'thiếu kinh nghiệm',setup:'S.herb=20;S.realm=2',kind:'essence'},
    {name:'chưa biết đan phương',setup:'S.herb=20;S.realm=2;S.alch=6',kind:'essence'},
    {name:'thiếu tuổi thọ',setup:'S.herb=10;S.life=17;S.m=203',kind:'qi'},
    {name:'đã chết',setup:'S.herb=10;S.dead=true',kind:'qi'},
    {name:'công thức không tồn tại',setup:'S.herb=10',kind:'invalid'}
  ];
  for(const item of cases){
    g.run('S=newLife(0,1);S.rolling=false;S.paused=true;S.m=192;S.life=1000;S.alch=0;S.realm=0;S.herb=0');
    g.run(item.setup);
    g.el('ddFormula').value=item.kind;
    g.run('renderFormula()');
    const quote=g.val(`DanDao.quote(S,${JSON.stringify(item.kind)})`);
    const ready=!!(quote.r&&quote.max&&!g.run('S.dead')&&g.run('S.m')+quote.months<g.run('S.life')*12);
    assert.equal(g.el('ddCraft').disabled,!quote.r||g.run('S.dead'),item.name);
    assert.equal(g.el('ddEligibility').dataset.ready,String(ready),item.name);
    if(!ready)assert.ok(g.el('ddRequirements').children.length>0||!g.el('ddHerbMissing').hidden,item.name);
    g.run(`requestAlchemy(${JSON.stringify(item.kind)})`);
    assert.equal(g.el('cf').hidden,!ready,item.name);
    g.el('cf').hidden=true;
    if(quote.r&&!g.run('S.dead')){
      g.el('ddCraft').onclick();
      assert.equal(g.el('cf').hidden,false,item.name);
      assert.equal(g.el('cfy').disabled,!ready,item.name);
      g.el('cf').hidden=true;
    }
  }
});

test('DD1 · đan phương dùng đúng loài, tuổi, dược lực, phẩm chất và biến dị',()=>{
  const g=game();
  g.run(`S.realm=2; S.alch=18; addHerb(10,0);
    LinhDuoc.stock(S,'bang-tam',299,3,true);
    LinhDuoc.stock(S,'bang-tam',300,0);
    LinhDuoc.stock(S,'hoa-linh-chi',1200,3,true)`);
  assert.equal(g.run("DanDao.quote(S,'essence').max"),1);
  g.run("LinhDuoc.stock(S,'bang-tam',300,0,true)");
  const expected=g.val(`(()=>{
    const q=DanDao.quote(S,'essence');
    return [q.max,q.mix.picks.size,[...q.mix.picks.keys()][0].age,q.mix.quality,q.mix.potency,q.odds.reduce((a,b)=>a+b,0)];
  })()`);
  assert.deepEqual(expected.slice(0,4),[2,1,300,0]);
  near(173/6,expected[4]);near(1,expected[5]);
  g.run("let draws=[.01,.01]; Math.random=()=>draws.shift()??.5; alchemy('essence')");
  assert.deepEqual(g.val(`[S.herb,S.hqs,S.alch,S.m,DanDao.stock(S,'essence'),S.pillGrades.essence.supreme,
    S.garden.lots.map(b=>[b.id,b.age,b.mut]),DanDao.quote(S,'essence').max]`),
    [8,6,19,195,3,3,[['bang-tam',299,true],['hoa-linh-chi',1200,true],['bang-tam',300,true]],1]);
  const variant=g.val(`[DanDao.quote(S,'essence').mix.potency,DanDao.quote(S,'essence').mix.bonus]`);
  assert.ok(variant[0]>expected[4]&&variant[1]>173/48000);
  g.run("LinhDuoc.consume(S,8)");
  assert.deepEqual(g.val("[S.herb,S.hqs,S.garden.lots.length,DanDao.quote(S,'essence').max]"),[0,0,0,0]);
});

test('DD1 · thiếu hoặc chưa đủ dược lực, đan phương, cảnh giới và nguyên liệu không ghi nợ',()=>{
  const g=game();
  g.run(`S.realm=1; S.alch=6; addHerb(25,0); LinhDuoc.stock(S,'bang-tam',300,0);
    DanDao.discover(S,'essence');`);
  assert.match(g.run("DanDao.quote(S,'essence').reason"),/Kết Đan/);
  g.run("S.realm=2; S.garden.lots[0].age=299");
  assert.match(g.run("DanDao.quote(S,'essence').reason"),/dược lực/);
  g.run("S.garden.lots[0].age=300; S.alch=5; alchemy('essence',5)");
  assert.match(g.run("DanDao.quote(S,'essence').reason"),/6 kinh nghiệm/);
  assert.deepEqual(g.val('[S.herb,S.m,S.alch,activeBatch]'),[26,192,5,null]);
  g.run("S.alch=6; S.m=S.life*12-4; alchemy('essence')");
  assert.equal(g.run('S.herb'),26);
  assert.equal(g.run('S.dead'),false);
});

test('DD1/DD3 · lô công thức riêng cập nhật hỏa hầu sau cơ duyên, tiếp tục không trả trùng',()=>{
  const g=game();
  g.run(`S.alch=17; addHerb(15,0); LinhDuoc.stock(S,'thanh-nguyen',100,1,false,5);
    const signal=EventEngine.trigger; let first=true;
    EventEngine.trigger=(s,activity)=>{
      if(first){first=false;s.ee.pending='ee_alch_fire_control';s.ee.pendingActivity=activity;return EventEngine.get(s.ee.pending)}
      return signal(s,activity);
    };
    S.evT=0;Math.random=()=>.01;alchemy('detox',5)`);
  assert.deepEqual(g.val('[activeBatch.phase,activeBatch.done,S.herb,S.alch,S.m]'),['encounter',1,16,18,195]);
  assert.equal(g.run("load().danDao.stock.detox"),3);
  g.el('evO').children[0].click();
  assert.deepEqual(g.val('[activeBatch.phase,S.alch,S.m]'),['paused',20,195]);
  g.run('S.evT=1e8');
  g.click('batchNext');
  assert.deepEqual(g.val("[activeBatch.phase,activeBatch.done,activeBatch.spent,S.herb,S.hqs,S.m,S.alch,S.danDao.stock.detox]"),
    ['finished',5,20,0,0,203,24,15]);
  assert.deepEqual(g.val('[load().m,load().danDao.stock.detox]'),[203,15]);
});

test('DD2 · tu vi, phẩm chất, độc, kháng tính chung và chặn liều không có tác dụng',()=>{
  const g=game();
  g.run(`S.qi=0;S.pill=4; S.realm=2; S.pillGrades={pill:{supreme:1}};
    DanDao.setStock(S,'essence',1); const cap=need();
    const first=DanDao.doseGain(DanDao.dose(S,'qi'),cap,0);`);
  assert.equal(g.run('first'),g.run('Math.floor(cap*.15/3)'));
  g.run("eatPill(); const second=DanDao.doseGain(DanDao.dose(S,'qi'),cap,0); eatPill(); eatPill('essence')");
  assert.ok(g.run('second<first'));
  assert.deepEqual(g.val("[S.pill,S.danDao.toxicity,S.danDao.resistance.qi,DanDao.dose(S,'qi').grade]"),[2,44,58,'ungraded']);
  assert.ok(g.run("DanDao.dose(S,'qi').factor<.7"));
  g.run('S.qi=cap; eatPill()');
  assert.deepEqual(g.val('[S.pill,S.danDao.toxicity]'),[2,44]);
  g.run('S.qi=0; eatPill(); const before=S.qi; eatPill()');
  assert.equal(g.run('S.danDao.toxicity'),62);
  assert.equal(g.run('S.qi-before'),g.run('Math.floor(cap*.15*1.35*(1-74*.006)*.92/3)'));
});

test('DD2 · phục hồi có ngưỡng, theo hoạt động và không lặp khi xem hoặc lưu',()=>{
  const g=game();
  g.run(`S.realm=1;S.seclusion.stageCleared=4;S.qi=need()*.5;S.danDao={v:1,month:S.m,toxicity:90,resistance:{qi:80,heal:40,bd:20}};
    const start=S.m; advance(12); advance(12,false,'cultivation'); advance(12,false,'quan');`);
  near(82.8,g.run('S.danDao.toxicity'));
  near(68.6,g.run('S.danDao.resistance.qi'));
  g.run('S.m+=2; render(); render(); save(); save()');
  near(82.4,g.run('load().danDao.toxicity'));
  near(67.9,g.run('load().danDao.resistance.qi'));
  assert.deepEqual(g.val('[19,20,49,50,74,75,100].map(DanDao.penalty)'),[0,.08,.08,.16,.16,.25,.25]);
  g.run('S.qi=need(); render()');
  g.click('ddOpen');g.click('ddRest');g.click('cfy');
  assert.equal(g.run('S.m-start'),44);
  near(78.8,g.run('S.danDao.toxicity'));
  near(63.4,g.run('S.danDao.resistance.qi'));
  assert.equal(g.run('S.qi'),g.run('ProgressiveCultivation.target(S)'));
  g.run('S.danDao.toxicity=25');
  near(7.36,g.run("DanDao.cultivationMonths(S,8,'quan')"));
  g.run('advance(1000); render()');
  assert.equal(g.run('S.danDao.toxicity'),0);
  assert.equal(g.el('ddRest').disabled,true);
});

test('DD2 · độc và cơ duyên chỉ chồng trong thời gian giao nhau, bế quan ngộ đạo dùng đúng mức hồi',()=>{
  const g=game();
  g.run(`S.realm=1;S.seclusion.stageCleared=4;S.qi=need()*.5;S.danDao={v:1,month:S.m,toxicity:25};
    S.ee.statuses={clear_flow:{until:S.m+2,source:'ee_closed_smooth'}};
    const beforeGain=gain(),beforeQi=S.qi; cult(8,'quan');`);
  near(7.544,g.run('(S.qi-beforeQi)/beforeGain'));
  near(24.6,g.run('S.danDao.toxicity'));
  g.run(`S.realm=3; S.danDao.toxicity=70; seekInsight(false)`);
  assert.deepEqual(g.val('[S.insightRealm,S.danDao.toxicity]'),[3,68.2]);
  g.run(`S.realm=4; S.danDao.toxicity=70; S.ee.items.scrollFragment=1; seekInsight(true)`);
  assert.deepEqual(g.val('[S.insightRealm,S.danDao.toxicity,S.ee.items.scrollFragment??0]'),[4,62.8,0]);
});
test('DD2 · thuốc giải độc, thương nặng và xác suất đột phá dùng đúng bản xem trước',()=>{
  const g=game();
  g.run(`S.realm=1;S.seclusion.stageCleared=8;S.qi=need();S.danDao={v:1,month:S.m,toxicity:100,resistance:{heal:80,bd:80}};
    DanDao.setStock(S,'detox',2); S.pillGrades={detox:{supreme:2},'bdp:1':{high:1}};
    S.hurt=2;S.heal=1; S.bdp[1]=1;S.boost=1;
    const odds=DanDao.breakthroughChance(S);healPill();takeDetox();takeDetox();`);
  assert.deepEqual(g.val('[S.hurt,S.heal,S.danDao.toxicity,S.danDao.stock.detox,S.danDao.detoxReadyAt]'),[1,0,57,1,198]);
  assert.ok(g.run('odds<.4'));
  g.run("advance(6,true,'meditate');takeDetox();S.qi=need();render()");
  near(10.4,g.run('S.danDao.toxicity'));
  assert.equal(g.el('trialPercent').textContent,g.run("Math.round(DanDao.breakthroughChance(S)*100)+'%'"));
  g.run("const predicted=DanDao.breakthroughChance(S);Math.random=()=>predicted-.00001;breakthrough()");
  assert.deepEqual(g.val("[S.realm,S.bdp[1],S.danDao.toxicity,S.danDao.resistance.bd]"),[2,0,21.4,80]);
});

test('DD3 · cơ duyên mở đan phương, ngưỡng kinh nghiệm là đường dự phòng, đan cũ lưu nguyên',()=>{
  const g=game();
  g.run(`delete S.danDao; S.pill=3;S.heal=2;S.bdp={0:1};S.pillGrades={pill:{medium:1}};
    localStorage.setItem(KEY,JSON.stringify(S));S=load();`);
  assert.deepEqual(g.val('[S.pill,S.heal,S.bdp[0],S.pillGrades.pill.medium,S.danDao.v,S.danDao.toxicity]'),[3,2,1,1,1,0]);
  g.run("S.ee.pending='ee_alch_fire_control';S.ee.pendingActivity='alchemy';addHerb(3,0);");
  assert.match(g.run("EventEngine.getChoicesFor(EventEngine.get(S.ee.pending),S)[0].details.join(' ')"),/đan phương Thanh Độc Đan/);
  assert.equal(g.run("EventEngine.choose(S,'record_exp').ok"),true);
  assert.deepEqual(g.val("[S.alch,DanDao.known(S,'detox'),S.danDao.discovered.detox]"),[2,true,true]);
  g.run("S.ee.pending='ee_alch_rare_material';S.ee.pendingActivity='alchemy';addHerb(3,0);Math.random=()=>0");
  assert.equal(g.run("EventEngine.choose(S,'try_variant').ok"),true);
  assert.equal(g.run("S.danDao.discovered.essence"),true);
  g.run('save();S=load()');
  assert.deepEqual(g.val("[S.alch,DanDao.known(S,'essence'),S.pill]"),[4,true,5]);
  g.run("delete S.danDao; const ranks=[0,6,18,45,100].map(xp=>{S.alch=xp;return DanDao.progression(S).rank.name})");
  assert.deepEqual(g.val('ranks'),['Học Đồ','Đan Sĩ','Đan Sư','Đan Tông','Đan Thánh']);
  g.run("S.alch=6; const early=DanDao.quote(S,'qi'); S.alch=100; const late=DanDao.quote(S,'qi')");
  assert.ok(g.run("DanDao.known(S,'essence')&&late.success>early.success&&late.months<early.months&&late.blast<early.blast&&late.odds[3]>early.odds[3]"));
});

test('DD5 · số đan, độc và hỏa hầu bắt đầu lại đúng một lần khi chuyển kiếp',()=>{
  const g=game();
  g.run("S.alch=100;S.pill=8;S.danDao=DanDao.settle(S);S.danDao.toxicity=70;die();reborn()");
  const snapshot="([S.gen,S.m,S.alch,S.pill,DanDao.read(S).toxicity,DanDao.stock(S,'detox'),S.completedLives.length])";
  const fresh=g.val(snapshot);
  assert.deepEqual(fresh.slice(1),[192,0,0,0,0,1]);
  g.run('S=load()');
  assert.deepEqual(g.val(snapshot),fresh);
});
