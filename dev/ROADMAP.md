# Lộ trình cục bộ Tu Tiên Ký

## V2.4.0 — Đạo Cơ

**P0–P7 đã đóng, nghiệm thu kỹ thuật V2.4.0 được duyệt.** Chỉ còn checkpoint cục bộ và cổng quyền tài sản trước khi xem xét phát hành công khai. Những mô tả “chờ duyệt” trong bảng và ghi chép phase cũ là tiêu chí/trạng thái tại thời điểm thực hiện, không mở thêm phase.

P0 đã lập đặc tả và xác minh chọn lọc trên V2.3.1 `e113309`. P1 đã thêm hợp đồng dữ liệu và khôi phục save. P2 đã thêm bốn thao tác chuẩn bị. P3 đã thêm ba mốc phẩm, thưởng tu luyện và dự báo. P4 đã thêm hai cơ duyên qua Event Engine và log TAP kiểm thử mục tiêu. P5 đã được duyệt với bố cục Đột phá sau Luyện đan. P6 đã mô phỏng cân bằng 10.080 kiếp. P7 đã chạy QA-01–09 219/219 và các bộ mục tiêu, đạt nghiệm thu kỹ thuật; phát hành công khai còn chặn bởi quyền tài sản. Xem [đặc tả Đạo Cơ](../docs/gameplay/DAO-CO.md), [báo cáo Phase 6](PHASE6-BALANCE.md), [nghiệm thu Phase 7](../docs/releases/V2.4.0-ACCEPTANCE.md) và [save](../docs/gameplay/SAVE.md).

### Thứ tự và ma trận phụ thuộc

| Mốc | Phụ thuộc | Phạm vi | Tiêu chí nghiệm thu |
| --- | --- | --- | --- |
| P0 · Baseline và thiết kế | V2.3.1 trên `main` | Chốt mốc Git, audit source, xác minh QA chọn lọc, ghi đặc tả và các điểm chờ quyết định | Nhánh và mốc xác minh được, có bằng chứng QA theo trạng thái, tài liệu đủ truy vết, runtime không có diff. Dừng chờ duyệt. |
| P1 · Dữ liệu và di trú | P0 và duyệt phạm vi/dữ liệu | Chốt hợp đồng điểm, kiểu phẩm, mặc định, chuẩn hóa và khôi phục save. Xử lý nợ harness ảnh hưởng fixture trước khi lấy kết quả làm cổng | Save mới/cũ/hỏng/tương lai, có sự kiện chờ, đã chết hoặc Phi thăng đều có kết quả đã định. Vòng lưu–tải–lưu giữ trạng thái lõi và trường bổ sung. |
| P2 · Chuẩn bị và phục hồi | P1 | Thêm thao tác chuẩn bị, chặn điều kiện, hao tháng, bất ổn và UI tối thiểu trong Tu hành | Lát cắt Luyện Khí dùng được ở 75%, đúng chi phí và điểm thực nhận, hủy và tải lại giữ kết quả đúng, khóa ở ranh giới thọ nguyên. |
| P3 · Ba mốc đột phá | P2, luật phẩm đã duyệt | Chốt phẩm khi thành công, áp thưởng tu luyện, reset đợt và hiển thị kết quả | Mọi phẩm đạt đúng ngưỡng. Kiểm thử đối chiếu thành/bại, tiêu đan/trận, Thiên linh căn, tử vong và chuyển kiếp. Xem trước khớp kết quả và không tăng lượt rút RNG. |
| P4 · Cơ duyên | P2, P3 | Thêm sự kiện qua Event Engine, giới hạn theo kiếp và biên nhận | Điều kiện gặp/chọn đúng, reload pending và giải quyết chỉ trả một lần. Mốc ID cũ và lựa chọn đã lưu mở lại được. |
| P5 · Giao diện và tài sản Đạo Cơ | P3, P4 | Thẻ chỉ số/chi phí/phẩm luôn mở, tranh cơ duyên và mốc, phản hồi bốn hành động, responsive và giảm chuyển động | Đã duyệt với Đột phá sau Luyện đan. Playwright 11/11, Node mục tiêu 147/147, harness 34/34, tĩnh 8/8. Không chỉnh trị số gameplay trong P5. |
| P6 · Cân bằng và mô phỏng | P1–P5 | 10.080 kiếp seeded bằng hàm production, sáu chính sách, tần suất cơ duyên, fixture cũ, zoom hiệu dụng 200% và quyền asset | Đã hoàn tất; hai đối chứng Legacy khớp 100%, test mục tiêu PASS. Sửa tràn ngang hẹp ở Dưỡng linh. Cần playtest tư chất thấp, zoom toolbar thật và xác minh quyền tái phân phối trước phát hành. Xem báo cáo P6; dừng chờ duyệt P7. |
| P7 · Nghiệm thu bản phát hành | P6 và duyệt nghiệm thu | Chạy toàn bộ QA-01–QA-09 và bộ Đạo Cơ, hoàn thiện ghi chú phát hành | Hoàn tất: 219/219 QA, bộ mục tiêu và trình duyệt PASS. Cần xác minh quyền 97 tài sản và zoom toolbar thật trước cổng phát hành công khai; chờ duyệt riêng. |

### Chiến lược QA

- P1–P4 dùng harness lấy thứ tự script từ `index.html`, fixture cũ đã đóng băng và fixture V2.4.0 riêng. Test hàm tính điểm, ngưỡng ±1, `U=39/40`, clamp, các chặn thao tác và đối chiếu trạng thái lõi sau lượt thử với V2.3.1. Cố định RNG ở biên thành công và tử vong, tách nhiễu từ hoạt cảnh trong phép đối chiếu.
- Bảo vệ `fails`/tâm ma, thọ nguyên, xử lý Phi thăng, bản lưu vượt phiên bản, chuyển kiếp và thứ tự tiêu đan. So sánh payload cũ theo các trường lõi sau chuẩn hóa baseline. Fixture pending mới cần kiểm cả chọn hợp lệ, nhánh rời đi và tải lại sau khi đã nhận.
- P5–P6 dùng trình duyệt và hồ sơ cô lập. Thử desktop 1024 px, mobile 375 px, zoom 200%, hai chủ đề và hai chế độ hiệu ứng. Theo dõi lỗi console, tràn ngang, focus, số lần ghi localStorage và ổn định khi mở lại trình duyệt. So sánh size save và p95 render với cùng fixture V2.3.1. Mục tiêu sơ bộ là tăng tối đa 512 byte cho mỗi save điển hình, p95 tăng tối đa 10% trong cùng môi trường và giữ luồng chơi offline.
- P7 dành riêng cho `node dev/phase0.js` và các ca Đạo Cơ đã duyệt. Trước P7 chỉ mở rộng QA khi phát hiện lỗi nền cần cô lập. Dùng kết quả mới và kết quả lịch sử với nhãn riêng, giữ log cục bộ trong vùng QA đã được bỏ qua, chạy lại ca lỗi cùng đường chịu ảnh hưởng.

### Rủi ro

| Rủi ro | Dấu hiệu cần kiểm | Biện pháp và cổng |
| --- | --- | --- |
| Save cũ mất dữ liệu hoặc bị phân phẩm hồi tố | Khác trường lõi, pending mất, phẩm tự sinh | Mặc định theo cảnh giới, bảo toàn JSON không đọc được, test vòng lưu và pending ở P1/P6. |
| Rẽ nhánh thất bại, gia thọ hoặc chuyển sinh lệch baseline | Sai số đan/trận, tuổi, đạo duyên, `fails` hoặc `demon` | Chốt phẩm trong nhánh thành công, test đối chứng ở P3/P6. |
| Người chơi tư chất thấp thiếu thời gian chuẩn bị | Tăng chết vì thọ hoặc tụt tiến trình theo nhóm | Chuẩn bị tự chọn và đạt phẩm tối thiểu theo luồng cũ. Đo mẫu P5 trước khi chốt chi phí. |
| Bất ổn hoặc thưởng bị cộng hai lần | Lặp click/reload, hệ số nhân chồng | Khóa thao tác hiện có, replay fixture, thưởng lấy max, test ở P2/P3/P6. |
| Thêm cơ duyên làm loãng sự kiện gốc hoặc thao tác sinh lợi vô hạn | Tần suất lệch, biên nhận lặp hoặc vượt trần | Giới hạn theo kiếp, đo phân bố theo hoạt động, giữ ID và luật lịch cũ. Kiểm ở P4/P5. |
| Hồi phục đi kèm thao tác làm dễ quản lý độc/thương hơn dự kiến | Người chơi dùng chuẩn bị chủ yếu để hồi phục | Đo chi phí tuổi và hồi phục thực, thử luồng với Đan Đạo ở P2/P5. |
| Thẻ Đột phá dày và khó đọc ở mobile | Mất nút, không đọc được lý do khóa hoặc nhầm phẩm với xác suất | Dùng vùng UI hiện tại và nhãn riêng, kiểm bằng bàn phím và zoom ở P5/P6. |
| Công cụ cũ báo lỗi hạ tầng như lỗi gameplay | Harness thiếu `DanDao` hoặc Python thiếu Playwright | Dùng harness chuẩn và smoke Node Chromium cho đối chiếu, phục hồi đường chạy chính thức trước P7. |

Phạm vi V2.4.0 là game JavaScript client-side với lưu cục bộ. Backend, database, multiplayer, chọn Đạo, kiếm ý và ngộ đạo nâng cao nằm ngoài đợt này. Sau mỗi phase, ghi bằng chứng và dừng tại điểm duyệt theo quy trình cục bộ.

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

## Đề xuất phát hành lịch sử

Các mốc bên dưới lưu lại đề xuất sau **v2.1.1**. Số phiên bản và nội dung đã được cập nhật trong [lịch sử phát hành](../docs/README.md#phiên-bản-đã-phát-hành) và lộ trình V2.4.0 ở đầu tài liệu.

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
