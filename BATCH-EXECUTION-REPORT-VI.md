# Nghiệm thu Ngoại du và Luyện đan ×5/×10

Ngày 02/12/2026 · Nhánh `dev/v2.2.1-batch` · Checkpoint `470616c`

Phần batch đạt các ca kiểm thử mục tiêu. Chromium chạy đạt 24/24 nhóm kiểm tra trên Thanh Mặc và Huyền Mặc, ở 1024×812 và 375×812. Báo cáo kèm 13 ảnh chụp từ trình duyệt.

## Hành vi đã hoàn thiện

- **Ngoại du.** Hộp thoại hiển thị phần trăm, thời gian theo tháng, tài nguyên ròng và nhật ký từng lượt. Khi gặp cơ duyên, hộp chọn hiển thị tiến độ của lô. Sau khi xử lý, dòng tương ứng ghi lựa chọn và hậu quả. Biến cố thụ động vẫn nằm ở nhật ký chính và có thể khiến lô dừng nếu gây nguy hiểm. Người chơi chọn tiếp tục số lượt còn lại hoặc kết thúc.
- **Luyện đan.** Số mẻ trong hộp tiến độ khớp với số mẻ đã xác nhận, kể cả khi chọn ×10 mà chỉ đủ 1, 4 hoặc 7 mẻ. Tổng kết hiển thị số mẻ và tỷ lệ thành công/thất bại, số viên, số gốc dùng để luyện và tổng thời gian. Nhật ký từng mẻ ghi phẩm chất đan. Nổ lò, thiếu nguyên liệu hoặc thiếu thọ nguyên dừng lô đúng thời điểm.
- **Tiến độ và tự tu luyện.** Chế độ thường thực hiện từng lượt hoặc mẻ và có một hiệu ứng mở hộp. Giảm hiệu ứng xử lý ngay đến điểm cần quyết định hoặc đến tổng kết. Lô khóa tự tu luyện và lưu từng lượt hoặc mẻ đã thực hiện. Khi chọn dừng sớm, game giữ trạng thái tạm dừng tự tu luyện, mở tổng kết và đợi xác nhận để người chơi đọc kết quả. Phím Escape dùng cùng luồng.
- **Giao diện.** Hai ảnh concept định hướng bố cục và trạng thái. Hộp thoại dùng tranh, màu và kiểu chữ sẵn có của Tu Tiên Ký. Dòng bị gián đoạn có dấu nhấn, nhật ký tự cuộn tới dòng mới, và hai bộ chọn cao tối thiểu 44 px ở kích thước di động đã thử.

## Kết quả kiểm thử

| Kiểm tra | Kết quả thực tế |
| --- | --- |
| `node --check` cho toàn bộ `js/*.js` | 17/17 tệp hợp lệ |
| [Node mục tiêu](dev/travel-v221.test.js) | 7/7 đạt, gồm cả cơ duyên legacy và cơ duyên trong lúc luyện đan |
| Năm ca Node được điều tra | 5/5 đạt sau khi sửa, dùng bộ lọc tên ca trên ba tệp `phase3*.test.js` |
| `node --test dev/*.test.js` | 31/31 đạt, 0 lỗi, 0 bỏ qua. Trước khi sửa đạt 26/31 |
| [Chromium mục tiêu](dev/batch221-browser.py) | Chạy lại sau các sửa đổi từ bộ Node, đạt 24/24 nhóm. Mỗi tổ hợp chủ đề và kích thước đạt 6/6. Không có lỗi console hoặc page error. Mã thoát 0 |
| [Smoke trình duyệt](dev/browser-qa.py) | Chạy lại sau các sửa đổi từ bộ Node, đạt 3/3. Hồ sơ mới, hồ sơ có bản lưu và thu nhanh ở hai cảnh giới đều đạt. Không có lỗi console hoặc page error. Mã thoát 0 |
| `git -c core.whitespace=cr-at-eol diff --check` | Đạt. Giữ định dạng xuống dòng của từng tệp đang sửa |

Chromium headless **159.0.8154.6** chạy cả ×1/×5/×10 cho hai hoạt động. Kịch bản đi từ Ngoại du 4/10 qua cơ duyên đến đủ 10/10. Mẫu Luyện đan 10/10 ghi **7 thành công, 3 thất bại, 11 viên, 30 gốc và 20 tháng**. Các ca dừng sớm bằng nút hoặc Escape, nổ lò, thiếu linh thảo, cạn thọ nguyên, tử vong, khóa lô chồng và tải lại giữa lô đều đạt.

Kịch bản cũ được nêu trong handover không có trong workspace. Chromium với hồ sơ mới vào game đúng ở cả hai kích thước. Hồ sơ thử có bản lưu tái hiện việc `S.rolling` giữ `true` khi hộp xác nhận thay thế đang mở và chuyển `false` ngay sau khi xác nhận. Nguyên nhân của lần chạy lịch sử chưa thể xác minh chắc chắn. Smoke test hiện kiểm tra cả hai đường đi và xác nhận Thu nhanh nhận đúng 1 gốc Hạ phẩm mỗi lượt với thời gian theo `plantT()`.

## Điều tra năm ca Node thất bại

Tái hiện đủ năm lỗi khi bắt đầu điều tra (26/31). Cả năm lỗi đã xuất hiện trên mã checkpoint `470616c` khi dùng cùng bộ mô phỏng DOM. Cả bảy ca riêng của luồng batch đều đạt trong lần chạy cuối. Node **v26.13.1** chạy lại năm ca mục tiêu đạt **5/5** và toàn bộ suite đạt **31/31**, mã thoát 0.

| Ca kiểm thử | Nguyên nhân và phân loại | Sửa và xác nhận |
| --- | --- | --- |
| Đan cũ và phần thưởng chưa phân phẩm | Test gọi `bagRows()`, hàm đã được thay bằng `inventoryRows()` từ `90b3872`. | Chạy qua nguồn dữ liệu Túi trữ vật hiện dùng. Sau khi tải lại phải có chính xác 3 viên Cực phẩm và 2 viên chưa phân phẩm. Giữ kiểm tra thứ tự tiêu đan. |
| Danh mục túi có đan cũ và vật phẩm duy nhất | Test còn gọi `bagRows()` và chờ nhóm `material` của linh thảo. Nhóm hiện hành là `herb`. | Xác nhận đủ loại, số lượng và khả năng cộng dồn của linh thảo, đan cũ và hạt bí ẩn. Thêm kiểm tra mốc quá cảnh giới và giữ chặn nhận hạt trùng. |
| Chữa thương, trấn tâm ma và bán đan legacy | Fixture và kỳ vọng dùng `fails` làm cả bộ đếm thất bại lẫn tầng tâm ma. Mục B1 của playtest tách hai biến. Mô tả gốc của vật phẩm cũng còn ghi sai rằng đan giảm số lần thất bại. | Sửa mô tả gốc theo luật hiện hành. Test chứng minh viên đầu chữa thương, viên tiếp theo xóa một tầng `demon` và giữ nguyên `fails`. Khi hết thương và tâm ma thì đan vẫn còn trong túi. Kiểm tra bán đan vẫn giữ nguyên. |
| Cơ duyên ghi đúng lượng tu vi | Biểu thức cũ đòi chữ thường, trong khi câu nhật ký độc lập bắt đầu bằng “Tu vi”. Lượng nhận thực tế đúng 2. | Khẳng định chính xác câu “Tu vi tăng 2.” và ngưỡng cuối. Thử thêm một lượt khi đã viên mãn để kiểm tra nhật ký bỏ dòng tăng tu vi. |
| Tóm tắt lựa chọn khi viên mãn | Kỳ vọng “Tu vi đã viên mãn” thuộc mẫu gợi ý cũ. Checkpoint chỉ liệt kê hệ quả có hiệu lực. Phát hiện thêm lỗi phản hồi có sẵn trong cùng nhánh xử lý: lời kết thay thế làm mất thông tin về phần thưởng hệ số tu luyện. | Giữ gợi ý “Qua 6 tháng” ở ngưỡng và xác minh vẫn báo tăng tu vi khi còn thiếu. Ca trả 2 linh thạch khi đã viên mãn giờ ghi cả **+0,05 hệ số tu luyện** trong biên nhận và nhật ký, với tu vi giữ nguyên. |

Lượt điều tra chạy kiểm thử Node và kiểm tra cú pháp `js/event-engine.js`. Hai kịch bản Chromium đã được chạy lại trên cùng mã sau các sửa đổi ở mục này.

## Xác minh trình duyệt cuối

| Tổ hợp Chromium 159.0.8154.6 | Nhóm batch đạt |
| --- | --- |
| Thanh Mặc 1024×812 | 6/6 |
| Thanh Mặc 375×812 | 6/6 |
| Huyền Mặc 1024×812 | 6/6 |
| Huyền Mặc 375×812 | 6/6 |
| Tổng | **24/24** |

Smoke trình duyệt đạt **3/3**. Cả hai kịch bản kết thúc với mã thoát 0. Bộ ảnh bên dưới gồm 13 ảnh từ lần chạy cuối.

### Nghiệm thu thủ công trên máy local

[Mở Tu Tiên Ký tại 127.0.0.1:8220](http://127.0.0.1:8220/). Máy chủ phục vụ trực tiếp thư mục làm việc và chỉ lắng nghe trên loopback. Đã xác minh phản hồi HTTP 200, nội dung `index.html` và `js/event-engine.js` khớp với tệp trong workspace, và Chromium hiển thị màn hình tạo nhân vật với nút Thức tỉnh khả dụng.

## Ảnh chụp Chromium

| Chủ đề và kích thước | Đang chọn cơ duyên | Tạm dừng, có thể tiếp tục | Tổng kết luyện đan |
| --- | --- | --- | --- |
| Thanh Mặc 1024×812 | [Cơ duyên](art-review/v221-batch/light-1024-encounter.png) | [Tiếp tục](art-review/v221-batch/light-1024-paused.png) | [Tổng kết](art-review/v221-batch/light-1024-alchemy.png) |
| Thanh Mặc 375×812 | [Cơ duyên](art-review/v221-batch/light-375-encounter.png) | [Tiếp tục](art-review/v221-batch/light-375-paused.png) | [Tổng kết](art-review/v221-batch/light-375-alchemy.png) |
| Huyền Mặc 1024×812 | [Cơ duyên](art-review/v221-batch/dark-1024-encounter.png) | [Tiếp tục](art-review/v221-batch/dark-1024-paused.png) | [Tổng kết](art-review/v221-batch/dark-1024-alchemy.png) |
| Huyền Mặc 375×812 | [Cơ duyên](art-review/v221-batch/dark-375-encounter.png) | [Tiếp tục](art-review/v221-batch/dark-375-paused.png) | [Tổng kết](art-review/v221-batch/dark-375-alchemy.png) |

[Đang chạy lượt 1/10 · Huyền Mặc 375×812](art-review/v221-batch/dark-375-running.png)

## Giới hạn còn lại

- Khi tải lại trang, tiến độ đã lưu vẫn giữ, còn số lượt hoặc mẻ chưa thực hiện kết thúc theo thiết kế hiện tại. Nút **Tiếp tục** áp dụng trong phiên đang chơi.
- Xác minh hình ảnh dùng Chromium headless ở hai kích thước màn hình. Thiết bị thật, các trình duyệt khác và QA01–QA09 nằm ngoài lượt nghiệm thu này.

Người dùng đã xác nhận nghiệm thu thủ công đạt trên bản chạy local. Nhánh phát triển xuất phát từ checkpoint `470616c`.
