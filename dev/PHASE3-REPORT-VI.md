# Báo cáo Phase 3 — Tu Tiên Ký v2.1.0

Ngày 30/11/2026. Phase 3 đã triển khai và xác minh theo phạm vi trực tiếp. **15 ca PASS trong các lượt xác minh cuối của từng phạm vi.** P0–P2 được dùng làm nền tảng đã duyệt. Kết quả 228 PASS và 2 FAIL của lần dựng baseline P0 là dữ liệu lịch sử. Hai ca ổn định P0 đã PASS riêng trước Phase 3.

## Túi đồ và vật phẩm

- Dùng chung danh mục hiển thị và tham chiếu ảnh cho linh thạch, linh thảo, đan và vật phẩm cơ duyên. ID hiện có và cấu trúc lưu `S.stone`, `S.herb`, `S.pill`, `S.heal`, `S.bdp`, `S.ee.items` tiếp tục được dùng. Đan đột phá có ID hiển thị theo cảnh giới và túi liệt kê cả đan còn từ cảnh giới trước.
- Hạt giống bí ẩn và Hoa tím là vật phẩm duy nhất. Mảnh tàn quyển và tài nguyên thường có thể xếp chồng. Kiểm tra chi phí và sức chứa trước khi quay xác suất hoặc áp dụng một phần kết quả. Khóa pending tiếp tục bảo vệ việc áp dụng một lần.
- Túi chia Tài nguyên, Nguyên liệu, Đan dược và Vật phẩm cơ duyên. Tên, số lượng, cách dùng và lựa chọn Dùng xuất hiện cùng hàng. Khi dùng viên cuối, focus chuyển đến nút Đóng túi.

## Cờ, NPC và hiệu ứng

- Tái dùng history, lựa chọn đã ghi, cờ `masterGuidance` và tiến trình chuỗi. Gặp thương nhân, đánh dấu linh tuyền và cứu tán tu tiếp tục suy từ những trường hiện có. Không thêm lớp mô phỏng NPC.
- Khi tải, lượt chọn hoặc bản ghi lịch sử số lượng lỗi được bỏ hoặc khôi phục tối thiểu từ lựa chọn hợp lệ đã ghi. Bước chuỗi lỗi và danh sách visited trùng được chuẩn hóa. Kiểm tra thực nghiệm xác nhận có thể tiếp tục chuỗi Cứu tán tu từ bước chờ và thưởng đã nhận không phát lại. Luân hồi xóa vật phẩm, cờ và hiệu ứng theo kiếp, giữ đạo duyên.
- Công pháp thông suốt và Tâm thần bất định giữ mức **±10%** theo loại tu luyện và **6 tháng**. Metadata mô tả chính sách làm mới cùng ID, nguồn và thời lượng. Bế quan dài chỉ nhận phần thưởng cho số tháng còn hiệu lực. Thử nghiệm bất lợi xác nhận nó giảm tu luyện thường, hết hạn theo thời gian game và độc lập với thương thế. Phase 3 chưa cần thêm hiệu ứng trồng thảo, luyện đan hoặc hồi phục.

## Sự kiện và giao diện

- Đối chiếu danh mục trực tiếp với snapshot ID gồm **72 sự kiện, 159 lựa chọn**. Kiểm tra tham chiếu đến bước mở khóa và ảnh. Sinh phần tóm tắt của từng lựa chọn trên trạng thái tài nguyên trống và có tài nguyên. Luồng chuẩn bị cho các nhánh bị ảnh hưởng xác minh yêu cầu, trừ kho, thưởng, xác suất, chuỗi và thời lượng. Việc rà soát nội dung không phải phép mô phỏng thủ công mọi biến thể của từng nhánh.
- Tách rõ **tốn 1** và **nhận 2 linh thạch** cho lựa chọn hòa giải. Mức tăng ròng và thưởng linh thạch theo cảnh giới như trước. Chỉnh lời mô tả lẫn tiếng Hàn, lỗi chữ và một số thông báo ám chỉ đã cất vật phẩm hoặc cải thiện phẩm chất trong khi hiệu ứng thực không làm vậy. Giữ nguyên bộ định danh, trọng số, ưu tiên, cooldown, anti-repeat và lịch chuỗi.
- Nút lựa chọn hiện yêu cầu, chi phí, phần thưởng và nhánh có xác suất từ dữ liệu engine. Phần xem trước nêu khi tu vi đã viên mãn hoặc lựa chọn có thể hóa giải bất lợi. Thẻ kết quả báo khi có cơ duyên đang chờ. Chỉ báo hiệu ứng hiển thị hoạt động, mức thay đổi, thời gian còn lại và nguồn. Overlay sự kiện cuộn từ đầu nếu nội dung cao hơn màn hình. Chromium đã kiểm tra ở 320×568 và 1440×900.
- Sửa đổi P0 về **Tiếp tục** và hiển thị trọn ảnh thu hoạch đã được xác minh lại tại các luồng trực tiếp bị ảnh hưởng trong Phase 3. Luồng sự kiện gọi xử lý tử vong hiện có khi lựa chọn thành công và tuổi chạm thọ nguyên.

## Rà soát ảnh và dung lượng

| Nhóm | Tài sản và quyết định |
| --- | --- |
| KEEP · 14 ảnh | `be-quan-tu-luyen.jpg`, `dan-thanh-cong.jpg`, `dan-that-bai.jpg`, `dot-pha-thanh-cong.jpg`, `dot-pha-that-bai.jpg`, `linh-thao.jpg`, `linh-thao-truong-thanh.jpg`, `luyen-dan-thanh-cong.jpg`, `luyen-dan-that-bai.jpg`, `tham-hiem-bi-canh.jpg`, `thu-hoach-ky-ngo.jpg`, `mysterySeed.png`, `scrollFragment.png`, `violetFlower.png`. Ảnh cảnh và ảnh kết quả đã có hướng thủy mặc phù hợp. Ba biểu tượng cũ rõ hình ở kích thước nhỏ. |
| IMPROVE · 1 ảnh | Giữ nguyên `bi-canh.jpg` và tái dùng trong sự kiện **Bí cảnh mở cửa**, trước đây sự kiện này chỉ có chữ. |
| REGENERATE · 0 ảnh | Không có ảnh sản xuất sẵn nào cần thay tệp. |
| CREATE NEW · 4 ảnh | `spirit-stone.webp`, `spirit-herb.webp`, `qi-pill.webp`, `healing-pill.webp`. Hình tượng linh thạch, thảo dược và hai nhóm đan giờ phân biệt được trong túi. |

Đã gọi **ImageGen tích hợp** một lần với prompt tạo sheet gốc 2×2, bốn vật thể tách biệt trên nền giấy ngà, mực loang, sắc ngọc và vàng đất, không chữ hay watermark. Bốn hình được tách, giảm xuống 128×128 và mã hóa WebP bằng Canvas trong Chromium sẵn có. Kích thước theo thứ tự trên là **1.936, 2.382, 1.498 và 2.186 byte**. Bản xem tổng hợp để rà 15 ảnh đã được hiển thị rồi xóa khỏi workspace. Sheet nguồn do ImageGen quản lý ở vị trí mặc định và không nằm trong game.

Prompt đã dùng

> Use case: stylized-concept. Create one original square 2x2 asset sheet for a Vietnamese cultivation browser game. Traditional ink wash on warm ivory paper, muted jade and earthy gold, fine restrained brushwork, iconic dark silhouettes legible at 40px. Four distinct objects each centered wholly inside its own quadrant with broad blank margins and identical ivory background; absolute positions: top left two cut pale jade spirit stones, top right a fresh jade medicinal sprig with roots, bottom left a round green pill on a tiny earthen saucer, bottom right two amber healing pills beside a small celadon bottle. No grid strokes, no symbols, no lettering, no logos, no border, no watermark, no objects spanning quadrants. Functional small item illustrations, avoid detailed backgrounds.

Ảnh sản xuất tăng từ **1.165.854 byte / 15 ảnh** lên **1.173.856 byte / 19 ảnh**, thêm **8.002 byte** (khoảng **0,69%**). Bốn WebP giải mã trong **42 ms** ở một lượt Chromium cục bộ. Runner chỉ lưu kết quả văn bản. Không dùng số đo này để suy ra thời gian trên mạng hoặc đo lại heap toàn game.

## Kiểm thử mới và công cụ đã gọi

| Lệnh đã chạy | Kết quả mới |
| --- | --- |
| `rtk proxy node --test dev/phase3.test.js` | **9 PASS**, 0 FAIL. Danh mục, kho, chi phí, hiệu ứng, save, NPC, pending, luân hồi và tóm tắt 159 lựa chọn. |
| `rtk proxy node --test --test-name-pattern='lựa chọn làm hết thọ nguyên' dev/phase3.test.js` | **1 PASS**, 0 FAIL. Lựa chọn thực thi qua nút sự kiện, kết thúc kiếp khi đủ tuổi và ghi thưởng đúng một lần. Chạy riêng sau khi bổ sung. |
| `rtk proxy node dev/phase0.js --case=P3-UI` | **3 PASS**, 0 FAIL. Chromium desktop, mobile và giải mã bốn ảnh. Lần đầu hai fixture UI đặt cảnh giới thấp hơn điều kiện sự kiện. Đã sửa trạng thái chuẩn bị và xác minh lại. |
| `rtk proxy node --test --test-name-pattern='tóm tắt lựa chọn' dev/phase3.test.js` và `rtk proxy node dev/phase0.js --case=P3-MOBILE,P3-DESKTOP` | **1 + 2 PASS** khi xác minh lại ba ca chịu ảnh hưởng của các chỉnh sửa sau review. Ba ca này đã nằm trong tổng 15 ca. |
| `rtk proxy node dev/phase0-game.js 07 save-name` | **1 PASS**, 0 FAIL. Kiểm tra Continue với save thiếu tên qua đường nạp đã sửa. |
| `rtk proxy node dev/phase0.js --case=QA-08-01` | **1 PASS**, 0 FAIL. Giữ tỷ lệ ảnh sau thay đổi nội dung thẻ kết quả. |

Phần Node dùng harness và fixture có sẵn với LocalStorage Map. Phần trình duyệt dùng hồ sơ cô lập, Playwright và Chromium có sẵn. Đã dùng kiểm tra cục bộ qua PowerShell, RTK, rg, Git chỉ đọc, Node VM, trình xem ảnh, Canvas của Chromium, ImageGen tích hợp và cập nhật tóm tắt Codex App. Reviewer độc lập theo skill Requesting Code Review kiểm tra diff local và phát hiện ba điểm hiển thị đã sửa: nguồn hiệu ứng, thông báo hóa giải bất lợi và tu vi viên mãn. Đã áp dụng hướng dẫn Superpowers về gỡ lỗi, viết test trước và xác minh, cùng UI/UX Pro Max, Game Playtest và ImageGen. Không cài tool, tải browser hoặc dùng API trả phí bên ngoài. Không gửi mã nguồn, fixture hay bản lưu cho ImageGen.

**Giới hạn:** Chromium dùng khung nhìn giả lập, chưa kiểm tra thiết bị di động thật hoặc browser engine khác. Hai phát hiện focus trên màn hình đầu từ lượt P0 bổ sung vẫn nằm ngoài các thay đổi này. Nội dung mở rộng và chi tiết P4–P8 vẫn cần đặc tả và phê duyệt theo từng phase.

## Tệp và trạng thái local

- Mã và giao diện thay đổi trong `index.html`, `css/bag.css`, `css/style.css`, `js/activity-cards.js`, `js/assets.js`, `js/bag.js`, `js/event-engine.js`, `js/events-v2.js`, `js/fx.js` và `js/game.js`. `js/fx.js` và `js/game.js` chứa cả thay đổi P0 có trước lượt này.
- Thêm bốn WebP trên và `dev/phase3.test.js`. Cập nhật `dev/phase0-browser.py`, `dev/phase0.js`, `dev/README.md`, `dev/ROADMAP.md` và báo cáo này. Runner chỉ ghi kết quả chọn lọc theo ca.
- Git local ở `main`, HEAD `5b966d2`. Mã đã sửa nằm trong working tree, thêm mục untracked `dev/` do test mới và bốn WebP. Bốn mục untracked có từ trước được giữ nguyên là `.agents/`, `.claude/`, `.github/copilot-instructions.md` và `TEST_REPORT_VI.md`. Full Regression QA 01–09 không được chạy. Không có ghi lên GitHub, commit, push, upload, publish hay triển khai.

Đã cập nhật lộ trình và dừng để chờ duyệt Phase 4.

## Tinh chỉnh P3 theo GDD

Đã đọc đủ bảy trang PDF bằng pypdf từ runtime Codex. Phần phân loại cơ chế, xung đột, tiêu chí thiết kế và sơ đồ phụ thuộc nằm trong `GDD-P3-VI.md`. `ROADMAP.md` giữ các phase hiện tại và tách đề xuất V2.1.x, Đan Đạo, Đạo Cơ, Nghịch Thiên và Tu Tiên Đại Thế Giới. `CHANGELOG.md` ghi các thay đổi chưa phát hành. Phiên bản hiển thị vẫn là v2.1.0.

- **Metadata và kho.** Tái dùng bốn nhãn phẩm chất cùng hệ điểm trung bình của linh thảo. Lưu phẩm cấp thành phần của Tụ Linh Đan, Hồi Thương Đan và đan đột phá theo cảnh giới. Số lượng tồn kho vẫn đọc từ trường cũ. Số đan cũ và đan thưởng thiếu phẩm cấp có nhãn Chưa phân phẩm. Trình bày phẩm chất viên đan riêng với bậc công thức. Hạt giống bí ẩn và Hoa tím có phân loại Linh vật. Mảnh tàn quyển vẫn là công pháp.
- **Lỗi được sửa.** Lựa chọn giữ đan văn đã mô tả phần thưởng là Cực phẩm. Giờ phần xem trước và tồn kho ghi đúng phẩm cấp đó. Chi phí, phần thưởng, tiêu đan khi đột phá, bán đan legacy, chữa thương và luân hồi đồng bộ với dữ liệu phẩm cấp. Bản lưu thiếu hoặc có metadata lỗi vẫn đọc số đan cũ và cho Tiếp tục nếu hợp lệ.
- **Giao diện và ảnh.** Túi dùng nhãn có chữ và màu cho phẩm cấp, tận dụng bốn WebP gốc đã tạo ở P3. Chỉnh khung biểu tượng và cách ngắt dòng trong chế độ tối. Không tạo ảnh hoặc chụp ảnh thử mới. Kho sản xuất vẫn là 19 ảnh và 1.173.856 byte.
- **Giới hạn.** Phẩm cấp hiện là dữ liệu hiển thị. Xác suất, số lượng, chi phí, tác dụng đan, đột phá và thọ nguyên vẫn theo gameplay hiện hành. Đan Độc, kháng thuốc, giải độc, nén tu vi, Đạo Cơ và QS đang ở mức thiết kế cần duyệt.

| Lệnh kiểm thử đã chạy | Kết quả mới |
| --- | --- |
| `rtk proxy node --test dev/phase3-quality.test.js` | **6 PASS**. Bốn mốc luyện, kho chưa phân phẩm, nạp dữ liệu lỗi, tiêu hao, luân hồi và phần thưởng Đan văn. |
| `rtk proxy node --test --test-name-pattern='danh mục giữ|chi phí nhiều loại|chuỗi đang chờ|tóm tắt lựa chọn' dev/phase3.test.js` | **4 PASS**. Những ca event và kho chịu ảnh hưởng trực tiếp. |
| `rtk proxy node dev/phase0.js --case=P3-QUALITY` | **1 PASS**. Chromium 360×720 chế độ tối, luyện đan qua Linh cảm, xem kết quả, dùng đan trong túi và xem Linh vật. |

**11 ca trực tiếp PASS.** Lần tinh chỉnh dùng PDF, Game Playtest, UI/UX Pro Max, review local qua skill Requesting Code Review, Node VM và Chromium. Không chạy Full Regression QA 01–09, không sửa bản lưu người chơi và không ghi lên GitHub.

## Ổn định sau v2.1.1 · 01/12/2026

Đối chiếu báo cáo test và góp ý UI/UX cùng ngày với mã hiện hành. Các ghi nhận từ lượt chơi 7 kiếp trong báo cáo là dữ liệu lịch sử. Lượt xác minh dưới đây sử dụng fixture cô lập.

| Phát hiện gộp | Xử lý |
| --- | --- |
| 1. Nhật ký uống đan hiện tu vi lẻ | Tách cách hiển thị khỏi số tu vi thực. Cơ duyên cũ cũng ghi đúng phần tu vi thực nhận khi gần viên mãn. |
| 2. Định dạng thời lượng, tốc độ và tu vi lệch nhau | Dùng chung định dạng tiếng Việt. Hồ sơ và bảng đột phá rút gọn giá trị hàng triệu trở lên và giữ số đầy đủ trong chú giải. |
| 3. Cài đặt che thao tác và khó đóng | Đóng khi bấm ngoài, Escape hoặc khi mở hộp thoại trên cùng. Escape trả bàn phím về nút Cài đặt. |
| 4. Hai gốc khác phẩm bị đọc như cùng phẩm | Thẻ thu hoạch ghi từng phẩm trong lô. Hành trang và Túi ghi rõ phẩm trung bình của kho. |
| 5. Lời nhập đạo xuất hiện nhiều lần | Chỉ cho bắt đầu một lần mỗi kiếp. Nạp bản lưu gộp đúng đoạn mở đầu bị trùng và giữ các ghi chép sự kiện lặp. |
| 6. “Tường tà” | Sửa thành “Chữ khắc trên tường đá đã mờ, chẳng đọc được gì.” |

Tạm dừng và chờ đột phá ngừng tuổi, trạng thái theo thời gian và đồng hồ biến cố tự động. Lượt tự động cuối dừng ở tháng đầu tiên đủ tu vi. Thao tác người chơi chọn vẫn tính thời gian. Bảng đột phá ghi số linh thạch thiếu, thọ nguyên còn lại, đường sang Ngoại du và Luyện đan, cùng cách ngộ đạo. Thúc theo lô và chọn số mẻ đan dùng cùng bước xử lý như từng lượt. Thông báo giảm hiệu ứng hiện ngay. Mobile có thanh nhảy tới các mục, Nhật ký có chế độ mở rộng. Đã sửa các điều khiển Nhật ký bị nội dung chồng lên ở desktop và giữ toàn khung cho tranh thẻ có chữ. Màn nhập đạo giữ bố cục và chữ thức tỉnh hiện rõ ngay khi có kết quả.

Tổng kết Phi thăng giữ số liệu đã tích lũy, tối đa 30 kiếp trước có bản ghi và các dấu mốc gần đây còn trong nhật ký. Bản lưu đời cũ vẫn dùng được và ghi rõ phạm vi dữ liệu. Cơ chế chọn sự kiện hiện tại có cửa sổ bốn lượt, giảm trọng số nhóm vừa gặp, hồi chiêu và ưu tiên chuỗi đã hẹn. Chưa điều chỉnh phân phối sự kiện, linh thạch, giá pháp trận hoặc tỉ lệ linh căn. Ảnh chia sẻ và điều hướng dạng tab nằm trong mục đề xuất của lộ trình.

**QA mới · 18 PASS chọn lọc.** Tám ca Node cho các lỗi và lô thao tác, ba ca Node danh mục và chuỗi sự kiện, một ca Node thay bản lưu, sáu ca Chromium gồm điều khiển, lô thao tác, Phi thăng, bố cục, ảnh thẻ và kết quả đột phá. Chromium 159 dùng các khổ 320, 375, 720, 800, 1.024 và 1.440 px. Hai mẫu chữ phụ Huyền Mặc đo 11,94:1 và 10,19:1. Lượt đầu phát hiện nút mở rộng Nhật ký bị chồng ở desktop và thẻ phong cảnh dùng sai chế độ ảnh so với kiểm tra P0. Hai ca tương ứng đã PASS sau sửa. Chưa chạy lại hành trình bảy kiếp và chưa thử thiết bị thật.

Thay đổi mã đợt này nằm trong `js/alchemy.js`, `js/bag.js`, `js/character.js`, `js/event-engine.js`, `js/events-v2.js`, `js/events.js`, `js/game.js` và `css/bag.css`. Thêm `dev/phase3-quality.test.js`, `dev/GDD-P3-VI.md`, `dev/CHANGELOG.md`. Cập nhật runner và tài liệu QA local. Dừng tại P3 để chờ duyệt.
