# V2.7.2 · ma trận QA-001–045

Nguồn: `Tham-Uyen-V2.7.1-QA-Evidence.zip`, `BAO-CAO-RETEST-V2.7.1.md`, ma trận CSV và ảnh do QA độc lập cung cấp. “Đã kiểm” chỉ áp dụng cho hành vi thực sự chạy lại trên bản local V2.7.2. Các phát hiện V2.7.1 đã đóng trước đây vẫn cần smoke trên Preview mới.

| ID | Kết luận V2.7.2 | Bằng chứng / giới hạn |
|---|---|---|
| QA-001 | Đã sửa từ V2.7.1; bố cục tinh gọn thêm | `#scAdvanced`; ảnh `v272-local/*breakthrough*` |
| QA-002 | Đã sửa từ V2.7.1 | Bài test đột phá; ảnh trạng thái đủ đan và thiếu đan |
| QA-003 | Đã sửa nhãn tiến độ | `js/seclusion-ui.js`; chưa kiểm mọi cảnh giới bằng trình duyệt |
| QA-004 | Đã sửa từ V2.7.1 | Hồi quy cửa sổ phụ trong bộ Node cũ |
| QA-005 | Đã sửa từ V2.7.1 | Hồi quy chống nhấp lặp trong bộ Node cũ |
| QA-006 | Đã sửa từ V2.7.1 | Hồi quy lưu trạng thái tạm dừng trong bộ Node cũ |
| QA-007 | Đã kiểm | Thu hái một lần/lô trong Linh Điền bằng Chromium và WebKit |
| QA-008 | Đã kiểm trong phạm vi Linh Điền | Tự tu luyện dừng; thao tác chủ động vẫn tăng tháng |
| QA-009 | Đã sửa từ V2.7.1 | Định dạng tốc độ chung; chưa soát mọi cảnh giới |
| QA-010 | Đã sửa từ V2.7.1 | Định dạng tháng trong nhật ký |
| QA-011 | Đã kiểm | Lỗi thời hạn tùy chỉnh hiển thị ngay dưới ô nhập, có `aria-invalid` |
| QA-012 | Đã sửa từ V2.7.1 | Nhãn điều kiện dừng; chưa chạy lại riêng trên Preview |
| QA-013 | Đã sửa từ V2.7.1 | Cảnh báo tu vi đầy; chưa chạy lại riêng trên Preview |
| QA-014 | Đã sửa từ V2.7.1 | Nhãn chỉ số; chưa kiểm toàn bộ trạng thái |
| QA-015 | Đã sửa từ V2.7.1 | Câu trạng thái tùy ngữ cảnh |
| QA-016 | Không tái hiện trên mã V2.7.1 | Hai nơi đều dùng ngưỡng kháng tính `/80`; không đổi luật |
| QA-017 | Đã sửa từ V2.7.1; bổ sung phản hồi | `quickHarvestStatus`, `quickAlchemyStatus`; alchemy lô Node PASS |
| QA-018 | Đã sửa từ V2.7.1 | Hồi quy kết quả sự kiện trong bộ Node cũ |
| QA-019 | Nội dung ngữ cảnh đã sửa; cân bằng chưa xác nhận | Không đổi tần suất sự kiện khi chưa có mô phỏng đủ mạnh |
| QA-020 | Đã sửa câu chữ từ V2.7.1 | Mức tăng nhỏ được diễn đạt rõ hơn |
| QA-021 | Một phần | Các câu được trích đã sửa; chưa kiểm toàn bộ văn bản và định dạng |
| QA-022 | Đã kiểm header Production (đọc) | CSP, XFO, nosniff, Referrer, Permissions, HSTS hiện có; Preview cần kiểm riêng |
| QA-023 | Điều chỉnh theo chủ dự án | Màn mở đầu chỉ còn Đồng ý; trạng thái mặc định vẫn tắt trước khi chọn. Tiêu chí cũ “từ chối vẫn chơi được” không còn đáp ứng; Tắt thống kê còn trong Cài đặt |
| QA-024 | Đã kiểm bằng Node | Import fixtures, sao lưu và phục hồi có kiểm tra xung đột; UI Preview cần smoke |
| QA-025 | Đã sửa từ V2.7.1 | Chọn phẩm đan; pill consumption V2.7.2 test PASS |
| QA-026 | Đã sửa | Trạng thái menu nói rõ chưa có nhân vật có thể tiếp tục; chặn lưu nháp ban đầu |
| QA-027 | Đã sửa từ V2.7.1 | Luồng nhường quyền lưu nhiều tab trong bộ test cũ |
| QA-028 | Đã kiểm responsive | Chromium/WebKit thao tác Bế quan ở đủ tám kích thước cục bộ; hai biên 320×568 và 1920×1080 cũng PASS trên HTTPS omega; chưa kiểm thiết bị vật lý |
| QA-029 | Hành vi dự định | Phụ phẩm sự kiện riêng với công thức đang luyện; câu chữ đã rõ hơn |
| QA-030 | Chưa tái hiện | Lưu chân dung đã có hồi quy; không đổi luật |
| QA-031 | Đã kiểm | Thu hái một lần và 5 lần, tháng/tài nguyên/nhật ký/phản hồi đúng; ảnh trước/sau |
| QA-032 | Đã kiểm | Chuẩn bị đủ 3 tháng khi tu vi đầy; Node + Chromium/WebKit |
| QA-033 | Đã kiểm | Thiếu Trúc Cơ Đan khóa hành động, ẩn xác suất có thể thực hiện; không tiêu hao lần thử |
| QA-034 | Đã kiểm cục bộ | Ảnh `chromium-consent-light.png` cho nút Đồng ý dễ đọc trên giao diện sáng |
| QA-035 | Đã kiểm | 7 fixture nhập; tên dài, schema tương lai và khóa nguy hiểm bị chặn/lọc |
| QA-036 | Đã kiểm | Tổng kết tính thêm đan đột phá; test Node |
| QA-037 | Đã sửa, kiểm mã | Ghi rõ căn cơ hiện tại và dự kiến; chưa chạy mọi phẩm cấp |
| QA-038 | Không đổi ngưỡng hoặc hồi cảnh giới | Hiển thị phần thiếu khi tu vi tụt dưới mốc tầng hiện tại; cần gameplay dài hạn |
| QA-039 | Đã sửa, kiểm CSS | Tên nhân vật dài có thể xuống dòng; chưa kiểm mọi kích thước |
| QA-040 | Đã sửa, kiểm mã | Lời mở đầu dùng hệ số tu luyện thực tế |
| QA-041 | Đã kiểm | Chromium/WebKit trên HTTPS omega đặt cookie `_ga`, rút đồng ý rồi xác nhận cookie biến mất; kiểm luồng đồng ý trước đó bằng hostname giả lập |
| QA-042 | Đã sửa, kiểm mã | Gợi ý khi tạm dừng phản ánh trạng thái thực |
| QA-043 | Một phần | Định dạng tháng/số ở các điểm báo cáo; chưa hoàn tất toàn bộ văn bản |
| QA-044 | Một phần đã kiểm | Ảnh Bế quan giao diện sáng; chưa kiểm toàn bộ màn hình |
| QA-045 | Đã kiểm | Lỗi thời hạn đặt sát ô nhập, `aria-invalid`; Chromium/WebKit |

PASS Node/browser ở đây là local. Không có xác nhận thiết bị vật lý hoặc trình đọc màn hình. Các mục “một phần”, “cần kiểm” không được xem là đã đóng hoàn toàn.
