'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {loadGame}=require('./harness');

function journey({legacy=false,reduced=true}={}){
  const game=loadGame({search:legacy?'?events=legacy':'?events=v2'});
  game.click('rAuto');
  game.el('nameIn').value='Ngoại du';
  game.run('render()');
  game.click('rGo');
  game.flush();
  game.run('S.life=1000; S.evT=10000; S.pT=10000; S.herb=30; S.hqs=0; S.stone=2; save(); render()');
  game.el('reduceFx').checked=reduced;
  return game;
}

test('lô thường trả từng lượt và khóa tự tu luyện, tải lại chỉ giữ lượt đã trả',()=>{
  const game=journey({reduced:false});
  game.run('Math.random=()=>.16; startAuto(); Math.random=()=>.78; thamhiem(5); beginBatch("qi",10)');
  assert.deepEqual(game.val('[activeBatch.kind,activeBatch.done,auto]'),['explore',0,null]);
  game.advance(309);
  assert.equal(game.run('S.m'),192);
  game.advance(1);
  assert.deepEqual(game.val('[S.m,activeBatch.done,load().m]'),[195,1,195]);
  const resumed=loadGame({storage:Object.fromEntries(game.storage)});
  resumed.click('continueGame');
  assert.deepEqual(resumed.val('[S.m,activeBatch]'),[195,null]);
  game.click('batchEnd');
  game.advance(2000);
  assert.match(game.el('batchStatus').textContent,/kết thúc sớm/);
  game.click('batchEnd');
  assert.deepEqual(game.val('[S.m,S.paused,activeBatch,auto]'),[195,true,null,null]);
});

test('giảm hiệu ứng trả ngay và giữ đúng tổng mẻ đã xác nhận cho ×10',()=>{
  for(const count of [1,4,7]){
    const game=journey();
    game.el('alchemyBatch').value='10';
    game.run('S.herb='+count+'*3; Math.random=()=>.05');
    game.click('bAlch');
    assert.match(game.el('cft').textContent,new RegExp('Số lần: '+count+' ·'));
    game.click('cfy');
    assert.deepEqual(game.val('[S.alch,S.herb,S.m,activeBatch.done,activeBatch.total,activeBatch.phase,activeBatch.timer,auto]'),
      [count,0,192+count*2,count,count,'finished',null,null]);
    assert.equal(game.el('batchWin').textContent,count+' lần · 100%');
    assert.match(game.el('batchLog').children[0].children[1].textContent,/Thượng phẩm/);
  }
});

test('cơ duyên cũ giữ lượt, ghi lựa chọn vào dòng đúng rồi tiếp tục chính xác',()=>{
  const game=journey({legacy:true});
  game.run('Math.random=()=>0; thamhiem(5)');
  assert.deepEqual(game.val('[activeBatch.phase,activeBatch.done,S.m,auto]'),['encounter',1,195,null]);
  assert.equal(game.visible('batchDialog'),false);
  assert.match(game.el('evBatch').textContent,/1\/5 lượt/);
  game.run('pick(2)');
  const row=game.el('batchLog').children[0].children[1];
  assert.match(row.textContent,/Linh dược vách đá/);
  assert.match(row.children[0].textContent,/lặng lẽ rời đi/);
  assert.equal(game.run('activeBatch.phase'),'paused');
  game.run('Math.random=()=>.78; S.evT=10000');
  game.click('batchNext');
  assert.deepEqual(game.val('[activeBatch.phase,activeBatch.done,S.m]'),['finished',5,207]);
  game.click('batchEnd');
  assert.equal(game.run('auto!==null'),true);
});

test('lượt Ngoại du ghi kết quả hành động, còn biến cố thụ động giữ riêng trong nhật ký',()=>{
  const game=journey();
  game.run('S.pT=0; let rolls=[.78,.17,.5,.5,.2]; Math.random=()=>rolls.shift()??.78; thamhiem(5)');
  assert.equal(game.run('activeBatch.phase'),'paused');
  const row=game.el('batchLog').children[0];
  assert.match(row.children[1].textContent,/bên khe suối/);
  assert.doesNotMatch(row.children[1].textContent,/đại hạn/);
  assert.equal(row.dataset.state,'interrupted');
  assert.equal(game.run("S.log.some(entry=>entry.t.includes('đại hạn'))"),true);
});

test('luyện đan dừng ở nổ lò, cạn nguyên liệu giữa lô và thọ nguyên',()=>{
  const burst=journey();
  burst.run('let rolls=[.99,.1]; Math.random=()=>rolls.shift()??.78; alchemy("qi",5)');
  assert.deepEqual(burst.val('[activeBatch.done,S.herb,S.hurt,S.alch]'),[1,27,1,1]);
  assert.match(burst.el('batchStatus').textContent,/Nổ lò/);

  const stock=journey({reduced:false});
  stock.run('Math.random=()=>.05; alchemy("qi",5)');
  stock.advance(310);
  stock.run('S.herb=2');
  stock.advance(310);
  assert.deepEqual(stock.val('[activeBatch.done,S.herb,S.alch]'),[1,2,1]);
  assert.match(stock.el('batchStatus').textContent,/Không đủ linh thảo/);

  const life=journey();
  life.run('S.m=S.life*12-4; Math.random=()=>.05; alchemy("qi",5)');
  assert.deepEqual(life.val('[activeBatch.done,S.herb,S.dead,S.alch]'),[1,27,false,1]);
  assert.match(life.el('batchStatus').textContent,/Không đủ thọ nguyên/);
});

test('tử vong do kết quả chuyến đi hoặc lựa chọn không tiếp tục lô',()=>{
  const trip=journey();
  trip.run('S.m=S.life*12-7; S.stone=0; let rolls=[.8,.57]; Math.random=()=>rolls.shift()??.8; thamhiem(10)');
  assert.deepEqual(trip.val('[S.dead,activeBatch,auto,load().dead]'),[true,null,null,true]);

  const event=journey({legacy:true});
  event.run('S.m=S.life*12-8; Math.random=()=>0; thamhiem(5); Math.random=()=>.99; pick(0)');
  assert.deepEqual(event.val('[S.dead,activeBatch,auto,load().dead]'),[true,null,null,true]);
});

test('cơ duyên khi luyện đan giữ nguyên mẻ đã tính và cộng đúng thời gian xử lý',()=>{
  const game=journey();
  game.run('S.realm=1; S.evT=0; Math.random=()=>.05; alchemy("qi",5)');
  assert.deepEqual(game.val('[activeBatch.phase,activeBatch.done,S.alch,S.herb,S.m]'),['encounter',1,1,27,194]);
  assert.match(game.el('evBatch').textContent,/Luyện đan · 1\/5 lần/);
  game.el('evO').children[0].click();
  assert.deepEqual(game.val('[activeBatch.phase,activeBatch.done,S.alch,S.herb,S.m]'),['paused',1,1,27,200]);
  assert.match(game.el('batchLog').children[0].children[1].children[0].textContent,/nghiền ngẫm/);
  assert.equal(game.el('batchLog').children[0].children[0].textContent,'Tháng 0–8');
  game.run('S.evT=10000');
  game.click('batchNext');
  assert.deepEqual(game.val('[activeBatch.phase,activeBatch.done,S.alch,S.herb,S.m]'),['finished',5,5,15,208]);
});
