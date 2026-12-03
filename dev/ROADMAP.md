# Lộ trình cục bộ Tu Tiên Ký

## V2.3.1 — Ổn định nền tảng

Mốc này đã khôi phục kiểm thử, đối chiếu save cũ, kiểm tra tài sản và nghiệm thu phát hành. Kết quả lịch sử nằm trong `../docs/releases/V2.3.1.md`; đặc tả hiện hành nằm trong `../docs/gameplay/`. Các mục P0–P8 bên dưới là lộ trình lịch sử của giai đoạn trước, không phải kế hoạch triển khai đang chạy.

Chính sách này thay thế các hướng dẫn kiểm thử trước. Phạm vi tính năng P2–P8 cần đối chiếu với đặc tả của từng phase khi có.

| Mốc | Phạm vi kiểm thử |
| --- | --- |
| Ổn định P0 | Chỉ sửa và kiểm thử QA-07-01, QA-08-01 cùng các ca chịu ảnh hưởng trực tiếp. Lượt xác minh chọn lọc ngày 30/11/2026 có 6 PASS. |
| P1–P2 | Đã hoàn tất trong phạm vi duyệt, theo yêu cầu Phase 3. |
| P3 | Đã hoàn thiện nền dữ liệu hỗ trợ tu luyện: túi, vật phẩm và Linh vật, cờ, chi phí sự kiện, hiệu ứng, metadata phẩm cấp đan và tương thích lưu. Báo cáo Phase 3 ghi riêng lượt QA ban đầu và lượt tinh chỉnh. Chờ duyệt trước khi vào P4. |
| P4–P8 | Chọn test đơn vị, chức năng, trình duyệt và hồi quy theo mã đã sửa. Chạy riêng từng ca khi có thể. Dùng kết quả PASS cũ làm bằng chứng lịch sử cho phần ngoài phạm vi thay đổi. |
| Nghiệm thu sau P8 | Khi P8 đã triển khai đầy đủ, chạy toàn bộ QA 01–09 làm phép nghiệm thu phát hành. Nếu có lỗi, sửa và chạy lại ca lỗi cùng các ca chịu ảnh hưởng trực tiếp. Mỗi lần chạy lại toàn bộ cần người dùng phê duyệt. |

## Lời thoại, NPC và minh họa từ P3 đến P8

- Dùng cách gọi trung tính cho nhân vật người chơi, như “ngươi”, “đạo hữu” hoặc “tu sĩ”. Giữ cách xưng hô nhất quán từ mô tả sự kiện đến lựa chọn, thoại, nhật ký và các lần gặp lại. Các mối quan hệ phát triển từ lựa chọn của người chơi và bối cảnh câu chuyện.
- Đưa NPC nam và nữ vào nhiều vai trò trong thế giới tu tiên. Chỉ viết biến thể theo giới tính khi tình tiết cần đến. Tái dùng cùng ID, điều kiện, lựa chọn, chi phí, phần thưởng và trạng thái chuỗi.
- Dùng chân dung tương ứng khi người chơi chọn Nam hoặc Nữ. Minh họa dùng chung ưu tiên sơn thủy, động phủ, linh bảo, linh thú và dị tượng. Kiểm tra ảnh ở khổ hiển thị thật và ưu tiên WebP gọn.
- Mỗi đợt thêm nội dung rà lại cách gọi nhân vật, tính nhất quán của NPC và hàm ý trong tranh. Chạy các ca QA trực tiếp bị ảnh hưởng.

## Đề xuất phát hành theo bước

Mốc đang phát triển là lượt ổn định sau **v2.1.1**, trong phạm vi P3. Các mốc bên dưới là đề xuất cần duyệt, gồm cả thứ tự phát hành và mọi trị số trong GDD.

| Mốc | Đề xuất phạm vi |
| --- | --- |
| V2.1.x | Ổn định và hoàn thành P3–P8. Bổ sung dần sự kiện, cơ chế hỗ trợ, UI/UX, ảnh và sửa lỗi. |
| V2.2.0 · Đan Đạo | Cho phẩm cấp đan tác động lên cách dùng, rồi thử Đan Độc, kháng thuốc và giải độc cùng các đường hồi phục. |
| V2.3.0 · Đạo Cơ | Nén tu vi, độ tinh thuần linh lực, phẩm chất nền móng và phẩm chất đột phá. |
| V2.4.0 · Nghịch Thiên | Chuẩn bị đột phá theo cảnh giới, tâm ma, trận pháp hộ thân và lôi kiếp nâng cao. |
| V3.0.0 · Tu Tiên Đại Thế Giới | Mở rộng địa điểm, chủng tộc, linh mạch, bí cảnh, NPC và tông môn. |

Theo SemVer, bản vá dùng cho sửa lỗi tương thích, bản minor dùng cho tính năng tương thích, bản major dành cho thay đổi phá vỡ hợp đồng tương thích. Chốt số phiên bản khi có mốc phát hành được duyệt. Xem `CHANGELOG.md` và `GDD-P3-VI.md`.

Trong từng phase, dùng công cụ và fixture local có sẵn, chạy ít ca nhất đủ xác minh thay đổi, giữ nguyên assertion và phân biệt kết quả mới với kết quả lịch sử. Tái dùng trình duyệt và cache hiện có. Hiển thị ảnh có sẵn trực tiếp khi cần rồi dọn ảnh QA do trợ lý tạo theo yêu cầu. Runner QA lưu báo cáo và log văn bản, không tự lưu ảnh.

Mọi thay đổi thực hiện cục bộ. Sau mỗi phase, báo cáo bằng tiếng Việt và dừng để chờ phê duyệt. Không commit, push, upload, publish hoặc deploy lên GitHub.

Xem lệnh chạy theo ca trong `README.md` của thư mục này.

## Đề xuất sau lượt ổn định P3

- Chờ duyệt trước khi chỉnh trọng số và hồi chiêu sự kiện. Mã đang có cửa sổ tránh lặp bốn lượt, giảm ưu tiên nhóm vừa gặp và ưu tiên chuỗi đã hẹn. Nếu cần đổi, lấy mẫu theo cảnh giới và hoạt động trên bản mới trước.
- Đạo duyên tác động tỉ lệ linh căn, tăng lượng linh thạch hoặc thay chi phí pháp trận đều cần duyệt cân bằng. Hướng dẫn hiện tại chỉ dẫn tới nguồn tài nguyên đang có.
- Ảnh chia sẻ Phi thăng và điều hướng dạng tab có thể xem xét sau khi duyệt phạm vi. Tổng kết hiện dùng các số liệu và bản ghi sẵn có trong bản lưu.
