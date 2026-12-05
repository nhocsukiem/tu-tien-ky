# Kết quả cải thiện giao diện P3

| Tệp | Thay đổi | Kiểm chứng |
|---|---|---|
| css/field-guide.css | Hình kết quả thường được dùng tối đa 32% chiều cao màn hình và 245 px. Ảnh giữ tỷ lệ tự nhiên. Dấu chọn trang trí vẫn hiển thị. | Ở 390×844, tranh thu hoạch tăng từ 144×96 lên 336×224. Nút Tiếp tục vẫn nằm trong khung hình. |
| js/events-v2.js, js/assets.js | Chín khai báo hình theo nội dung cụ thể. Hạt giống và hoa tím theo đúng giai đoạn, tàn quyển đi với truyền thừa, bí cảnh đi với lời dẫn của Tống Vân. Cơ duyên chưa có tranh dùng biểu tượng. | Duyệt toàn bộ 89 sự kiện; từng lựa chọn và nhật ký nằm trong ma trận. |
| js/game.js, css/field-guide.css | Renderer phân biệt biểu tượng với tranh, cập nhật trạng thái khi ảnh lỗi. | Chromium thử lỗi một và hai tầng; lựa chọn vẫn thao tác được. |
| js/fx.js | Phi thăng trình bày lời kết và tổng kết hành trình. Xóa nguồn ảnh cũ khi kết quả chưa có tranh riêng. | Ca phi thăng, tải lại và chuyển kiếp đạt. |
| dev/phase0-browser.py, dev/test-legacy-events.js | Đồng bộ bộ thử với thẻ chi tiết túi, hình ngọc 152 px, chân dung hiện hành, tiêu đề tách khỏi mô tả và biểu tượng sự kiện. | Kết quả chi tiết và ba sai biệt golden nằm trong báo cáo hồi quy. |

Bố cục màn chính và bộ hình nhập đạo được giữ nguyên. Thay đổi sản phẩm chỉ liên quan đến trình bày; không đổi bảng xác suất, công thức, định dạng save hay thêm tài nguyên tải về. Bằng chứng nằm trong [thư mục hoạt động](results/local/ui-ux-audit/).
