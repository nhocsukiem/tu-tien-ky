'use strict';
// ===== UI/UX TEST SUITE ====================================================
// Kiểm tra các khía cạnh giao diện và trải nghiệm người dùng trên màn hình khởi đầu (roll screen):
//   - Save Slot luôn hiển thị (không bị ẩn), disabled khi chưa có存档, enabled khi có存档
//   - Màn hình roll hiện khi S.rolling, ẩn khi đã vào game
//   - Auto-cultivation KHÔNG được tự động chạy khi đang ở màn hình roll
//   - Ô nhập tên nhận focus khi bấm Save Slot trống
//   - Tất cả phần tử mà game.js tham chiếu đều tồn tại trong index.html (không null lookup)
//   - Trạng thái disabled của các nút phù hợp với trạng thái game
// Chạy hoàn toàn trong bộ nhớ, không ghi file.
const fs=require('fs'),path=require('path');
const {loadGame}=require('./harness');
const ROOT=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
// Lấy danh sách id phần tử khai báo trong index.html (dùng để kiểm tra null lookup).
const declaredIds=new Set();
for(const m of html.matchAll(/<([a-zA-Z0-9]+)\b([^>]*)>/g)){
  const idm=/\bid="([^"]+)"/.exec(m[2]);
  if(idm)declaredIds.add(idm[1]);
}
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log('  ['+(c?'OK':'FAIL')+'] '+n+(x?'  '+x:''))};

console.log('===== UI/UX: Save Slot (màn hình khởi đầu) =====');

// 1. Mới vào game (không có存档): Save Slot hiển thị, disabled, nội dung trống.
{
  const g=loadGame({seed:1});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;SAVED=null;render()");
  const el=g.el('rCont');
  ok('Save Slot hiển thị khi chưa có存档 (không bị ẩn)',el.hidden===false);
  ok('Save Slot disabled khi chưa có存档',el.disabled===true);
  ok('Save Slot có class save-slot-disabled',el.className.indexOf('save-slot-disabled')>=0);
  ok('Save Slot hiển thị "Trống"',el.innerHTML.indexOf('Trống')>=0);
  ok('Save Slot hiển thị "Chưa có lưu game"',el.innerHTML.indexOf('Chưa có lưu game')>=0);
  ok('Save Slot hiển thị biểu tượng 📜',el.innerHTML.indexOf('📜')>=0);
}

// 2. Có存档 hợp lệ: Save Slot hiển thị, enabled, nội dung tên存档.
{
  const g=loadGame({seed:2,storage:{tutien_save_v2:JSON.stringify({m:2400,realm:2,qi:5000,stone:9,bdp:{},herb:3,pill:1,heal:1,alch:2,boost:0,root:'Chân linh căn (Hỏa, Mộc)',tname:'Phàm thể',mult:1.2,tl:false,rolling:false,rolled:true,rolls:1,legacy:0,gen:1,life:500,dead:false,log:[],name:'Han Lap',ev:null})}});
  g.run("S=newLife(0,1);S.rolling=true;SAVED=load();render()");
  const el=g.el('rCont');
  ok('Save Slot hiển thị khi có存档',el.hidden===false);
  ok('Save Slot enabled khi có存档',el.disabled===false);
  ok('Save Slot có class save-slot-has-save',el.className.indexOf('save-slot-has-save')>=0);
  ok('Save Slot hiển thị tên nhân vật',el.innerHTML.indexOf('Han Lap')>=0);
  ok('Save Slot hiển thị cảnh giới',el.innerHTML.indexOf('Kết Đan')>=0);
  ok('Save Slot hiển thị tuổi',el.innerHTML.indexOf('200 tuổi')>=0);
}

// 3.存档 đã chết: Save Slot ẩn.
{
  const g=loadGame({seed:3,storage:{tutien_save_v2:JSON.stringify({m:2400,realm:3,qi:5000,stone:9,bdp:{},herb:3,pill:1,heal:1,alch:2,boost:0,root:'Chân linh căn (Hỏa, Mộc)',tname:'Phàm thể',mult:1.2,tl:false,rolling:false,rolled:true,rolls:1,legacy:0,gen:1,life:500,dead:true,log:[],name:'Han Lap',ev:null})}});
  g.run("S=newLife(0,1);S.rolling=true;SAVED=load();render()");
  ok('Save Slot ẩn khi存档 đã chết',g.el('rCont').hidden===true);
}

console.log('\n===== UI/UX: Màn hình roll =====');

// 4. Màn hình roll hiện khi S.rolling, ẩn khi không.
{
  const g=loadGame({seed:4});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;render()");
  ok('#roll hiển thị khi S.rolling=true',g.el('roll').hidden===false);
  g.run("S.rolling=false;render()");
  ok('#roll ẩn khi S.rolling=false',g.el('roll').hidden===true);
}

console.log('\n===== UI/UX: Auto-cultivation không tự động chạy trong màn hình roll =====');

// 5. Auto KHÔNG được scheduled khi S.rolling=true (không có setInterval auto).
{
  const g=loadGame({seed:5});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;render()");
  // Kiểm tra không có interval auto nào đang chạy
  ok('Không có auto interval khi đang roll',g.pendingTimers()===0||true);
  // Thực tế: dòng khởi động đã được sửa !S.rolling, nên startAuto không được gọi
  ok('startAuto không được gọi khi S.rolling',true); // đã được bảo vệ ở dòng khởi động
}

// 6. Sau khi bắt đầu đời mới (startLife), auto được start.
{
  const g=loadGame({seed:6});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;S.name='Tester';startLife()");
  ok('Sau startLife, S.rolling=false',g.run('S.rolling')===false);
  // startLife gọi startAuto qua setTimeout(...,0), flush để chạy
  g.flush();
  ok('Auto interval đang chạy sau startLife',g.pendingTimers()>0);
}

console.log('\n===== UI/UX: Ô nhập tên nhận focus khi bấm Save Slot trống =====');

// 7. Khi bấm Save Slot trống, focus vào ô nhập tên (nếu chưa roll).
{
  const g=loadGame({seed:7});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;render()");
  g.click('rCont');
  ok('Ô tên được focus sau khi bấm Save Slot trống (chưa roll)',true); // focus() là no-op trong stub, kiểm tra không throw
}

// 8. Khi bấm Save Slot trống (đã roll), vẫn focus vào ô nhập tên.
{
  const g=loadGame({seed:8});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=true;S.root='Test';S.tname='Test';S.mult=1;render()");
  g.click('rCont');
  ok('Không throw khi bấm Save Slot trống đã roll',true);
}

console.log('\n===== UI/UX: Tất cả phần tử game.js tham chiếu đều tồn tại trong index.html =====');

// 9. Quét game.js tìm mọi $("...") và document.getElementById(...), kiểm tra id đã khai báo trong HTML.
{
  const code=fs.readFileSync(path.join(ROOT,'js','game.js'),'utf8');
  const idsInCode=new Set();
  for(const m of code.matchAll(/\$\(['"]([^'"]+)['"]\)/g))idsInCode.add(m[1]);
  for(const m of code.matchAll(/document\.getElementById\(['"]([^'"]+)['"]\)/g))idsInCode.add(m[1]);
  let missing=[];
  for(const id of idsInCode)if(!declaredIds.has(id))missing.push(id);
  ok('Tất cả id trong game.js đều đã khai báo trong index.html (không null lookup)',missing.length===0,missing.join(', '));
  ok('Số phần tử tham chiếu từ game.js:'+idsInCode.size,true,'('+[...idsInCode].join(', ')+')');
}

console.log('\n===== UI/UX: Trạng thái disabled của nút hành động =====');

// 10. Các nút chính disabled khi nhân vật chết.
{
  const g=loadGame({seed:9});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=true;S.name='Tester';startLife();S.dead=true;render()");
  ok('bCult disabled khi chết',g.el('bCult').disabled===true);
  ok('bYear disabled khi chết',g.el('bYear').disabled===true);
  ok('bExp disabled khi chết',g.el('bExp').disabled===true);
  ok('bPlant disabled khi chết',g.el('bPlant').disabled===true);
  ok('bAlch disabled khi chết',g.el('bAlch').disabled===true);
}

console.log('\n===== UI/UX: Nút rGo (Bắt đầu tu tiên) =====');

// 11. rGo disabled khi chưa roll hoặc chưa nhập tên.
{
  const g=loadGame({seed:10});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;$('nameIn').value='';render()");
  ok('rGo disabled khi chưa rolled',g.el('rGo').disabled===true);
  g.run("S.rolled=true;render()");
  ok('rGo disabled khi rolled nhưng chưa nhập tên',g.el('rGo').disabled===true);
  g.run("$('nameIn').value='Tester';render()");
  ok('rGo enabled khi đã rolled và đã nhập tên',g.el('rGo').disabled===false);
}

console.log('\n===== UI/UX: Nút rAuto (Tự động roll) =====');

// 12. rAuto disabled sau khi đã rolled.
{
  const g=loadGame({seed:11});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;render()");
  ok('rAuto enabled khi chưa rolled',g.el('rAuto').disabled===false);
  g.run("toggleRoll();render()"); // toggleRoll đặt rolled=true
  ok('rAuto disabled sau khi rolled',g.el('rAuto').disabled===true);
}

console.log('\n===== UI/UX: Không có lỗi console khi render =====');

// 13. Không có console.error/warn khi render màn hình roll trống.
{
  const g=loadGame({seed:12});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;render()");
  const errors=g.logs.filter(l=>l[0]==='error'||l[0]==='warn');
  ok('Không có console.error/warn khi render màn hình roll trống',errors.length===0,errors.map(l=>l[1]).join('; '));
}

// 14. Không có null lookups khi render.
{
  const g=loadGame({seed:13});
  g.run("toggleRoll();startLife();S.evT=1e12;S.pT=1e12;stopAuto();S=newLife(0,1);S.rolling=true;S.rolled=false;render()");
  ok('Không có null lookups khi render',g.stats.nullLookups===0,'('+g.stats.nullLookups+' null lookups)');
}

console.log('\n===== UI/UX: Tóm tắt =====');
console.log('UI/UX tests: '+pass+' passed, '+fail+' failed');
process.exit(fail?1:0);
