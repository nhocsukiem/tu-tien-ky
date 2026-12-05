# Báo cáo tái lập Phase 0 — Tu Tiên Ký v2.1.0

Ngày 30/11/2026, giờ Bangkok. Mã nguồn được kiểm tra tại `main`, HEAD `5b966d2`.

Kết quả 228 PASS và 2 FAIL dưới đây là baseline lịch sử. Chính sách đang áp dụng nằm trong `ROADMAP.md`. Lượt ổn định P0 mới nhất được ghi ở cuối báo cáo.

Đã thiết lập và chạy đủ chín nhóm QA. Lần chạy cuối ghi **228 PASS, 2 FAIL, 0 BLOCKED, 0 NOT RUN** trong 81,31 giây, mã thoát 1. Hai ca FAIL được giữ trong suite để tái hiện. Các con số đếm ca hoặc assertion do runner của từng suite báo cáo. Số lượt mô phỏng, lượt chọn sự kiện và tình huống trong một assertion được ghi riêng.

## 1. Kiến trúc hiện tại

| Thành phần | Triển khai quan sát được |
| --- | --- |
| Khởi động và phân phối | `index.html` nạp 14 classic script theo thứ tự. `character.js` và các mô-đun dữ liệu, tác vụ, hiệu ứng được nạp trước hai mô-đun sự kiện. `game.js` tạo trạng thái và hiển thị menu, rồi `dialogs.js` gắn điều khiển overlay. Ba tệp CSS, manifest và ảnh đều được phục vụ tĩnh. Luồng game chạy hoàn toàn trên trình duyệt. Google Fonts là stylesheet bên ngoài có sẵn trong mã. |
| Trạng thái | `S` chứa tháng tuổi, cảnh giới, tu vi, linh căn, thể chất, thọ nguyên, tài nguyên, thương thế, số lần đột phá thất bại, đạo duyên, thế hệ và nhật ký. `S.ee` chứa pending, hoạt động nguồn, đồng hồ lượt, lịch sử, lựa chọn, cooldown, cửa sổ gần đây, chuỗi chờ, vật phẩm, cờ và trạng thái tạm thời. |
| Gameplay | `game.js` điều phối tu luyện thủ công và tự động, thám hiểm, ngộ đạo, pháp trận, đột phá và luân hồi. `activity-cards.js` lo bế quan và kết quả thám hiểm. `alchemy.js` quản lý tháng thúc thảo theo cảnh giới, điểm phẩm chất và các công thức đan. `character.js` cung cấp 10 cảnh giới, linh căn, thể chất, điều kiện đột phá và hồi phục. |
| Event Engine | `events-v2.js` đăng ký 72 sự kiện với ID chuỗi ổn định. Từng hoạt động lấy sự kiện hợp lệ từ nguồn riêng và general. Bước chuỗi chờ phù hợp được xét trước, rồi tới ưu tiên, ID chưa gặp gần đây hoặc gặp xa nhất, trọng số theo nguồn và hệ số giảm lặp nhóm. Cooldown có mốc theo lượt và theo tháng. Cả hai kết quả của lựa chọn có xác suất được xét trước về khả năng trả chi phí. `?events=legacy` chọn cơ chế cũ, gồm 17 sự kiện lựa chọn, 9 kết quả thám hiểm và 7 cơ duyên thụ động. |
| Chuỗi, vật phẩm và hiệu ứng | Danh mục có Linh Tuyền, Hạt giống bí ẩn và Cứu tán tu. Vật phẩm sự kiện gồm Hạt giống bí ẩn, Hoa tím, Mảnh tàn quyển. Cờ chỉ điểm được lưu và một số cờ khác suy từ lịch sử hoặc số lần chọn. Công pháp thông suốt và Tâm thần bất định có hiệu lực 6 tháng, điều chỉnh ±10% tu vi đúng hoạt động. Áp dụng lại làm mới thời hạn. |
| Vòng đời | Yêu cầu đan đột phá, pháp trận từ Trúc Cơ và ngộ đạo từ Nguyên Anh. Thất bại tiêu hao đan, cộng tuổi và gây thương thế. Lần thứ ba hoặc một số tình huống Tâm Ma có thể kết thúc kiếp. Luân hồi giữ tên, đạo duyên và các thống kê tích lũy. |
| Lưu và nâng cấp dữ liệu | Slot `tutien_save_v2` ghi tiến trình khi hoạt động, khi có `pagehide` hoặc khi tab chuyển trạng thái ẩn. `load()` kiểm tra dữ liệu, điền mặc định cho bản v2 cũ và giới hạn tu vi. Engine dọn pending/queue, vật phẩm và hiệu ứng lỗi, phục hồi một số bước chuỗi và vật phẩm từ lịch sử lựa chọn. Việc xem trước nhân vật mới bảo vệ slot hiện có đến khi xác nhận thay thế. |
| Giao diện và ảnh | DOM và CSS responsive, không có framework. `fx.js`, `tribulation.js`, `ui-effects.js`, `dialogs.js`, `confirm.js`, `bag.js` điều khiển thẻ kết quả, hiệu ứng, canvas lôi kiếp, focus, xác nhận và túi. `assets.js` ánh xạ 15 ảnh tĩnh. Ảnh sự kiện, kết quả và biểu tượng túi có xử lý tải ảnh lỗi riêng trong mã. |

Các chức năng như tu luyện, đột phá, xác suất đan và vòng đời được đọc từ mã hiện tại. Kiểm tra Git xác nhận không có thay đổi ở nguồn gameplay, HTML, CSS, ảnh, manifest hoặc workflow trong công việc này.

## 2. Tình trạng P0–P8

| Phase | Trạng thái xác minh |
| --- | --- |
| P0 | **FAIL** ở lần chạy đầy đủ. Hạ tầng QA đã được xây dựng, 2 lỗi được tái hiện và lưu bằng chứng. |
| P1 | Engine và nội dung đánh dấu Phase 1 có trong mã và được bật mặc định. Các ca engine, tương thích legacy và chuỗi đã chạy **PASS** ở QA 03 và QA 06. Repo thiếu tiêu chí phát hành P1 đầy đủ để chứng nhận toàn phase. |
| P2 | **BLOCKED** về đối chiếu phase. Thiếu phạm vi hoặc bản đồ phase trong tài liệu nằm cạnh mã game. |
| P3 | **BLOCKED** về đối chiếu phase. Thiếu phạm vi hoặc bản đồ phase. |
| P4 | **BLOCKED** về đối chiếu phase. Thiếu phạm vi hoặc bản đồ phase. |
| P5 | **BLOCKED** về đối chiếu phase. Thiếu phạm vi hoặc bản đồ phase. |
| P6 | **BLOCKED** về đối chiếu phase. Thiếu phạm vi hoặc bản đồ phase. |
| P7 | **BLOCKED** về đối chiếu phase. Thiếu phạm vi hoặc bản đồ phase. |
| P8 | **BLOCKED** về đối chiếu phase. Thiếu phạm vi hoặc bản đồ phase. |

Các hàng P2–P8 là giới hạn của tài liệu, ngoài tổng ca QA 01–09. Những tính năng quan sát được vẫn được phân tích theo mô-đun và kiểm tra trong các nhóm tương ứng.

## 3. Công cụ, skill và nguồn kiểm tra

- Đã rà danh mục tool/MCP hiện có và cache plugin cục bộ. Các nhóm phát hiện gồm Superpowers, Game Studio, Computer Use, Claude Mem, Codex App, GitHub, các connector tài liệu/Sheets, Pages/Sites, Node REPL, tìm kiếm và tạo ảnh. Công việc chọn công cụ local phù hợp với repo và các hạn chế ghi.
- Đã đọc và áp dụng Superpowers Using Superpowers, Brainstorming, Writing Plans, Systematic Debugging, Test-Driven Development và Verification Before Completion theo phạm vi được yêu cầu. Game Studio Game Playtest định hướng kiểm tra trình duyệt và ảnh. Yêu cầu triển khai trực tiếp xác định phạm vi thực thi và điểm dừng.
- Đã dùng shell PowerShell với RTK, `rg`, Git chỉ đọc, Node.js v26.13.1, `node:vm`, assert, Python 3.14 có sẵn, Playwright/Chromium 159.0.8154.6, CDP để lấy heap, công cụ xem ảnh, chỉnh tệp cục bộ và cập nhật trạng thái Codex App. Đã tái dùng Chromium trong cache hiện có. Không cài dependency, browser hoặc plugin và không dùng API trả phí.

## 4. Hạ tầng và lệnh đã chạy

```powershell
rtk proxy node dev/run-all.js --no-browser
rtk proxy node dev/test-legacy-snapshot.js
rtk proxy node dev/test-harness.js
rtk proxy node dev/test-fixtures.js
rtk proxy node dev/test-integration.js
rtk proxy node dev/test-mutations.js
rtk proxy node dev/phase0-simulation.js
rtk proxy node dev/phase0.js --group=08 --no-browser
rtk proxy node dev/phase0.js --group=09 --no-browser
rtk proxy node dev/phase0.js --group=08,09 --screenshots
rtk proxy node dev/phase0.js --screenshots
```

Lệnh thống nhất là `rtk proxy node dev/phase0.js`. Chạy riêng một nhóm bằng `rtk proxy node dev/phase0.js --group=07` hoặc nhiều nhóm bằng `--group=03,07`. Có thể dùng `node dev/phase0.js` trên máy không có RTK. Python được tìm cục bộ qua các entry point sẵn có, gồm cài đặt theo người dùng trên Windows. Báo cáo máy đọc và log lỗi được giữ trong `results/phase0-rebuild/`.

Đã tái dùng harness nghiêm ngặt, kiểm tra static, toàn bộ 16 fixture đóng băng, ca legacy, cơ chế đột phá/luyện tâm, tích hợp và kiểm tra mutation. Stub DOM cập nhật đúng các thuộc tính/lời gọi game hiện dùng và vẫn báo lỗi khi gặp tên chưa hỗ trợ. Playwright đảm nhiệm layout, focus, ảnh và MutationObserver thực. Ca tải fixture chuyển sang luồng menu → Tiếp tục, kiểm tra checksum và vòng lưu–tải–lưu. Rule hiện tại bỏ index legacy ngoài phạm vi hoặc dạng chuỗi và giữ index kiểu số hợp lệ.

Các script unit/event/UI cũ và golden được giữ làm tài liệu lịch sử. Lần chạy runner cũ dừng ở `onkeydown` của stub. Sau khi stub khởi tạo được, phép so golden cũ báo 47 khác biệt ngoài ngưỡng ở hai phép so, có cả mã đột phá/lôi kiếp và giả định engine mặc định. QA hiện tại dùng baseline ID v2.1.0, các assertion trực tiếp và mô phỏng seeded, giữ nguyên golden lịch sử. Ca tích hợp pending cũ dùng ID chỉ đăng ký sau lần tải và cooldown chưa hết. Ca đã sửa dùng ID sản xuất đăng ký lúc khởi động và ghi cooldown cho một sự kiện khác. Một lần xác minh trung gian ghi `ETIMEDOUT` ở tiến trình legacy. Runner hiện ghi timeout là BLOCKED để phân biệt với assertion thất bại.

## QA 01 — Nền tảng và kiến trúc

**42 PASS.** VM biên dịch và chạy 14 script trong thứ tự HTML, kiểm tra symbol và DOM. Canary chứng minh thiếu `#evim`, đảo thứ tự script hoặc callback timer ném lỗi được test phát hiện. Chromium bổ sung khởi động thật, thao tác và console. Quét static giữ quy tắc ranh giới cơ chế đột phá và engine.

## QA 02 — Gameplay chính

**6 PASS.** Các ca kiểm tra Tu luyện, Bế quan, Thám hiểm, Thúc linh thảo và Luyện đan ở cả nhánh thành công và thất bại. Đã xác minh tháng tiêu tốn, phần thưởng, chỉ số phẩm chất, thiếu nguyên liệu, dừng ở tu vi viên mãn và bấm lặp lúc hiệu ứng đang mở.

## QA 03 — Event Engine

**28 PASS.** Kiểm tra schema và ID, nguồn riêng/general, ưu tiên, cooldown, pending, chi phí không đủ, thưởng một lần và pool rỗng. 10.000 lượt rút seeded từ pool kiểm soát cho 2.111 / 6.418 / 1.471 lượt, phù hợp trọng số 1 / 3 / 0,7. Pool v2 thực tế có 5 general, 12 alchemy, 19 explore, 13 cultivation, 13 plant, 10 quan. Suite legacy chạy 25.104 lựa chọn được thực thi qua 864 trạng thái và 39 lựa chọn, cùng 4.000 lượt thám hiểm và 7.000 cơ duyên thụ động. Tỷ lệ mở lựa chọn legacy ở bài thám hiểm là 48,7%.

## QA 04 — Tu luyện và vòng đời

**29 PASS.** Tu vi và cảnh giới, Thiên linh căn khi vượt Trúc Cơ, điều kiện pháp trận/ngộ đạo, tiêu hao đan, tăng tuổi khi thất bại, số lần thất bại, thương thế, chết vì thọ nguyên, nhận đạo duyên và chuyển kiếp. Ca Phi Thăng dùng chuẩn bị ở cảnh giới 8. Lôi kiếp, nút xác nhận bế quan và lưu kết quả đột phá được chạy thêm trong Chromium.

## QA 05 — Túi đồ, tài nguyên và hiệu ứng

**2 PASS.** Kiểm tra tiêu hao lặp, giới hạn dưới, chất lượng linh thảo và việc giữ vật phẩm/cờ qua save. Hai hiệu ứng hoạt động trên đúng loại hành động, áp dụng một phần thời lượng khi cần, làm mới cùng ID và hết hạn đúng mốc. Kiểm tra hiển thị và thao tác túi được chạy thêm ở QA 08.

## QA 06 — Chuỗi sự kiện

**5 PASS.** Đi qua chuỗi Hạt giống bí ẩn với nhánh luyện đan và nhánh bán hoa. Kiểm tra bước chờ, hoạt động phù hợp, lưu/tải giữa bước, tiêu thụ vật phẩm, kết thúc và chống thưởng lặp. Chuỗi Linh Tuyền mở đúng nhánh khai thông hoặc dưỡng thảo, kể cả nhánh kết quả thất bại. Bản lưu cũ từng cứu tán tu khôi phục bước chờ và đi tới truyền thừa mà không phát lại phần thưởng cũ. Suite tích hợp kiểm tra reset chuỗi ở kiếp mới và cooldown.

## QA 07 — Lưu, tải và LocalStorage

**48 PASS, 1 FAIL.** Fixture mới/cũ, dữ liệu rỗng hoặc lỗi, slot chết/đang chọn, trạng thái hợp lệ, tương thích trường tùy chọn, Tiếp tục, hủy/thay thế save, về menu, dữ liệu lạ đi qua vòng lưu, pending, tài nguyên, hiệu ứng và chuyển kiếp. Chromium dùng hồ sơ cô lập và đã đóng toàn bộ phiên rồi chạy lại trình duyệt với cùng hồ sơ tổng hợp để thử tồn tại của save. Ca FAIL là QA-07-01 ở dưới.

## QA 08 — UI/UX và hình ảnh

**6 PASS, 1 FAIL.** Chromium chạy UI thật ở 1440×900 và 360×740, thực hiện đủ năm hoạt động, mở túi, Tab/Escape, focus trở về nút nguồn, event overlay và thẻ kết quả, kiểm tra tràn ngang, ảnh decode, fallback ảnh mất, cảnh báo bế quan và lôi kiếp. Hai ảnh màn chơi được xem lại. Ca hỏng đường dẫn ảnh phát sinh lỗi tải có chủ đích, giao diện ẩn ảnh và vẫn cho chọn. Ca FAIL là QA-08-01 ở dưới.

## QA 09 — Hồi quy, mô phỏng và hiệu năng

**62 PASS.** Gồm 46 ca tích hợp, 8 mutation, 7 ca mô phỏng và một phép đo trình duyệt. Mutation chạy trên bản sao nhỏ trong `dev/` có ca đối chứng trước. Cả 8 thay đổi đều làm assertion tương ứng thất bại. Các nhánh hồi quy về ô Tiếp tục, giữ tiến trình, chỉ áp dụng thưởng một lần, số lần thất bại và luân hồi có ca kiểm tra. Đối chiếu lịch sử Git còn xác nhận các sửa đổi về giới hạn đạo duyên trong công thức, số lượng đá và bậc thương thế trong sự kiện, thông điệp pháp trận, khóa túi khi chết và hiển thị nhật ký. Mã hiện tại đã bỏ ảnh hồ sơ chọn nhân vật cũ.

### Mô phỏng gameplay

| Loại | Kết quả |
| --- | --- |
| Từ màn tạo nhân vật với luồng chơi thật | Seed 101, 211, 307, 401, 20261130, 8675309. Hai kiếp hoàn chỉnh mỗi seed cho tổng 12 lần kết thúc và chuyển kiếp. Có 70 lần lưu/tải, 366 lựa chọn sự kiện và 0 lần cùng ID liên tiếp trong một kiếp. Đạt cảnh giới 0–8 với Ngụy, Chân và Biến dị linh căn. Save lớn nhất 18.817 byte. |
| Trạng thái chuẩn bị | Kiểm chứng riêng cảnh giới giữa/cuối, Thiên linh căn, Phi Thăng, nhánh đột phá thành công/thất bại, túi và hiệu ứng đang hoạt động, chuỗi chờ, tuổi gần hết thọ nguyên và dữ liệu không hợp lệ. |

Chính sách mô phỏng ưu tiên bế quan, chọn phương án khả dụng đầu tiên, tự kiếm linh thảo/linh thạch để đột phá. Seed sau mỗi reload được dẫn xuất từ seed gốc và số lần tải. Nhật ký giới hạn 120 mục, cửa sổ event gần đây 4 ID, mỗi chuỗi được kiểm tra dưới giới hạn 20 bước và queue không trùng. Phân bố sự kiện của các kiếp phản ánh chính sách này.

### Hiệu năng và dung lượng

- 15/15 ảnh ánh xạ decode trong **59 ms** ở lần chạy Chromium cục bộ. Ba PNG 96×96 dùng cho vật phẩm. Mười hai JPEG dùng cho sự kiện/kết quả, chủ yếu 720×480 hoặc 960×717. Tổng kho ảnh **1.165.854 byte**.
- CDP đo heap JS sau GC từ **1.778.928** lên **2.069.400 byte** sau 250 vòng bế quan/thẻ kết quả và 250 vòng mở/đóng túi trong một trạng thái chuẩn bị. Chênh lệch **290.472 byte** thấp hơn ngưỡng cảnh báo 4 MiB của phép thử. Phép đo này giới hạn ở heap JS của renderer và một mẫu tải.
- Ba PNG bằng chứng chiếm **572.459 byte**. Các báo cáo máy đọc và log nằm trong **38.916 byte**, gồm cả những lần chạy theo nhóm. Bộ 18 tệp dữ liệu fixture và danh mục chiếm **18.349 byte**. Thư mục tạm nằm trong workspace và đã được dọn khi kết thúc.

## 5. Lỗi sản xuất đã tái hiện

### QA-07-01 — Slot thiếu tên vẫn hiện Tiếp tục

**Mức độ trung bình.** Dữ liệu tổng hợp bắt đầu từ một save đang chơi hợp lệ, sau đó bỏ trường `name` trong storage cô lập và mở lại trang. Chạy `rtk proxy node dev/phase0.js --group=07` để tái hiện.

- **Kỳ vọng** — Slot thiếu tên không hiện Tiếp tục, phù hợp điều kiện bắt buộc điền tên ở luồng tạo nhân vật.
- **Thực tế** — `sane()` cho phép thiếu `name`, và `showMenu()` xét `rolling` cùng `dead` để bật Tiếp tục. Slot mở được một nhân vật không có tên. Xem `js/game.js:8` và `js/game.js:379`.

### QA-08-01 — Thẻ thu hoạch bị cắt ở cửa sổ thấp

**Mức độ thấp.** Trong Chromium ở 720×420, tạo nhân vật, chọn Thúc linh thảo, để ngẫu nhiên ở 0,48 và đợi thẻ thu hoạch. Chạy `rtk proxy node dev/phase0.js --group=08` để tái hiện.

- **Kỳ vọng** — Hiển thị trọn ảnh đối với kết quả được đánh dấu `card:true`.
- **Thực tế** — Ảnh 720×480 nằm trong khung khoảng 410×184,8 với `object-fit: cover`, cắt khoảng 32% chiều cao. `fxResult()` đặt class ảnh rỗng, nên rule `#fxim.card` không áp dụng. Bằng chứng trong `results/phase0-visual/result-crop.png`. Xem `js/alchemy.js:44`, `js/fx.js:24` và `css/effects.css:8`.

## 6. Tính năng chưa triển khai và giới hạn xác minh

- **NOT IMPLEMENTED** — Nhập tự động từ key `tutien_save_v1`. Fixture chứng minh key v1 được bỏ qua và vẫn tồn tại trong storage cô lập. Các save định dạng v2 cũ đã có đường điền trường và nâng cấp dữ liệu.
- **NOT IMPLEMENTED** — Cộng dồn nhiều lớp cho cùng một timed status, nhiều slot lưu và nút hủy chung cho mọi chuỗi. Hai hiệu ứng hiện hành làm mới thời hạn theo cùng ID. Việc dừng chuỗi hiện đi qua lựa chọn rẽ nhánh hoặc kết thúc kiếp.
- Kiểm tra browser dùng Chromium headless Windows, URL tệp cục bộ, viewport giả lập và stylesheet Google Fonts mô phỏng. Thiết bị di động thực, Firefox/Safari, mạng tải ảnh thực, heap toàn bộ trình duyệt/GPU và thời gian soak dài vẫn ngoài các ca đã chạy. Ngưỡng bộ nhớ là ngưỡng hồi quy nhẹ. Phẩm chất, ảnh thiếu và ổn định layout được kiểm ở những trạng thái nêu trong từng nhóm.
- Các fixture, cấu hình và mã QA dùng dữ liệu tổng hợp trong Map, context hoặc hồ sơ trình duyệt mới. Các lượt chạy thử Playwright trực tiếp có thể dùng thư mục tạm tự dọn mặc định của launcher. Lệnh thống nhất hướng thư mục tạm của tiến trình con về ổ dự án và dùng nguyên cache đã cài.

## 7. Tệp thay đổi và Git

| Loại | Tệp |
| --- | --- |
| Mới | `dev/phase0.js`, `dev/phase0-game.js`, `dev/phase0-browser.py`, `dev/phase0-simulation.js`, `dev/fixtures/phase0-event-ids.json`, báo cáo này, dữ liệu chạy mới dưới `dev/results/phase0-rebuild/` và ba ảnh trong `dev/results/phase0-visual/`. |
| Cập nhật | `dev/README.md`, `dev/harness.js`, `dev/test-harness.js`, `dev/test-fixtures.js`, `dev/test-legacy-events.js`, `dev/test-integration.js`, `dev/test-mutations.js`. |

Baseline mới nằm trong `dev/`, vốn được Git ignore. Git local vẫn ở `main...origin/main` theo thông tin ref hiện có, HEAD `5b966d2`. Bốn mục untracked có từ lúc bắt đầu vẫn là `.agents/`, `.claude/`, `.github/copilot-instructions.md` và `TEST_REPORT_VI.md`. Git diff của nguồn game đã trả về rỗng. Không đụng dữ liệu người chơi, không git add/commit/push/pull/fetch/reset/stash, không upload GitHub, tạo PR, tạo release hoặc triển khai.

## 8. Thứ tự xử lý đề xuất sau phê duyệt

1. Chốt chính sách tương thích cho bản lưu thiếu tên và sửa luồng Tiếp tục theo QA-07-01.
2. Chốt cách hiển thị ảnh full-card trên màn hình thấp, rồi chạy lại QA-08-01.
3. Chạy lại toàn bộ baseline sau mỗi sửa. Khi có bảng phạm vi P2–P8, đối chiếu trạng thái triển khai dựa trên bảng đó và bổ sung các ca duyệt nhánh chuỗi còn thiếu.

Đã dừng ở baseline và báo cáo. Các thay đổi gameplay và phase tiếp theo chờ phê duyệt.

## Kiểm tra bổ sung — Các nút ở màn hình đầu

Chromium kiểm tra bảy tổ hợp khung nhìn và dữ liệu lưu, từ 320×480 tới 1440×900. Bản lưu thử được tạo trong context cô lập. Các phát hiện dưới đây đến từ lượt kiểm tra riêng, ngoài tổng của lần chạy Phase 0 ở trên.

- **FAIL · Trung bình · Ghi đè bằng bàn phím.** Với một bản lưu có sẵn, chọn linh căn, nhập tên mới rồi nhấn Enter trên **Bắt đầu tu tiên**. Hộp thoại tự đặt focus vào **Thay thế**. Nhấn Enter lần nữa ghi đè bản lưu. Trong kiểm tra, tên **Han Lap** trong fixture đổi thành **QA Menu**. Với thao tác có khả năng mất tiến trình, focus mặc định nên nằm trên **Hủy**. Sau khi hủy, focus hiện quay về ô tên, thay vì nút **Bắt đầu tu tiên** đã mở hộp thoại. Xem `js/dialogs.js:8` và `js/game.js:392`. Ảnh tái hiện ở `results/phase0-visual/menu-replace-focus.png`.
- **FAIL · Thấp · Mất focus sau khi chọn linh căn.** Từ ô tên, Tab đến **Chọn linh căn và thể chất** rồi nhấn Space. Nút chuyển sang **Đã chọn** và bị vô hiệu hóa. Focus không chuyển sang ô tên hay nút khả dụng khác trong menu. Tái hiện trên cả viewport desktop lẫn mobile.
- **PASS · Thao tác chạm và trạng thái nút.** **Bắt đầu tu tiên** bật sau khi đã chọn linh căn và nhập tên khác khoảng trắng. **Tiếp tục** chỉ xuất hiện trong các ca kiểm tra bổ sung có fixture hợp lệ. Ở 320×480, ô **Tiếp tục** nằm dưới mép màn hình lúc mới mở. Vuốt lên trong menu đưa ô vào vùng nhìn thấy và chạm mở đúng tiến trình. Đây là kết quả của hai trạng thái hợp lệ/trống trong lượt bổ sung. Lỗi bản lưu thiếu tên ở QA-07-01 vẫn được theo dõi riêng.

Mã sản xuất và bản lưu người chơi được giữ nguyên trong lượt kiểm tra này.

## Ổn định P0 — Kết quả xác minh mới

Ngày 30/11/2026. Đã chạy `rtk proxy node dev/phase0.js --case=QA-07-01,QA-08-01` với kết quả **6 PASS, 0 FAIL, 0 BLOCKED, 0 NOT RUN** trong **13,49 giây**.

- **QA-07-01 · 5 PASS.** Cả khi hiện menu và khi người chơi nhấn Tiếp tục, game kiểm tra bản lưu có tên khác rỗng và không chỉ chứa khoảng trắng. Các ca chịu ảnh hưởng trực tiếp xác minh ô trống, hủy/thay thế bản lưu, Tiếp tục với fixture hợp lệ, tải lại trang và mở lại hồ sơ trình duyệt cô lập.
- **QA-08-01 · 1 PASS.** Thẻ thu hoạch giữ trọn ảnh tại 720×420. Ca Chromium kiểm tra `object-fit: contain` cho thẻ đánh dấu và `cover` cho ảnh bế quan ngay sau đó.

Hai lỗi focus ở màn hình đầu thuộc lượt kiểm tra bổ sung, ngoài hai ca ổn định được duyệt. Báo cáo máy đọc mới nằm ở `results/phase0-rebuild/QA-07-01_QA-08-01.json`. Các ảnh QA cũ đã được hiển thị rồi dọn theo yêu cầu, giải phóng 831.219 byte. Các đường dẫn ảnh ở phần lịch sử chỉ ghi nhận bằng chứng của lượt cũ.
