# Thâm Uyên · V2.8.0 RC2 Final Acceptance Candidate

**Bản V2.8.0 RC2 đang chờ nghiệm thu độc lập; Production vẫn là V2.7.2.** Mở `index.html` qua máy chủ HTTP cục bộ để thử Đạo Nghiệp: Công Pháp, Đạo Đồ, Pháp Bảo và ba pha Đan Kiếp. Cửa sổ phụ giữ nguyên màn Tu hành chính. [Báo cáo RC2, giới hạn và hướng dẫn quay lui](docs/releases/V2.8.0-RELEASE-CANDIDATE.md).

**Một kiếp tu tiên bắt đầu bằng linh căn, thể chất và thọ nguyên hữu hạn.** Tu luyện để vượt cảnh giới, khám phá Thiên Địa, trồng linh dược và luyện đan. Mỗi lần bế quan đưa bạn gần hơn tới đột phá, đồng thời tiêu đi thời gian của một kiếp. Khi hành trình kết thúc, đạo duyên tích lũy mở đường cho lần chuyển sinh tiếp theo.

**[V2.7.2 trên staging](https://tu-tien-ky-omega.vercel.app/)** · [Production V2.7.2](https://tham-uyen.vercel.app/) · [Lịch sử cập nhật](CHANGELOG.md) · [Báo cáo V2.7.2](docs/releases/V2.7.2-RELEASE-REPORT.md) · [Tài liệu dự án](docs/README.md)

Vercel Preview `omega` là nơi kiểm tra V2.7.2 trước phát hành; trạng thái Production và giới hạn kiểm thử được ghi trong báo cáo phát hành.

Bản hoàn thiện chất lượng V2.7.2 làm rõ lý do nút Bế quan bị khóa, trạng thái tốc độ đã chọn và tỉ lệ cơ duyên ở giao diện Thanh Mặc. Thông báo tệp lưu Thiên Địa không được hỗ trợ dùng tiếng Việt; nhật ký không ghi lặp phần thưởng cơ duyên. [Ma trận QA-001–083](qa/V272-FINAL-QA-001-083.csv) phân biệt nghiệm thu độc lập và kiểm chứng của nhóm phát triển.

V2.7.1 sửa các phát hiện của đợt QA độc lập: màn đột phá hiển thị điều kiện, phẩm đan và xác suất thực tế; thời gian tự tu luyện dừng khi mở cửa sổ phụ; kết quả cơ duyên rõ ràng hơn; bản lưu có thể xuất, nhập và sao lưu trước khi thay thế. Analytics mặc định tắt cho đến khi người chơi đồng ý. [Theo dõi QA-001–030](qa/V271-REMEDIATION-TRACKER.md).

V2.7.0 mở rộng Bế quan thành bốn phương thức: **Thường**, **Phục đan**, **Luyện hóa** và **Bế tử quan**. Người chơi chọn thời hạn, điều kiện dừng và tốc độ hiển thị; tuổi vẫn tăng theo tháng trong game. Sự kiện bế quan, tin thế giới, chuẩn bị đột phá và bản tổng kết xuất quan dùng chung bản lưu hiện có. [Hướng dẫn Bế quan](docs/gameplay/SECLUSION.md).

![Bế quan V2.7.0 ở 320×568 trong Chromium](qa/evidence/v270-release/polish-active-320x568.png)

*Ảnh kiểm thử giao diện V2.7.0 ở 320×568 trong Chromium giả lập kích thước mobile.*

![Màn tu hành Thâm Uyên V2.6.1 trên Production, desktop](qa/evidence/v261-release/production-desktop.png)

*Màn tu hành trên Production, ảnh chụp desktop trong đợt nghiệm thu V2.6.1.*

![Màn tu hành Thâm Uyên V2.6.1 trên Production, mobile](qa/evidence/v261-release/production-mobile.png)

*Ảnh chụp Production ở kích thước mobile. Kiểm thử mobile dùng trình duyệt giả lập kích thước màn hình, chưa phải thiết bị vật lý.*

## Trải nghiệm trong game

- **Tu hành và đột phá:** Theo dõi tu vi, cảnh giới, tuổi và thọ nguyên; bế quan để vượt bình cảnh và chuẩn bị cho các lần đột phá lớn.
- **Khám phá Thiên Địa:** Di chuyển giữa bản đồ và địa điểm, gặp cơ duyên hoặc nguy hiểm qua các sự kiện có lựa chọn.
- **Dưỡng linh và Đan Đạo:** Trồng, chăm và thu hoạch linh dược; xem nguyên liệu, xác suất và kết quả trước khi luyện đan.
- **Đạo Cơ:** Chuẩn bị nền móng tại các mốc Trúc Cơ, Kim Đan và Nguyên Anh. Phẩm dự kiến và tỉ lệ đột phá được trình bày riêng.
- **Luân hồi:** Tiếp tục hành trình qua nhiều kiếp. Khi nhân vật qua đời, bạn có thể tải ảnh thành tích PNG; tính năng chia sẻ và sao chép phụ thuộc khả năng của trình duyệt, thiết bị.

Bản V2.6.1 trước đó đã tinh chỉnh bố cục màn tu hành, Nhật ký, phím tắt cửa sổ phụ và lựa chọn chân dung Nam/Nữ sau khi tải lại trên cùng origin. V2.7.0 tiếp tục giữ các cải tiến này và bổ sung luật Bế quan được mô tả ở trên.

## Bắt đầu chơi

### Chơi trực tuyến

Mở **[tham-uyen.vercel.app](https://tham-uyen.vercel.app/)**, nhập danh xưng, chọn chân dung và thức tỉnh linh căn để bắt đầu. Nếu đã có bản lưu tại địa chỉ này, chọn **Tiếp tục** để trở lại hành trình cũ.

### Chạy từ mã nguồn

1. Clone hoặc tải repository; giữ `index.html` cùng các thư mục `css/`, `js/` và `img/`.
2. Mở `index.html` trong trình duyệt. Game dùng HTML, CSS và JavaScript thuần, không cần cài package để chơi.
3. Dùng cùng trình duyệt, hồ sơ và địa chỉ khi muốn tiếp tục bản lưu.

Tiến độ được lưu trong `localStorage` theo origin. Bản lưu ở tên miền khác không tự chuyển sang Production; xóa dữ liệu trang có thể làm mất tiến độ. Với bản lưu cũ không có trường giới tính, game không thể suy ra Nam/Nữ một cách đáng tin cậy; dùng **Đổi chân dung** trên màn Tiếp tục nếu cần.

### Thống kê người chơi

Trên các tên miền Production được cấu hình, `js/analytics.js` dùng Google Analytics 4 để ghi lượt xem trang và sự kiện `gameplay_entry` khi vào màn tu hành. Mỗi phiên trình duyệt chỉ gửi một sự kiện vào chơi; game không gửi tên nhân vật hay nội dung bản lưu trong sự kiện này. Xem [Quyền riêng tư](privacy.html) để biết thêm.

## Game QA · V2.7.0

Kết quả kiểm thử V2.7.0, so sánh cân bằng và giới hạn được ghi trong [báo cáo phát hành](docs/releases/V2.7.0-RELEASE-REPORT.md). Bản vá cuối khôi phục đúng cửa sổ Bế quan sau tải lại khi script giao diện tải chậm. Ảnh giao diện bản phát hành ở [qa/evidence/v270-release/](qa/evidence/v270-release/). Kiểm thử mobile dùng trình duyệt giả lập kích thước màn hình; chưa kiểm thử trên thiết bị vật lý hoặc bằng trình đọc màn hình thực.

### Hồ sơ V2.6.1

Dự án lưu cả kiểm thử hồi quy bằng Node.js lẫn bằng chứng tương tác trên trình duyệt. Số liệu dưới đây được ghi trong [báo cáo phát hành tại tag v2.6.1](https://github.com/nhocsukiem/tu-tien-ky/blob/v2.6.1/V2.6-RELEASE-REPORT.md).

| Phạm vi đã nghiệm thu | Kết quả được báo cáo | Bằng chứng và giới hạn |
| --- | --- | --- |
| Hồi quy tích hợp, chạy tuần tự với `node --test --test-concurrency=1 dev/*.test.js dev/*.test.cjs` | **269/269 PASS**, 0 lỗi | Lượt này có thêm **hai tệp QA đã tồn tại nhưng bị Git ignore**, được chép vào worktree phát hành sạch. |
| Chỉ tính bộ test được Git theo dõi | **264/264 PASS** | Đây là tập test tái lập từ các tệp tracked. Không gọi 269 là số test tracked. |
| QA trình duyệt tích hợp | **PASS** | Kiểm tra cuộn/cập nhật/mở rộng Nhật ký, tính liên tục của bộ đếm bế quan, cửa sổ phụ, khôi phục bản lưu và giữ chân dung. |
| Production HTTPS | **PASS** trong đợt phát hành | Kiểm tra tạo nhân vật, khôi phục save, cửa sổ, bộ đếm và điều hướng tại 320×568, 390×844, 768×1024, 1440×900 và 1920×1080. |
| Production desktop/mobile | **PASS** trong phạm vi kiểm tra | Báo cáo không ghi nhận lỗi console, request HTTP, ảnh thiếu hoặc tràn ngang. Ảnh chụp Production nằm ở đầu README. |

**Phân biệt hai con số:** `269` là tổng ca của lượt hồi quy tích hợp có đưa thêm hai tệp QA bị ignore; `264` là tổng ca của bộ test chỉ gồm tệp được Git theo dõi. Chênh lệch năm ca không phải năm lỗi hay năm ca bị bỏ qua.

### Giới hạn nghiệm thu

- Preview V2.6.1 yêu cầu Vercel Authentication nên kiểm thử trình duyệt ẩn danh trên Preview bị chặn. Mã tích hợp đã được kiểm tra cục bộ trong Chromium, các tệp Preview được đối chiếu qua Vercel CLI, và Production công khai được kiểm thử riêng.
- Chưa kiểm thử lại trên điện thoại Android/iOS vật lý hoặc ứng dụng nhận chia sẻ gốc của hệ điều hành cho bản UI V2.6.1. Kết quả mobile nêu trên là kiểm thử bằng trình duyệt với kích thước giả lập.
- Chưa xác minh việc chuyển `localStorage` giữa các origin. Dữ liệu lưu gắn với địa chỉ đã dùng.
- Với ảnh thành tích, số lần luyện đan thành công và thu hoạch được ghi **“trong nhật ký”** chỉ dựa trên tối đa 120 mục nhật ký gần nhất, không phải tổng số của cả cuộc đời nhân vật.

Các kết quả này chứng minh phạm vi đã chạy trong đợt phát hành; chúng không thay thế một lượt kiểm thử mới cho những thay đổi sau tag `v2.6.1`.

## Cấu trúc và tài liệu

| Mục | Bắt đầu từ |
| --- | --- |
| Màn hình, vòng lặp game và nhân vật | `index.html`, `js/game.js`, `js/character.js` |
| Sự kiện và thế giới | `js/event-engine.js`, `js/events-v2.js`, các mô-đun world trong `js/` |
| Hành trang, linh dược và luyện đan | `js/inventory.js`, `js/bag.js`, `js/alchemy.js` |
| Hướng dẫn QA | [dev/README.md](dev/README.md) |
| Báo cáo và ảnh phát hành | [Báo cáo V2.7.0](docs/releases/V2.7.0-RELEASE-REPORT.md), [ảnh V2.7.0](qa/evidence/v270-release/); [V2.6.1 lịch sử](qa/evidence/v261-release/) |

**Tác giả:** nhocsukiem · **Góp ý:** Trinh Dat
