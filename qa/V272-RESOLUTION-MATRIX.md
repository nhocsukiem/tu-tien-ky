# V2.7.2 · ma trận QA-001–064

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

## QA độc lập V2.7.2: QA-046–064

Nguồn có thẩm quyền cho các mục mới: `qa/evidence/independent-v272/BUG-REPORTS.md`. Bản tổng quan ghi **2 High, 4 Medium, 13 Low** nhưng chi tiết và `BUG-SUMMARY.csv` ghi **2 High, 3 Medium, 14 Low**; mức theo chi tiết được dùng dưới đây. “PASS” chỉ cho phép thử đã thực thi trên bản local hiện tại. Ảnh gốc trong archive là bằng chứng *trước* sửa.

| ID | Phân loại | Kết quả hiện tại | Bằng chứng / phần còn thiếu |
|---|---|---|---|
| QA-046 | Khiếm khuyết quyền riêng tư; tái diễn QA-023/041 | Đã sửa, kiểm staging | Hai lựa chọn; Chromium/WebKit local sạch profile, từ chối, reload, đồng ý, rút đồng ý và cookie: `v272-remediation/consent-results.json`. Staging Chromium 390×844 xác nhận 0 GA/cookie khi từ chối, 2 request/cookie sau đồng ý, 0 cookie sau rút đồng ý |
| QA-047 | Khiếm khuyết core; tái diễn QA-003/012/032 | Đã sửa, kiểm staging | Cap 960/960 với `condition` và 6000 tháng: 4/4 Chromium/WebKit local; revision 2→2 sau 1,3 giây; refresh giữ stop reason: `v272-remediation/blocker-results.json`. Staging Chromium với fixture 959/960 xác nhận cùng kết quả; gameplay dài hơn còn cần |
| QA-048 | Khiếm khuyết accessibility của consent | Đã sửa local | Nền `inert`, bẫy Tab, không đánh thức linh căn ẩn; kiểm đường từ chối và focus trong browser; chưa dùng screen reader thật |
| QA-049 | Khiếm khuyết trình bày công tắc | Đã kiểm local | Chromium/WebKit xác nhận hình công tắc đổi theo trạng thái; `v272-remediation/safety-ui-results.json`; ảnh QA thuộc bản staging cũ |
| QA-050 | Khiếm khuyết trạng thái Linh Điền; tái diễn QA-007/031 | Đã kiểm local | Gieo hai ô, Thu nhanh ×5, ô hiện “Có thể thu hoạch” ngay trong cửa sổ; Chromium/WebKit `v272-remediation/browser-results.json` |
| QA-051 | Khiếm khuyết bản địa hóa | Đã sửa mã | `say()` dịch khóa `meridians`; sự kiện cụ thể chưa chạy browser |
| QA-052 | Khiếm khuyết nhãn; tái diễn QA-012 | Đã sửa mã | Nút mở ghi “Chọn thời hạn khi nhập quan”; cần screenshot sau sửa |
| QA-053 | Khiếm khuyết trình bày/định nghĩa tổng | Một phần | Tổng kết phân biệt tu vi do tu luyện và cơ duyên; các hiển thị làm tròn khác còn mở |
| QA-054 | Khuyến nghị UX mobile | Đã sửa mã | Nút sticky hiện thời hạn; responsive 320×568 cần kiểm sau sửa |
| QA-055 | Khuyến nghị thông tin rủi ro | Đã kiểm local | Ngoại du chính mô tả thưởng/rủi ro ngẫu nhiên và thời gian tối thiểu; Chromium/WebKit `safety-ui-results.json` |
| QA-056 | Khiếm khuyết thông tin rủi ro | Đã sửa mã | Xem trước nổ lò nói rõ thương nhẹ/tốc độ; browser tương tác còn mở |
| QA-057 | Khiếm khuyết thuật ngữ/thời gian | Một phần | `fmtT` dùng năm + tháng với giá trị >=12; tên Đan đột phá/Trúc Cơ Đan chưa hợp nhất |
| QA-058 | Khiếm khuyết diễn biến sự kiện | Đã kiểm local | Chromium/WebKit: chọn sự kiện, tạm dừng, tiếp tục, lịch sử và refresh; `v272-remediation/event-results.json` |
| QA-059 | Khuyến nghị UX đột phá | Đã kiểm local | Chromium/WebKit: thành công fixture hiện cảnh giới mới trong vùng phản hồi; `v272-remediation/browser-results.json` |
| QA-060 | Khuyến nghị nhật ký | Một phần | Thu nhanh có một dòng nhóm trong Node; kết quả luyện đan giảm hiệu ứng bỏ dòng lặp; các biến cố khác cần soát |
| QA-061 | Khiếm khuyết accessibility được báo cáo | Đã kiểm inert, giới hạn | Chromium/WebKit xác nhận `main.inert` khi Nhật ký/Cài đặt; chưa kiểm screen reader thật hoặc mọi modal |
| QA-062 | Khiếm khuyết chân dung | Đã kiểm local | Fallback trung tính thống nhất trong Chromium/WebKit `safety-ui-results.json` |
| QA-063 | Khiếm khuyết validation | Đã kiểm local | Chromium/WebKit: tên toàn dấu cách có `aria-invalid`, thông báo và nút bị khóa |
| QA-064 | Khiếm khuyết phản hồi import | Đã sửa mã | Tách JSON hỏng, schema tương lai, tên sai, cấu trúc sai; fixture UI cần kiểm |

Các trạng thái QA-001–045 phía trên là lịch sử với các giới hạn đã ghi, không tự động chuyển thành PASS của candidate mới. Các mục một phần/chưa kiểm browser chưa được xem là đóng.
