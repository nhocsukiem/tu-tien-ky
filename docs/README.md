# Tài liệu Tu Tiên Ký

Các đặc tả V2.3.1 được đối chiếu với mã ở mốc phát hành `b4e6f20`; các mục bổ sung V2.4.2 mô tả baseline đã phát hành. V2.5.0 World Foundation đã triển khai local trên `main`, chưa commit/push/deploy. Tài liệu phát hành ghi kết quả và giới hạn **tại thời điểm** từng phiên bản; khi luật cũ khác mã hiện tại, dùng mục gameplay tương ứng.

## Gameplay

- [Linh Dược](gameplay/LINH-DUOC.md): Linh Điền, phẩm, dược lực, kho và cơ duyên.
- [Đan Đạo](gameplay/DAN-DAO.md): công thức, xác suất, đan độc và kháng tính.
- [Bản lưu](gameplay/SAVE.md): tương thích dữ liệu và hành vi khi tải lại.
- [Đạo Cơ V2.4.0](gameplay/DAO-CO.md): bốn thao tác chuẩn bị, phẩm đột phá và cơ duyên đã tích hợp.

## Phiên bản hiện tại và mốc trước

- [Kế hoạch V2.5.0 — World Foundation](releases/V2.5.0-PLAN.md) · [Kiến trúc](releases/V2.5.0-ARCHITECTURE.md) · [Nghiệm thu](releases/V2.5.0-ACCEPTANCE.md) · [Nhật ký](releases/V2.5.0-WORKING.md) · [Nhu cầu ảnh](releases/V2.5.0-ASSET-NEEDS.md) — P0–P8 local hoàn tất, chờ chủ dự án phê duyệt phát hành.
- [Release notes V2.4.2](releases/V2.4.2.md) · [Nghiệm thu](releases/V2.4.2-ACCEPTANCE.md) · [Nhật ký triển khai](releases/V2.4.2-WORKING.md) · [Quyết định cân bằng đã duyệt](releases/V2.4.2-BALANCE-DECISIONS.md).

- [Release notes V2.4.1](releases/V2.4.1.md) — nội dung, tương thích, kết quả nghiệm thu và phạm vi tag local.
- [Nghiệm thu V2.4.1](releases/V2.4.1-ACCEPTANCE.md) — ma trận review, QA, mô phỏng cân bằng và quyết định còn chờ.
- [Nhật ký triển khai V2.4.1](releases/V2.4.1-WORKING.md) — ghi chép theo phase và bằng chứng Playwright.
- [Ghi chú V2.4.0](releases/V2.4.0.md) — các phase triển khai và kết quả.
- [Nghiệm thu Phase 7](releases/V2.4.0-ACCEPTANCE.md) — QA, tương thích, cân bằng và cổng quyền tài sản.
- [Lộ trình V2.4.0 P0–P7](../dev/ROADMAP.md#v240--đạo-cơ) — thứ tự triển khai, tiêu chí nghiệm thu và rủi ro.

## Mỹ thuật

- [Định hướng mỹ thuật](art/GAME_ART_DIRECTION.md)
- [Kiểm kê, đánh giá và checklist quyền tài sản](art/GAME_ASSET_AUDIT.md): 97 dòng chưa xác minh trong sổ và điều kiện gỡ blocker phát hành công khai.
- [Sổ tài sản](art/GAME_ASSET_REGISTER.csv): đường dẫn tài sản tính từ gốc repository; nguồn và quyền cần xác minh được ghi rõ. Đây là sổ tích lũy qua V2.3.1, còn các phân loại đánh giá được ghi tại mốc kiểm kê.
- [Sổ quyền V2.4.1](art/ASSET_RIGHTS_REGISTER.csv) và [báo cáo Asset Rights Gate](art/ASSET_RIGHTS_REPORT.md): 108 tệp hiện có, 97 mục cổng V2.4.0 và danh sách cần xác nhận nguồn gốc.

## Phiên bản đã phát hành

- [V2.2.0 — Linh Dược](releases/V2.2.0.md)
- [V2.2.1 — Playtest và giao diện](releases/V2.2.1.md)
- [V2.3.0 — Đan Đạo](releases/V2.3.0.md)
- [V2.3.1 — Ổn định nền tảng](releases/V2.3.1.md)

Xem [README dự án](../README.md), [CHANGELOG](../CHANGELOG.md) và [hướng dẫn QA](../dev/README.md). `dev/` chứa công cụ kiểm thử; các ảnh chụp QA tạm không thuộc tài sản runtime.
