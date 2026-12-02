# Linh Dược · Ghi chú phát hành V2.2.0

## Cách chơi và dữ liệu

Từ Dưỡng linh, mở **Vào Linh Điền**. Mỗi kiếp khởi đầu với hai hạt Thanh Nguyên Thảo, hai ô đất và sáu linh dịch. Vườn thuộc về nhân vật của kiếp hiện tại. Hạt cổ bắt đầu ở 25% chu kỳ. Hạt nhiệm vụ bí ẩn vẫn thuộc chuỗi sự kiện riêng.

| Thông số | Quy tắc |
|---|---|
| Ô đất | 2 + phần nguyên của chỉ số cảnh giới / 2, tối đa 6 |
| Thời gian trưởng thành | 6–84 tháng tùy loài. Sau khi trưởng thành có thể chờ tới ba chu kỳ |
| Bình | Sức chứa 24 + 12 × chỉ số cảnh giới, tích 0,5 dịch mỗi tháng trong game |
| Tưới | Tốn 4 + chỉ số cảnh giới yêu cầu của loài, thúc nhanh một phần ba chu kỳ cơ bản làm tròn lên |
| Niên đại khi thu | 100, 500 hoặc 1.000 nhân với (1 + chỉ số cảnh giới yêu cầu), theo số chu kỳ hoàn tất |
| Dược lực | Làm tròn căn bậc hai của niên đại × (1 + 0,35 × bậc phẩm) × hệ số biến dị × 10. Hệ số thông thường là 1, biến dị là 1,6 |
| Phẩm chất | Bốn bậc. Mỗi lượt chăm có hiệu lực cộng 0,07 vào lần gieo phẩm, tối đa ba lượt. Mỗi chu kỳ chờ thêm cộng 0,06 |
| Biến dị khi thu | 1,5% cơ bản, cộng 1,5 điểm phần trăm mỗi lượt chăm có hiệu lực và 1 điểm mỗi chu kỳ chờ thêm |

Thời gian chỉ tiến qua hoạt động trong game. Cơ duyên thương nhân, hang động, linh tuyền và thám hiểm dùng bộ máy sự kiện hiện tại. Kho lưu các lô có cùng loài, niên đại, phẩm và trạng thái biến dị. Số linh thảo chung trong save cũ và tổng điểm phẩm chất được giữ riêng với thông tin định danh. Luyện đan tiêu phần chung trước, sau đó tiêu từng lô theo thứ tự nhập.

## Tư liệu hình ảnh

Tám ảnh thảo dược có kích thước 224 × 224, dùng WebP với alpha. Các khu vực ruộng, hạt giống, thông tin loài và kho cùng đọc trường art của loài. Bình dùng lại gourd.webp, hạt ở giai đoạn đầu dùng lại mysterySeed.png. ImageGen tạo một tấm tám mẫu thực vật và một phong cảnh. Pillow tách từng loài, xử lý nền và mã hóa WebP. Game chỉ tải tệp sản xuất cục bộ.

| Tệp trong img/linh-duoc | Loài | Byte |
|---|---|---:|
| thanh-nguyen.webp | Thanh Nguyên Thảo | 27.020 |
| hoa-linh-chi.webp | Hỏa Linh Chi | 23.912 |
| bang-tam.webp | Băng Tâm Thảo | 33.976 |
| tu-linh.webp | Tử Linh Hoa | 24.136 |
| ngoc-sam.webp | Ngọc Linh Sâm | 29.438 |
| kim-quang.webp | Kim Quang Thảo | 27.794 |
| huyen-tam.webp | Huyền Tâm Liên | 26.102 |
| thien-huong.webp | Thiên Hương Thảo | 25.628 |
| garden.webp | Phong cảnh tiêu đề | 202.954 |

## Kết quả kiểm thử local

- 71 bài kiểm tra Node đạt, gồm bốn ca bổ sung về migration, lô vật phẩm, giới hạn tăng trưởng và save bất thường.
- Mô phỏng 10 seed cố định, 12 kiếp mỗi seed, tổng cộng 120 kiếp với năm chiến lược. Có 59 kiếp đạt chỉ số cảnh giới 9. Ghi nhận 9.238 lần giải quyết sự kiện, 1.048 lượt thu hoạch, 38 lần biến dị và 123 lượt gieo hạt cổ. Đã thu đủ tám loài và bốn bậc phẩm chất. Đây là số liệu của các chính sách mô phỏng, không phải dự đoán xác suất phi thăng của người chơi.
- Lượng dịch quan sát từ 1,5 tới 120. Khi lấy mẫu mỗi 37 bước, phần vườn trong JSON dài tối đa 384 ký tự. Đây là kích thước quan sát của riêng vườn; người chơi tích nhiều lô có thể dùng nhiều bộ nhớ hơn.
- Hồi quy trình duyệt kiểm tra khởi tạo, bố cục 375/768/1024 px, thọ nguyên, giảm hiệu ứng, luyện đan, khám phá, túi đồ, khôi phục chuỗi sau tải lại và chế độ sự kiện cũ. Test bổ sung mở cả bốn thẻ ở desktop tối và mobile sáng, giải mã cả tám ảnh, kiểm tra thao tác và Escape. Ảnh thực tế lưu tại art-review/linh-duoc.
- Hạ tầng đã dùng gồm Find Skills, ImageGen, game-playtest, agent-browser, Node VM và Pillow. Tại lần thử ban đầu, lượt đánh giá độc lập chưa hoàn tất. Kết quả nghiệm thu tiếp theo được ghi bên dưới. Chưa tìm thấy bản chạy mang tên QA01–QA09 để xác nhận tương đương với bộ hồi quy local. Chưa có đo FPS hoặc độ trễ trên điện thoại vật lý.

| Cảnh giới | Lần thám hiểm kích hoạt sự kiện | Linh thạch tăng | Linh thảo tăng |
|---|---:|---:|---:|
| Luyện Khí | 292 | 365 | 1.115 |
| Trúc Cơ | 803 | 735 | 1.593 |
| Kết Đan | 635 | 1.174 | 1.801 |
| Nguyên Anh | 819 | 1.686 | 2.229 |
| Hóa Thần | 856 | 2.667 | 3.081 |
| Luyện Hư | 867 | 2.712 | 2.843 |
| Hợp Thể | 978 | 4.288 | 3.440 |
| Đại Thừa | 1.052 | 4.392 | 3.300 |
| Độ Kiếp | 1.122 | 6.625 | 3.747 |

Cột tài nguyên cộng các chênh lệch dương theo bước của toàn bộ hoạt động, gồm cả thu hoạch. Không thể suy ra tỷ lệ rơi đồ của riêng thám hiểm từ bảng này.

## Lộ trình và giới hạn

- V2.2.0 đã tích hợp vườn, kho, hạt và bình. Đợt nghiệm thu cuối dùng kiểm thử có mục tiêu theo phạm vi được duyệt.
- Nguồn linh thảo chung từ thao tác thúc nhanh kế thừa vẫn dùng số lượng và điểm phẩm tổng hợp. Linh Điền và thu hái hoang dã có định danh lưu chi tiết theo lô.
- V2.3.0 Đan Đạo có thể sử dụng định danh, thuộc tính và dược lực của từng lô khi mở công thức chọn nguyên liệu. Độc tính, kháng dược và cấp luyện đan sư dành cho giai đoạn sau.


## Nghiệm thu cuối · 02/12/2026

**Kết luận:** đạt nghiệm thu chức năng V2.2.0 trên trình duyệt local. Ba lượt đánh giá độc lập đã đối chiếu kinh tế, kiến trúc lưu trữ và giao diện. Bộ chín nhóm QA không thuộc phạm vi đợt này.

### Kinh tế và vòng chơi

| Tình huống | Thu nhanh | Linh Điền |
|---|---:|---:|
| Luyện Khí | 2 gốc / 0,25 tháng hoạt động | 2 ô Thanh Nguyên cho 2 gốc / 6 tháng trong game |
| Độ Kiếp | 2 gốc / 64 tháng hoạt động | 6 ô Thiên Hương cho 6 gốc / 84 tháng trong game |

Ước tính ruộng giả định đủ hạt, gieo lại ngay, thu khi vừa trưởng thành và không tưới. Ruộng lớn trong lúc nhân vật bế quan hoặc đi thám hiểm. Thu nhanh tiêu thời gian của chính hành động đó. Đầu game, thu nhanh giải quyết nhu cầu nguyên liệu tức thời; về cuối game, ruộng tận dụng những tháng bế quan dài. Nút ngoài màn chơi đã đổi thành **Thu nhanh linh thảo**, hiển thị sản lượng và thời gian theo cảnh giới.

Mô phỏng 120 kiếp ở phần trên là dữ liệu trước bản sửa cuối. Các số 59 lần đạt cảnh giới cuối, 1.048 lượt thu hoạch và 38 lượt biến dị được dùng làm mốc so sánh. Chưa đo lại phân bố toàn chiến dịch sau khi sửa xác suất mẻ đan có kho pha trộn.

### Phát hiện và kiểm thử mới

| Nhóm | Thay đổi và bằng chứng |
|---|---|
| Hạt giống | Đồng bộ ID do danh mục công bố với ID dùng để gieo. Hang động trước đây chỉ chọn loài cuối trong cùng bậc. Hạt cổ Băng Tâm và Tử Linh hiện đều có thể nhận ở Kết Đan. Kiểm thử cả 16 đường hạt thường/cổ của tám loài. |
| Chăm và thu | Hiển thị đúng phần tăng trưởng còn lại khi gần trần. Kiểm tra thêm 100.000 tháng vẫn giữ giới hạn dịch và tăng trưởng. Không thể tưới cây đã đạt trần hoặc hái hai lần. Bao phủ bốn bậc phẩm × hai trạng thái biến dị, tuổi thuốc và công thức dược lực. |
| Nguyên liệu luyện đan | Xem trước và xử lý mẻ dựa trên phẩm của nguyên liệu thực sự tiêu. Với ba gốc bậc 0 và ba gốc bậc 3, khi giữ nguyên kinh nghiệm và điều kiện, xác suất cơ sở lần lượt là 39% và 57%. Kho chỉ có nguyên liệu chung tiếp tục dùng điểm trung bình đã lưu. |
| Bản lưu | Bản mới hơn hoặc JSON hỏng từng có thể bị ghi đè khi rời menu. Giờ game báo bản lưu chưa đọc được và chỉ cho thay thế sau xác nhận. Kiểm tra rời trang, hủy, thay thế và mua hạt rồi tải lại. |
| Cơ duyên | Kiểm tra thiếu/đủ linh thạch ở thương nhân, thanh toán một lần, hai kết quả hang động và lấy dịch từ linh tuyền khi gần đầy. |
| UI và khả năng tiếp cận | Nút tưới hiển thị đúng mức tăng còn lại; khi đạt trần, bảng chi tiết giải thích trạng thái cây. Sau bỏ qua, hiệu ứng kết thúc hoặc bật giảm hiệu ứng, tiêu điểm trở về ô trồng. Ảnh chụp dùng phiên trình duyệt kiểm thử riêng. |
| Kho lớn | Hiển thị 24 thẻ đầu tiên theo từng lượt. Đã xác minh đủ 192 lô vẫn truy cập được và bộ lọc cập nhật đúng. |

Đợt này có 4 ca kinh tế, 3 ca tích hợp cơ duyên và 2 ca lưu/khôi phục mới đều đạt. Kiểm tra bằng trình duyệt còn xác nhận một lần thu nhanh cho 2 gốc, trôi 0,25 tháng và ruộng vẫn trống. Kết quả 71 bài kiểm tra trước đó là bằng chứng nền.

### Hiệu năng, ảnh và giới hạn

Đo bằng Chromium headless 151 trên Windows, khung nhìn 1264 × 569, ảnh đã nạp. Mỗi phép đo thực hiện 31 lần. Hai bộ dữ liệu có cùng 192 lô khác nhau.

| Chỉ số | 192 gốc | 1.920.000 gốc |
|---|---:|---:|
| Phần vườn, JSON UTF-8 | 10.402 byte | 11.170 byte |
| Lưu / đọc, p95 | 1,7 / 4,5 ms | 0,9 / 0,8 ms |
| Dựng và tính bố cục kho, p95 trước → sau | 75,7 → 28,5 ms | 107,1 → 13,9 ms |

Số lô và thuộc tính khác nhau quyết định phần lớn kích thước bản lưu. Phép đo giao diện không bao gồm GPU paint; thời gian từng lượt thay đổi theo tải máy. Chưa đo FPS trên điện thoại vật lý hoặc đánh giá độ thú vị bằng một nhóm người chơi.

Đã kiểm tra tám ảnh RGBA 224 × 224 có alpha từ 0 đến 255. Tám ảnh và phong cảnh dùng tổng cộng 420.960 byte. Đợt nghiệm thu dùng lại toàn bộ bộ ảnh.
