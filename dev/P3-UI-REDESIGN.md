# P3 — Thiết kế lại giao diện Tu Tiên Ký

## Bố cục

Mockup là tham chiếu cho phân cấp và không khí thủy mặc. Bản game dùng các nhóm HTML tương tác. Desktop có hai cột với hồ sơ, hành trang và nhật ký bên trái, thao tác tu hành bên phải. Mobile đưa hồ sơ và hành trang lên trước, sau đó là hành động và nhật ký. Lưu, Cài đặt và Menu nằm ở đầu trang. Nút Lưu báo kết quả ghi trên máy.

- **Hồ sơ:** tách cảnh giới, tầng, tốc độ tu luyện, vòng tiến độ và ba chỉ số. Cảnh báo thọ nguyên vẫn dùng ngưỡng hiện hành.
- **Dưỡng linh:** dùng Bình Dưỡng Linh để thúc loại thảo theo cảnh giới. Hiển thị thời gian, tuổi cây và hai gốc cơ bản từ cùng dữ liệu mà hành động sử dụng. Linh dịch và cây nuôi theo thời gian trong mockup chưa có trong gameplay.
- **Đột phá:** liệt kê tu vi, đan, pháp trận và ngộ đạo khi chúng áp dụng. Tỉ lệ và cảnh báo tách khỏi nút. Quy tắc chặn nút vẫn do `canBreak()` quyết định.
- **Nhật ký:** bộ lọc Tất cả, Tiến triển, Đáng chú ý và Bất lợi dựa trên mức hiển thị đã lưu. Không suy ra ngày tháng hoặc loại sự kiện từ câu chữ cũ.
- **Hành trang và luyện đan:** giữ phẩm cấp từng viên trong túi và hộp Linh cảm trên luồng luyện đan.

## Hệ thiết kế

`css/field-guide.css` định nghĩa các token vai trò `--field-accent`, `--field-warning`, `--field-edge`, `--field-padding`, `--field-gap` và `--field-radius`, bám vào bảng màu sáng/tối của `style.css`. Dùng `.field-panel` và `.panel-heading` khi thêm nhóm hành động ở phiên bản sau. Màu ngọc cho trạng thái sẵn sàng, vàng cổ cho tiêu đề và dấu ấn, mới thêm màu cảnh báo khi có hậu quả. Nút giữ focus rõ, nhật ký dùng nhóm radio native, tùy chọn hệ thống dùng disclosure native. Dùng font trên thiết bị.

## Tranh gốc

| Tài sản | Kích thước | Byte |
| --- | ---: | ---: |
| `img/mountain-retreat.webp` | 1280×400 | 65.774 |
| `img/cultivator-portrait.webp` | 288×320 | 11.266 |
| `img/spirit-gourd.webp` | 168×168 | 2.012 |

ImageGen tích hợp tạo hai đầu ra từ prompt mô tả phong cảnh và bộ đôi nhân vật/bình. Prompt cảnh yêu cầu nơi tu trên núi với lầu bên sương, rặng thông, trăng vàng cổ, bảng mực/ngọc và một dải trung tâm an toàn để cắt đầu trang. Prompt bộ đôi yêu cầu một nhân vật áo chàm với tóc buộc ở nửa trái và bình hồ lô ngọc thắt dây đồng, có lá bên cạnh ở nửa phải. Cả hai yêu cầu tranh thủy mặc gốc, không chữ, viền, watermark hoặc UI. Pillow trong runtime Codex tách và mã hóa WebP. Ảnh ngoại du, ảnh đan và tranh tình huống hiện hành được tái sử dụng.

Kho tăng từ **1.173.856 byte** lên **1.252.908 byte**, thêm **79.052 byte**. Chỉ ba WebP tối ưu mới nằm trong game. Không có ảnh chụp kiểm thử lưu vào workspace.

## Xác minh chọn lọc

- Lượt QA căn hàng mới ghi **2 PASS** cho `P3-ALIGNMENT` và `P3-RE-DESIGN`. Tái hiện sai lệch khoảng 24 px ở 1440×900 trước khi sửa. Sau sửa, đáy Nhật ký và Đột phá lệch tối đa 1 px từ 860–1920 px, kiểm tra cả đầu game, cảnh giới có thêm nút Bế quan và sau Phi thăng. Kiểm tra kích thước trong từng nhóm nút, cuộn nhật ký bằng bàn phím và canh lề ở bố cục một cột. Kết quả cũ được ghi ở các mục bên dưới.

- `rtk proxy node dev/phase0.js --case=P3-RE-DESIGN` **PASS** sau review và các chỉnh sửa sau cùng. Chromium chạy ở 1440×900 tối, 1024×900 sáng, 360×900 tối và 320×900 sáng. Trong kiếp thử ở Luyện Khí, cụm Đột phá kết thúc ở y=889 và y=894 trên hai desktop. Mobile xếp dọc và cuộn tới các thao tác phía dưới.
- `rtk proxy node dev/phase0.js --case=P3-RE-DESIGN,CULTIVATION-UI,P3-QUALITY` ghi ba ca PASS ở lượt kiểm tra tích hợp trước các chỉnh sửa chung cuộc về bàn phím, nhật ký và lỗi ghi lưu. Các thay đổi về sau đã được chạy lại bằng ca dành riêng cho redesign.
- `rtk proxy node dev/phase0-game.js 07 replace-save` **PASS**. `rtk proxy node --test --test-name-pattern='bốn mốc|tóm tắt' dev/phase3-quality.test.js` ghi một ca phẩm cấp PASS.
- Review cục bộ đã dẫn đến kiểm tra thứ tự Tab trên mobile, thông báo chỉ dòng nhật ký mới cho trình đọc màn hình và việc ở lại game khi thao tác Menu gặp lỗi ghi. Ca Chromium đã mô phỏng lỗi ghi bằng hồ sơ cô lập.

Không chạy Full Regression QA 01–09. Thay đổi giao diện còn ở workspace local.
## Nhân vật, lời thoại và minh họa P3

Màn tạo nhân vật có hai lựa chọn Nam/Nữ, điều khiển bằng radio gốc và chạm được trên mobile. Giới tính chỉ quyết định chân dung và được lưu theo tiến trình. Màn chuyển thế mang sang lựa chọn của kiếp trước và cho chọn lại. Bản lưu cũ hoặc kiếp mới bỏ qua trường này dùng minh họa sơn thủy có sẵn. Lời mở đầu mới dùng tên nhân vật và mốc 16 tuổi. Lời mở đầu theo mẫu cũ cũng được cập nhật khi nạp bản lưu.

Đã rà phần mở đầu, lời thoại và các mô tả, lựa chọn, kết quả của sự kiện cũ và sự kiện EventEngine. Các cuộc gặp không cần định danh dùng “vị tu sĩ”, “đối phương” hoặc “người gặp nạn”. Thêm Từ bà bà, nữ kiếm tu và Tống Vân vào các vai trò chỉ điểm, đối địch và bạn đạo. Tống Vân xuất hiện nhất quán từ lần cứu giúp đến lúc kết bạn luận đạo và tìm bí cảnh. Giữ ID, điều kiện, chi phí, phần thưởng và trạng thái chuỗi hiện có.

Ảnh tạo bằng ImageGen tích hợp. Chân dung nữ lấy góc nhìn nghiêng, áo ngọc và hoa mai từ mockup, phối theo chất tranh thủy mặc của chân dung nam. Ba thẻ dùng chung lần lượt kể cảnh động phủ với bồ đoàn trống, lò đan tàn lửa và linh bảo trong hốc đá. Game tải bốn WebP mới với tổng dung lượng khoảng 170 KiB khi gặp đủ các hình.

Lượt QA này có **7 ca PASS**. Chromium chạy ba ca `P3-CHARACTER`, `P3-NARRATIVE` và `P3-RE-DESIGN`. Node chạy ba ca danh mục và chuỗi NPC, cùng ca hủy/xác nhận thay thế bản lưu. Các nguyên tắc biên tập cho P4–P8 nằm trong `ROADMAP.md`.

Lượt chỉnh chân dung sau góp ý dùng duy nhất mockup nữ làm tham chiếu cho ImageGen. Bản thay thế có góc nghiêng rõ, tóc cài hoa và trâm ngọc, áo trắng viền xanh thêu vàng, nền sơn thủy lam. WebP giữ kích thước 288 × 320 và dung lượng khoảng 25 KiB. Ca `P3-CHARACTER` chạy lại trên Chromium và PASS.

