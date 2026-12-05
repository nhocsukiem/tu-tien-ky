# Hồi quy giao diện · 01/12/2026

**Môi trường.** Chromium 159.0.8154.6, Playwright, profile và save thử riêng. Game chạy từ file local. Font Google được chặn bằng stylesheet trống để kết quả phản ánh chế độ offline. Không chạy Full QA 01–09.

| Phép kiểm mới thực chạy | Kết quả |
|---|---|
| 1920×1080, 1440×900, 1280×800, 768×1024, 390×844 | Mỗi kích thước có ảnh nhập đạo, tu hành, túi, dưỡng linh, bế quan, thám hiểm, luyện đan và bí cảnh ở cả hai bản. 40/40 trạng thái sau sửa không tràn ngang. |
| So sánh ảnh | 40 cặp cùng kích thước. 16 cặp giống từng pixel, 24 cặp có sai khác. Bốn hoạt động có tranh kết quả lớn hơn ở cả năm kích thước. Sai khác pixel nhỏ ngoài các hoạt động đó chưa đủ để kết luận lỗi. |
| Toàn bộ danh mục sự kiện | 17 sự kiện cũ + 72 sự kiện registry, 198 lựa chọn riêng biệt. 307 lượt click DOM trong Chromium trên fixture mobile, mọi lượt đều giải quyết sự kiện đang chờ. Thử hai đầu xác suất ở lựa chọn registry có chance và ba giá trị gieo ở lựa chọn cũ. |
| 14 ca có tên trong phase0-browser.py | Đạt sau khi sửa và chạy lại từng ca bị ảnh hưởng. Gồm desktop, mobile, save-visibility, save-reopen, image-fallback, breakthrough, result-crop, phase3-art, stability-actions, stability-layout, stability-controls, stability-ascension, character-portrait, phase3-quality. |
| Nút phụ và chức năng mở khóa | Đã bấm bế quan dài, bày trận, chữa thương, tự ngộ, tham ngộ tàn quyển, hai đan phương bổ sung, lưu, về menu, đột phá thất bại. Có cặp ảnh ngay trước/sau bấm cho cả mười thao tác. Kiểm thêm lọc/sắp xếp túi, dùng Hồi Thương Đan, hai nút đóng, lọc nhật ký, liên kết di động và cài đặt. |
| phase3-stability.test.js | 8/8 đạt. |
| test-legacy-events.js | 21 đạt, 3 lỗi. Trong 864 trạng thái, 25.104 lượt chọn hợp lệ hoàn tất kiểm tra hành vi. Ba lỗi thuộc phép đối chiếu nguyên văn/băm mã sự kiện với legacy-snapshot.json, lần lượt cho 17 sự kiện lựa chọn, 9 ngoại du và 7 thụ động. Các định nghĩa cũ này đã có sửa đổi P3 từ trước đợt audit giao diện. Giữ golden để chủ dự án đối chiếu trước khi chốt chuẩn mới. |

**Bằng chứng.** [Ảnh theo hoạt động](results/local/ui-ux-audit/) gồm 100 JPEG, khoảng 5,45 MiB. Tên avant/apres trong tám thư mục hoạt động tiếng Việt là trước/sau sửa. Trong mười thư mục theo ID nút, truoc-bam/apres là trước/sau thao tác trên bản đã sửa. Có [số đo trước](results/local/ui-ux-audit/mesures-avant.json), [số đo sau](results/local/ui-ux-audit/mesures-apres.json), [vùng pixel khác biệt](results/local/ui-ux-audit/comparaison.json) và [nhật ký lựa chọn](results/local/ui-ux-audit/choix.json).

**Giới hạn.** Fixture mở khóa cảnh giới và chuỗi truyện để kiểm qua renderer, không mô phỏng toàn bộ thời gian chơi tự nhiên. Ma trận lựa chọn được thực hiện ở 390×844; tám trạng thái đại diện mới được chụp đủ năm kích thước. Các ca lựa chọn kiểm đóng sự kiện và lưu lời kết; chúng không chứng minh phân bố RNG dài hạn. Chưa thử Safari/iOS, điện thoại vật lý, trình đọc màn hình thật hay phiên bản triển khai. Ba tranh mới là brief chờ sản xuất. Ưu tiên đối chiếu ba sai biệt golden trước nghiệm thu phát hành.
