# Tu Tiên Ký · Đối chiếu audit giao diện

Kiểm tra ngày 01/12/2026 trên cây làm việc cục bộ dựa trên `a6002b6`, bao gồm các sửa đổi P3 chưa commit. Bản audit đầu vào được đọc từ Downloads vì chưa có bản cùng tên dưới dev. Phạm vi là game chạy từ index.html bằng Chromium 159, profile tạm.

| Mức | Phát hiện | Bằng chứng và quyết định |
|---|---|---|
| P2 | Tranh kết quả hoạt động thường quá nhỏ | CSS giới hạn 96 px dù còn nhiều chỗ. Ở 390×844, thu hoạch chỉ hiện 144×96 và thám hiểm 129×96. Đã tăng kích thước theo không gian thực. |
| P2 | Ảnh chọn theo loại hoạt động làm sai diễn biến | Trước sửa, chuỗi hoa tím hiện tranh đan đã thành, cộng hưởng tinh tú hiện bảo vật, linh tuyền dưới động phủ hiện bí cảnh. Phi thăng dùng ảnh ngoại du. Đã sửa ánh xạ và cách hiển thị khi chưa có tranh. |
| P2 | Tên truy cập của lựa chọn giới tính thay đổi khi chọn | Dấu ✓ từ CSS được tính vào tên radio đã chọn. Đã tách dấu trang trí khỏi tên truy cập và thử lại bằng bàn phím qua hai kiếp. |
| P3 | Biểu tượng thay tranh có thể chiếm vùng tranh lớn của sự kiện quan trọng | Chia kiểu hiển thị biểu tượng và cảnh, cả lúc lỗi tải. Kiểm thử cả lỗi tranh chính và lỗi biểu tượng dự phòng. |
| Đạt trong mẫu | Ảnh hỏng, kéo méo, tràn ngang | Giải mã đủ 29 đường dẫn riêng của bảng IMG và nguồn sự kiện. Năm viewport đều không tràn ngang trong tám trạng thái đo. Khung cảnh ngoại du trên bảng chính dùng crop ngang có chủ đích; thẻ kết quả cho thấy toàn cảnh. |

Đã rà 17 sự kiện lựa chọn cũ và 72 sự kiện trong registry. Mỗi ánh xạ trước/sau, kích thước ảnh gốc và kết quả giải mã có trong [danh mục trước](results/local/ui-ux-audit/catalogue-avant.json) và [danh mục sau](results/local/ui-ux-audit/catalogue-apres.json). [Dữ liệu lựa chọn](results/local/ui-ux-audit/choix.json) ghi kích thước hiển thị, object-fit và lời kết thực nhận theo từng lượt trên mobile.

Tu luyện một nhịp, tự tu, dùng đan, chữa thương, bày trận, lưu và tùy chỉnh ưu tiên thay đổi chỉ số hoặc phản hồi chữ. Thu hoạch và luyện hàng loạt dùng thông báo gọn. Những lời đồn, giao dịch nhỏ và sự kiện chỉ ghi nhật ký không cần tranh riêng. Chân dung giới tính và slot lưu dùng ảnh nhân vật; save cũ thiếu giới tính dùng phong cảnh.
