# Báo cáo bàn giao · Thực thi theo lô Ngoại du & Luyện đan (×5/×10)

**Ngày lập:** 02/12/2026  
**Nhánh Git:** `main` (commit nền gần nhất: `604935f` — *feat: release v2.2.0 - Linh Duoc major expansion*)  
**Trạng thái:** Codex dừng do chạm giới hạn sử dụng khi đang hoàn thiện và kiểm thử trình duyệt cho bộ điều phối lô ×5/×10. Toàn bộ thay đổi hiện có đã được giữ nguyên vẹn.

---

## 1. Điểm dừng chính xác của Codex

Codex đã hoàn thành đợt sửa lỗi và cân bằng từ playtest V2.2.1 (được ghi nhận trong [V2.2.1-PLAYTEST.md](V2.2.1-PLAYTEST.md)), sau đó chuyển sang nâng cấp **Ngoại du** (`thamhiem`) và **Luyện đan** (`alchemy`) để chạy theo lô ×5/×10 có hộp thoại tiến trình dùng chung (`#batchDialog`).

Codex dừng đúng tại bước **kiểm thử trình duyệt cho bộ điều phối lô mới**:
- Kịch bản [dev/batch221-browser.py](dev/batch221-browser.py) được tạo để kiểm tra các bộ chọn `#expeditionCount`, `#alchemyBatch`, chạy ×1/×5/×10 ở giao diện sáng/tối (1024×812 và 375×812), tạm dừng khi gặp cơ duyên, tiếp tục, thiếu nguyên liệu, nổ lò và giới hạn thọ nguyên.
- Như đã ghi ở mục **Bàn giao phần xử lý theo lô** trong [V2.2.1-PLAYTEST.md](V2.2.1-PLAYTEST.md), trình duyệt thử nghiệm vẫn dừng ở trạng thái tạo nhân vật (`S.rolling === true`), khiến lượt ×1 đầu tiên không tiến thời gian và kịch bản dừng ở assertion đầu của `light explore x1` (dòng 20 trong [dev/batch221-browser.py](dev/batch221-browser.py)).
- Codex chưa kịp truy ra nguyên nhân `rolling = true` trong môi trường kiểm thử, chưa cập nhật lại unit test cũ ([dev/travel-v221.test.js](dev/travel-v221.test.js)) và chưa hoàn tất rà soát UI/UX cho `#batchDialog` và `#evBatch`.

---

## 2. Công việc đã hoàn thành

### 2.1. Các sửa đổi playtest V2.2.1 đi kèm trong vùng staging
- **Cảnh giới, tâm ma và hồi thương** ([js/character.js](js/character.js), [js/game.js](js/game.js), [js/inventory.js](js/inventory.js), [js/bag.js](js/bag.js), [js/activity-cards.js](js/activity-cards.js)):
  - Tách `S.fails` (tối đa 3 lần theo cảnh giới) khỏi `S.demon` (tầng tâm ma hóa giải bằng bế quan hoặc Hồi Thương Đan) và `S.restM`.
  - Cập nhật `fatalRisk()` cộng 2,5 điểm % mỗi tầng tâm ma từ Hóa Thần.
  - Sửa `recoverWounds()` giữ phần tháng dư khi vượt nhiều mốc hồi thương.
  - Bổ sung `explorationLongevity()` giới hạn +15 năm gia thọ từ kỳ ngộ thường mỗi cảnh giới ([js/character.js](js/character.js), [js/events.js](js/events.js)).
  - Bổ sung `discardObsoletePills()` cho phép bỏ đan đột phá quá cảnh giới sau khi xác nhận trong Túi trữ vật ([js/inventory.js](js/inventory.js), [js/bag.js](js/bag.js)).
- **Linh Dược, luyện đan và sự kiện** ([js/linh-duoc.js](js/linh-duoc.js), [js/alchemy.js](js/alchemy.js), [js/garden-ui.js](js/garden-ui.js), [css/garden.css](css/garden.css), [js/event-engine.js](js/event-engine.js), [js/events-v2.js](js/events-v2.js)):
  - Thu nhanh ven núi cấp 1 gốc linh thảo chung Hạ phẩm theo `plantT()` (`PLANT_YIELD = 1`).
  - Thêm `LinhDuoc.lotBonus()`, `ingredientBonus()`, `springRoom()`; cộng `gradeShift = LinhDuoc.ingredientBonus(S, H) / 2` vào `alchemyOnce()`.
  - Lọc sự kiện linh tuyền `ee_explore_spirit_vein` khi bình đầy (`LinhDuoc.springRoom(s) > 0`), hiển thị biên nhận tài nguyên thực tế trong `EventEngine.applyEffects()` và chỉ dẫn hạt bí ẩn trong Linh Điền.
  - Cố định chiều cao `.garden-shell` và xóa thông báo cũ khi đổi ô đất trong `drawField()`.
- **Giao diện, lôi kiếp và tài liệu** ([css/style.css](css/style.css), [css/field-guide.css](css/field-guide.css), [js/tribulation.js](js/tribulation.js), [CHANGELOG.md](CHANGELOG.md), [README.md](README.md), [V2.2.1-PLAYTEST.md](V2.2.1-PLAYTEST.md), `art-review/v221/*`):
  - Sửa tương phản hover nút `.main`, tách bố cục `.nurture-body` và `.cultivation-actions`, cho phép `tribulation()` giải quyết ngay kết quả khi bật `reducedEffects()`, giữ tên nhập trước lúc bắt đầu (`S.name`) và cập nhật phiên bản `v2.2.1`.

### 2.2. Phần thực thi theo lô ×5/×10 (Ngoại du & Luyện đan)
- **Giao diện HTML & CSS** ([index.html](index.html), [css/field-guide.css](css/field-guide.css)):
  - Thêm hộp thoại `#batchDialog` (`#batchTitle`, `#batchProgress`, `#batchMeter`, `#batchTotals`, `#batchLog`, `#batchStatus`, `#batchEnd`, `#batchNext`) trong [index.html](index.html).
  - Thêm `<small id="evBatch" hidden></small>` trong `#ev` để báo tiến trình lô khi có cơ duyên xen vào.
  - Thêm bộ chọn `<select id="expeditionCount">` (`1 lượt`, `×5 lượt`, `×10 lượt`) trong `#explorePanel` và giữ `<select id="alchemyBatch">` (`1`, `5`, `10`) trong `#alchemyPanel`.
  - Bổ sung CSS cho `.expedition-actions`, `#batchDialog`, `.batch-card`, `#batchLog`, `.batch-controls` trong [css/field-guide.css](css/field-guide.css).
- **Bộ điều phối lô dùng chung** ([js/activity-cards.js](js/activity-cards.js)):
  - Cài đặt `activeBatch` cùng các hàm `beginBatch(kind, total)`, `closeBatch(b)`, `finishBatch(b, reason)`, `scheduleBatch(b)`, `stepBatch(b)`, `syncBatch()`.
  - Khóa `activeBatch` để không mở hai lô chồng nhau; `canAuto()` trong [js/game.js](js/game.js) kiểm tra `!activeBatch` để không tự tu luyện xen vào.
  - Sau mỗi lượt trong `stepBatch()`, gọi `save()` ngay; nếu tải lại trang giữa chừng thì lô kết thúc nhưng các lượt đã xong vẫn được giữ.
  - Kiểm tra điều kiện dừng trước lượt kế tiếp (`S.m + duration >= S.life * 12` hoặc `S.herb < cost`), dừng ngay khi nổ lò (`boom`) hoặc tử vong (`S.dead`), tạm ẩn `#batchDialog` khi `pendingEncounter()` hoặc `fxBusy` và chuyển sang trạng thái `paused` sau khi xử lý xong cơ duyên hoặc khi gặp nguy hiểm (`entry.c === 'b'`, `entry.kind === 'injury'`, hoặc `S.m - month > 3`).
- **Tích hợp điều khiển và quản lý hộp thoại** ([js/alchemy.js](js/alchemy.js), [js/game.js](js/game.js), [js/dialogs.js](js/dialogs.js)):
  - `thamhiem(requested)` và `alchemy(kind, count)` chuyển hướng `5` hoặc `10` sang `beginBatch(...)`.
  - `#bExp` đọc giá trị `#expeditionCount`, trong khi `#trialExplore` gọi trực tiếp `thamhiem(1)`.
  - `render()` gọi `syncBatch()`; `overlays` trong [js/dialogs.js](js/dialogs.js) đưa `"batchDialog"` vào thứ tự ưu tiên overlay (sau `ev`, trước `roll`) và hỗ trợ phím `Escape` gọi `$("#batchEnd").click()`.

---

## 3. Logic chưa hoàn thiện & điểm cần xử lý

1. **Chưa xác định và xử lý lỗi `rolling = true` trong `dev/batch221-browser.py`:**
   - Khi mở `http://127.0.0.1:8220/` và chạy `fill('#nameIn')`, `click('#rAuto')`, `click('#rGo')`, trạng thái `S.rolling` vẫn là `true`.
   - Cần kiểm tra thực tế trên trình duyệt thử nghiệm xem tại sao `startLife()` chưa chạy (ví dụ: hồ sơ/origin còn dữ liệu lưu cũ khiến `requestStart()` mở hộp xác nhận `#cf` thay thế bản lưu mà kịch bản không bấm `#cfy`, hoặc trạng thái nút `#rGo` / nhập liệu `#nameIn` tại thời điểm click).
2. **Không đồng nhất số mẻ giữa `requestAlchemy()` và `alchemy()` ([js/game.js](js/game.js), dòng 629–643):**
   - `requestAlchemy(kind)` tính `count = Math.min(requested, Math.floor(S.herb / cost))` và hiển thị trong `#cf`: *"Số mẻ: `count` ... Chỉ đủ nguyên liệu cho `count` mẻ"*.
   - Tuy nhiên khi bấm **Khai lò**, callback lại gọi `alchemy(kind, requested)` (`5` hoặc `10`) thay vì `count`. Hệ quả: nếu người chơi chọn `5` hoặc `10` khi chỉ đủ nguyên liệu cho 1–4 mẻ (hoặc 6–9 mẻ), hộp `#batchDialog` vẫn hiển thị tổng mục tiêu `0/5` hoặc `0/10` rồi dừng sớm với lý do *"Không đủ linh thảo cho mẻ tiếp theo."*, mâu thuẫn với số mẻ đã xác nhận trước đó.
3. **Thông tin từng dòng trong `#batchLog` chưa đầy đủ ([js/activity-cards.js](js/activity-cards.js), dòng 94–115):**
   - **Luyện đan:** Dòng log chỉ ghi `'Thành công · N viên'` / `'Nổ lò'` / `'Đan không thành'`, chưa nêu phẩm chất đan (Hạ/Trung/Thượng/Cực phẩm) như nhật ký chính.
   - **Ngoại du:** Khi gặp cơ duyên, dòng log chỉ ghi `'Gặp cơ duyên.'` và không cập nhật kết quả lựa chọn sau khi người chơi đóng `#ev` (chỉ `#batchTotals` tự cập nhật số liệu ròng). Ngoài ra, nếu `passive()` kích hoạt trong `advance(3)` ở cùng lượt thám hiểm, ghi chép của `passive()` cũng bị gộp vào `notes` của lượt đó.
4. **Hành vi `reducedEffects()` cho lô ×5/×10 ([js/activity-cards.js](js/activity-cards.js), dòng 71–84):**
   - Khi bật **Giảm hiệu ứng**, `scheduleBatch()` vẫn chạy từng bước qua `setTimeout(..., 35)` và hiển thị hộp `#batchDialog`, thay vì giải quyết tức thời không chờ nhịp như mô tả cũ. Cần chốt rõ đây là hành vi mong muốn hay cần nút/chế độ hoàn tất ngay.
5. **Thao tác hai bước khi bấm `#batchEnd` lúc đang chạy hoặc tạm dừng ([js/activity-cards.js](js/activity-cards.js), dòng 61–65):**
   - Nếu người chơi bấm **Kết thúc** (hoặc nhấn `Escape`) khi `phase === 'running'` hoặc `'paused'`, lô chuyển sang `phase = 'finished'` và nút đổi thành **Xác nhận**, yêu cầu thêm một lần bấm hoặc nhấn `Escape` nữa mới đóng hộp thoại. Cần kiểm tra xem UX này có trực quan với người chơi hay không.

---

## 4. Các vấn đề đã biết (Known issues)

- **`dev/travel-v221.test.js` đã lỗi thời so với bộ điều phối lô mới:** Tệp test này vẫn giả định `thamhiem(5)` / `thamhiem(10)` chạy đồng bộ trong vòng `while` và chỉ mock một phần môi trường (`S`, `explore`, `fxCard`), chưa mock DOM (`$`, `#batchDialog`, `#evBatch`), `stopAuto`, `startAuto`, `setTimeout`. Do đó nó không phản ánh (và sẽ lỗi với) `beginBatch()` hiện tại.
- **`dev/browser-qa.py` có assertion cũ của V2.2.0:** Các dòng 72–75 trong [dev/browser-qa.py](dev/browser-qa.py) vẫn kiểm tra chuỗi `'Thu 2'` và lượng thảo/thời gian thu nhanh cũ, không khớp với quy tắc V2.2.1 (`PLANT_YIELD = 1`, `plantT()`).
- **Thay đổi định dạng dòng CRLF → LF trong vùng staging:** Nhiều tệp (`css/field-guide.css`, `index.html`, `js/alchemy.js`, `js/dialogs.js`, `js/game.js`, `js/garden-ui.js`, `js/tribulation.js`, v.v.) bị đổi toàn bộ CRLF sang LF, khiến `git diff --cached --stat` báo 2.497+/2.224- dòng trong khi `git diff --cached -w --stat` thực tế chỉ là 429+/156- dòng.
- **Chưa có lượt chạy xác minh đầy đủ nào cho bộ điều phối lô mới:** Tất cả kết quả kiểm thử đạt ghi trong [V2.2.1-PLAYTEST.md](V2.2.1-PLAYTEST.md) (15 ca logic và ảnh chụp `art-review/v221/*`) đều được thực hiện **trước** khi thay đổi luồng `beginBatch`/`stepBatch`.

---

## 5. Thay đổi UI/UX còn chờ

1. **Tạo kiểu dáng cho `#evBatch` ([index.html](index.html) dòng 43, [css/field-guide.css](css/field-guide.css)):**
   - `#evBatch` hiện là thẻ `<small id="evBatch" hidden></small>` chưa có bất kỳ quy tắc CSS nào (màu nền, viền, khoảng cách, màu chữ theo Thanh Mặc/Huyền Mặc).
2. **Tối ưu vùng chạm và căn chỉnh `#expeditionCount` ([css/field-guide.css](css/field-guide.css), dòng 680 & 700–703):**
   - `.batch-label select` (Luyện đan) có `min-height: 34px` trên desktop và `min-height: 44px` ở `@media(max-width:859px)`, còn `.expedition-actions select` chưa có `min-height` và padding tương ứng.
3. **Tự động cuộn danh sách `#batchLog` ([js/activity-cards.js](js/activity-cards.js) dòng 114, [css/field-guide.css](css/field-guide.css) dòng 717):**
   - Khi chạy 10 lượt, chiều cao `#batchLog` vượt quá `max-height: 31dvh` nhưng chưa tự cuộn xuống mục `<li>` mới nhất (`scrollTop = scrollHeight`).
4. **Kiểm tra thị giác hộp thoại lô ở hai giao diện:**
   - Chưa kiểm tra trực quan `#batchDialog` (nền ảnh header `tham-hiem-bi-canh.jpg` và `alchemy-embers.webp`, độ tương phản chữ, thanh `<progress>`, nút `Kết thúc`/`Tiếp tục`) và `#evBatch` ở cả Thanh Mặc và Huyền Mặc trên desktop (1024+) lẫn mobile (375×812).

---

## 6. Kiểm thử cần thực hiện

1. **Kiểm tra cú pháp & unit test Node:**
   - Chạy `node --check js/*.js` (đã xác nhận pass tại thời điểm bàn giao).
   - Cập nhật và chạy `node --test dev/*.test.js` (đặc biệt là [dev/travel-v221.test.js](dev/travel-v221.test.js) cho `beginBatch`/`stepBatch`/`syncBatch`, cùng các test `save.test.js`, `schema.test.js`, `chain.test.js`, `selection.test.js`, `garden*.test.js`).
2. **Kiểm thử trình duyệt cho lô ×1/×5/×10 ([dev/batch221-browser.py](dev/batch221-browser.py)):**
   - Khắc phục lỗi khởi tạo `rolling = true` và chạy đủ kịch bản cho cả `light` (1024×812) và `dark` (375×812):
     - `explore` ×1, ×5, ×10 và `alchemy` ×1, ×5, ×10 (đối chiếu thời gian, linh thảo, `S.alch`).
     - Tạm dừng khi gặp cơ duyên (`phase === 'encounter'`), chống mở lô chồng (`beginBatch`), hiện `#evBatch`, ẩn `#batchDialog`, bấm `#batchNext` chạy hết phần còn lại.
     - Tạm dừng khi gặp nguy hiểm (`danger`), kết thúc sớm bằng `#batchEnd` / phím `Escape`.
     - Dừng do thiếu nguyên liệu, nổ lò (`boom`), cạn thọ nguyên (`S.m + duration >= S.life * 12`) và tử vong (`S.dead`).
     - Khóa tự tu luyện (`!auto` khi đang chạy lô và sau khi đóng lô nếu `S.paused` hoặc người chơi chọn dừng).
     - Tải lại trang giữa lô: xác minh các lượt đã thực hiện được lưu và lô không kẹt khi mở lại.
3. **Cập nhật & chạy hồi quy chung ([dev/browser-qa.py](dev/browser-qa.py)):**
   - Sửa kiểm tra thu nhanh ở dòng 72–75 theo V2.2.1 rồi chạy kiểm tra không có lỗi console/page errors.
4. **Nghiệm thu cuối (chỉ khi chuẩn bị phát hành):**
   - Chụp ảnh kiểm tra thị giác cho `#batchDialog` và `#evBatch`.
   - Chạy bộ kiểm thử QA01–QA09 theo quy trình phát hành của dự án.

---

## 7. Các bước tiếp theo cụ thể

1. **Chẩn đoán trạng thái `rolling = true`:** Bật HTTP server local (`127.0.0.1:8220`), chạy lại [dev/batch221-browser.py](dev/batch221-browser.py) và in trạng thái `localStorage`, `#cf.hidden`, `#rGo.disabled`, `S.rolled` ngay sau bước tạo nhân vật để tìm nguyên nhân gốc và sửa dứt điểm.
2. **Hoàn thiện các điểm logic và UI/UX còn thiếu:**
   - Đồng bộ `count` và `requested` trong `requestAlchemy()` / `alchemy()` ([js/game.js](js/game.js), [js/alchemy.js](js/alchemy.js)).
   - Bổ sung tự cuộn `#batchLog`, hiển thị phẩm chất đan trong log lô luyện đan, thêm CSS cho `#evBatch` và `min-height` đồng bộ cho `.expedition-actions select` trong [css/field-guide.css](css/field-guide.css).
3. **Đồng bộ và chạy lại bộ kiểm thử:** Cập nhật [dev/travel-v221.test.js](dev/travel-v221.test.js) và [dev/browser-qa.py](dev/browser-qa.py), chạy toàn bộ unit test Node và [dev/batch221-browser.py](dev/batch221-browser.py) trên cả Thanh Mặc & Huyền Mặc.
4. **Cập nhật hồ sơ nghiệm thu:** Ghi nhận kết quả kiểm thử thực tế thay cho mục bàn giao tạm ở cuối [V2.2.1-PLAYTEST.md](V2.2.1-PLAYTEST.md), kiểm tra thị giác `#batchDialog`/`#evBatch`, rồi tiến hành QA01–QA09 trước khi release V2.2.1.
