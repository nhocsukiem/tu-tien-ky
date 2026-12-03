const fs=require('fs');
const assets=JSON.parse(fs.readFileSync('.qa-art-artifacts/asset-metadata.json','utf8'));
function role(file){
 if(file.includes('/icons/journal/'))return 'Biểu tượng nhật ký';
 if(file.includes('/jade/'))return 'Giao diện và vật phẩm';
 if(file.includes('/linh-duoc/'))return 'Linh Điền và dược liệu';
 if(file.includes('/cinema/'))return 'Hoạt cảnh';
 if(/dao-si|portrait|nhap-dao|chi-diem/.test(file))return 'Nhân vật';
 if(/luyen-dan|dan-thanh|dan-that|alchemy|pill/.test(file))return 'Luyện đan';
 if(/dot-pha|tribu|formation/.test(file))return 'Đột phá và thiên kiếp';
 if(/bi-canh|tham-hiem|ky-ngo|relic/.test(file))return 'Ngoại du và cơ duyên';
 if(/herb|thao|seed|gourd/.test(file))return 'Dược liệu';
 return 'Bối cảnh hoặc vật phẩm';
}
function classification(file){
 if(/garden-bed(-hole)?\.webp|spirit-seed\.webp/.test(file))return ['KEEP','Tài nguyên mới của hoạt cảnh gieo hạt'];
 if(file.includes('/icons/journal/'))return ['IMPROVE','Biểu tượng phẳng; cần điều chỉnh chất liệu khi mở rộng bộ icon'];
 if(/img\/(spirit-herb|spirit-stone|healing-pill|qi-pill)\.webp/.test(file))return ['IMPROVE','Icon cũ nhỏ và nền sáng; chỉ dùng ở cỡ nhỏ hiện tại'];
 if(file==='img/mysterySeed.png')return ['REPLACE','Giữ trong kho; vai trò hạt rơi trong hoạt cảnh đã chuyển sang spirit-seed.webp'];
 return ['KEEP','Phù hợp bảng màu và chất liệu, hoặc là biểu tượng UI có chủ đích'];
}
function csv(value){return '"'+String(value??'').replaceAll('"','""')+'"'}
const rows=[['Tệp','Vai trò','Phân loại','Nguồn','Quyền sử dụng','Nơi dùng / lưu ý','Rộng','Cao','Byte']];
for(const a of assets){
 if(!fs.existsSync(a.file))continue;
 const [status,note]=classification(a.file),generated=/garden-bed(-hole)?\.webp|spirit-seed\.webp/.test(a.file);
 rows.push([a.file,role(a.file),status,generated?'imagegen tích hợp; prompt trong GAME_ART_DIRECTION.md':'Có sẵn trong repository; chưa ghi nguồn gốc',generated?'Ảnh gốc tạo theo prompt dự án; xem điều khoản công cụ':'Chưa xác minh',note,a.width,a.height,a.bytes]);
}
rows.push(['Chưa có: hoạt cảnh tu luyện cận cảnh','Tu luyện','MISSING','Chưa tạo','Chưa xác minh','Chỉ làm khi đánh giá hoạt cảnh hiện tại chưa đủ',0,0,0]);
rows.push(['Chưa có: chuyển tiếp kết quả lôi kiếp riêng','Thiên kiếp','MISSING','Chưa tạo','Chưa xác minh','Đánh giá sau khi thử canvas lôi kiếp hiện tại',0,0,0]);
fs.writeFileSync('GAME_ASSET_REGISTER.csv','\ufeff'+rows.map(row=>row.map(csv).join(',')).join('\r\n')+'\r\n');
console.log(JSON.stringify({assets:rows.length-3,missing:2,register:'GAME_ASSET_REGISTER.csv'}));
