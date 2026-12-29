const assert = require('node:assert/strict');
const test = require('node:test');
const {loadGame} = require('./harness');

function journey() {
  const game = loadGame({seed: 73});
  game.run('toggleRoll(); $("nameIn").value="QA"; startLife(); S.evT=1e9; S.pT=1e9');
  game.flush();
  return game;
}

test('tạm dừng và chờ đột phá chặn nhịp tự động, thao tác chủ động vẫn tính thời gian', () => {
  const game = journey();
  game.run('S.realm=4; S.life=10000; toggleAuto()');
  const before = game.run('S.m');
  game.advance(2000);
  assert.equal(game.run('S.m'), before);
  game.run('cult(STEP())');
  assert.equal(game.run('S.m'), before+60);
  game.run('S.qi=need()-1; toggleAuto()');
  game.advance(2000);
  assert.equal(game.run('S.m'), before+61);
  assert.equal(game.run('S.qi'), game.run('need()'));
  assert.equal(game.run('auto'), null);
});

test('bắt đầu kiếp mới chỉ ghi một lời mở đầu', () => {
  const game = journey();
  game.run('startLife(); startLife()');
  assert.equal(game.run("S.log.filter(e=>e.t.startsWith('Năm 16 tuổi')).length"), 1);
  game.run("S.log.push({...S.log[0]}, {t:'Gió thổi',c:''}, {t:'Gió thổi',c:''}); save()");
  assert.equal(game.run("load().log.filter(e=>e.t.startsWith('Năm 16 tuổi')).length"), 1);
  assert.equal(game.run("load().log.filter(e=>e.t==='Gió thổi').length"), 2);
});

test('cơ duyên ghi đúng lượng tu vi nhận được khi sắp đầy', () => {
  const game = journey();
  game.run('S.qi=need()-2; EVENTS[0]()');
  assert.equal(game.run('S.qi'), game.run('need()'));
  assert.match(game.run('S.log[0].t'), /\. Tu vi tăng 2\.$/);
  game.run('EVENTS[0]()');
  assert.equal(game.run('S.qi'), game.run('need()'));
  assert.doesNotMatch(game.run('S.log[0].t'), /tu vi tăng/i);
});

test('đan gần viên mãn giữ tu vi thật và hiển thị phần lẻ', () => {
  const game = journey();
  game.run('S.qi=need()-12.125; S.pill=1; eatPill()');
  assert.equal(game.run('S.qi'), game.run('need()'));
  assert.match(game.run('S.log[0].t'), /tu vi tăng 12,1/);
});

test('mỗi mẻ trong lô có cùng chi phí, xác suất và tiến trình như luyện lần lượt', () => {
  function brew(batch) {
    const game = journey();
    game.run("$('reduceFx').checked=true; S.herb=30; S.hqs=30; Math.random=()=>.25;");
    game.run(batch?'alchemy("qi",5)':'for(let i=0;i<5;i++){alchemy("qi");if(fxBusy)$("fxok").onclick()}');
    return game.val('[S.herb,S.hqs,S.m,S.alch,S.pill,S.pillGrades]');
  }
  assert.deepEqual(brew(true), brew(false));
  assert.deepEqual(brew(true).slice(0,5), [15,15,202,5,5]);
});

test('lô dừng ở cơ duyên, nổ lò và cạn thọ nguyên', () => {
  const game = journey();
  game.run("S.evT=0; plant(5)");
  assert.equal(game.run('S.herb'), 1);
  assert.equal(game.run('pendingEncounter()'), true);

  const furnace = journey();
  furnace.run("$('reduceFx').checked=true; let draws=[.99,.1]; Math.random=()=>draws.shift()??.48; S.herb=30; alchemy('qi',5)");
  assert.deepEqual(furnace.val('[S.herb,S.alch,S.hurt,S.m]'), [27,1,1,194]);

  const last = journey();
  last.run('S.m=S.life*12-.1; plant(5)');
  assert.deepEqual(last.val('[S.dead,S.herb]'), [true,1]);
});

test('thời lượng lớn dùng năm và tháng với dấu hàng nghìn tiếng Việt', () => {
  const game = journey();
  assert.equal(game.run('fmtT(99673.2)'), '8.306 năm 1 tháng');
  assert.equal(game.run('fmtT(1.25)'), '1,25 tháng');
});

test('sự kiện trong cửa sổ gần nhất nhường lượt khi có ứng viên phù hợp', () => {
  const game = journey();
  game.run(`S.realm=2; S.life=10000; S.stone=20; Math.random=()=>0;
    const initial=EventEngine.selectNextEvent(S,'explore');
    const firstId=initial.id;
    S.ee.recent=[firstId];
    const nextId=EventEngine.selectNextEvent(S,'explore').id;`);
  assert.notEqual(game.run('firstId'), game.run('nextId'));
});
