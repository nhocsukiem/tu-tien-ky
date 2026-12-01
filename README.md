# Tu Tiên Ký

Tu Tiên Ký là game tu tiên một người chơi trên trình duyệt. Mỗi kiếp bắt đầu với một linh căn, một thể chất và thọ nguyên hữu hạn. Bế quan có thể giúp nhân vật tiến gần tới đột phá, nhưng một năm trong động phủ cũng là một năm tuổi đời. Khi thọ nguyên sắp cạn, tìm đan dược hay chuẩn bị cho kiếp sau đều là những lựa chọn đáng cân nhắc.

**Phiên bản v2.1.1 · Thanh Mặc & Huyền Mặc UI Update** · [Lịch sử cập nhật](CHANGELOG.md)

## Bắt đầu chơi

1. Tải và giải nén dự án, hoặc clone kho mã về máy. Giữ nguyên các thư mục `css/`, `js/` và `img/` cạnh [index.html](index.html).
2. Mở `index.html` bằng trình duyệt. Game chạy trực tiếp, không cần cài gói phụ thuộc hay khởi động máy chủ.
3. Nhập danh xưng, chọn chân dung nếu muốn, rồi nhấn **Thức tỉnh linh căn**. Xem linh căn, thể chất và tốc độ tu luyện trước khi chọn **Bắt đầu tu tiên**.
4. Nếu đã có nhân vật, chọn **Tiếp tục** trên thẻ bản lưu để trở về kiếp đang chơi. Bắt đầu nhân vật mới sẽ yêu cầu xác nhận trước khi thay bản lưu hiện tại.

## Một kiếp tu hành

| Hoạt động | Khi nào nên dùng |
| --- | --- |
| **Tu luyện và bế quan** | Tích lũy tu vi để chuẩn bị đột phá. Theo dõi cả vòng tu vi và số năm thọ nguyên còn lại trước khi bế quan dài ngày. |
| **Thám hiểm** | Dành ba tháng ngoại du để tìm tài nguyên hoặc gặp cơ duyên. Khi sự kiện chờ lựa chọn, bạn có thể đọc kỹ chi phí, phần thưởng và rủi ro trước khi quyết định. |
| **Dưỡng linh và luyện đan** | Dùng Bình Dưỡng Linh thúc linh thảo, rồi dùng linh thảo làm nguyên liệu luyện đan. Mở **Túi trữ vật** để xem số lượng, phẩm chất và công dụng của từng món. |
| **Đột phá cảnh giới** | Xem điều kiện còn thiếu và tỉ lệ thành công trong bảng **Đột phá cảnh giới**. Cân nhắc chữa thương và bày Hộ Pháp Trận trước khi thử. |
| **Chuyển sinh** | Khi một kiếp kết thúc, đạo duyên tích lũy giúp tăng tốc độ tu luyện cho kiếp sau. |

**Đọc thẻ Thọ nguyên:** `20 / 120` nghĩa là nhân vật 20 tuổi và có giới hạn 120 tuổi. Thời gian dùng cho hành động đã được tính khi sự kiện xuất hiện. Riêng thời gian bạn đọc hộp lựa chọn không làm nhân vật già đi.

## Lưu tiến độ và giao diện

Game lưu tiến độ vào `localStorage` của trình duyệt. Dùng nút **Lưu** trước khi thoát. Lần sau, mở game bằng cùng trình duyệt, hồ sơ và đường dẫn để tiếp tục. Xóa dữ liệu trang có thể làm mất bản lưu.

Trong **Cài đặt**, chọn **Thanh Mặc** cho nền giấy sáng hoặc **Huyền Mặc** cho nền mực tối. Bật **Giảm hiệu ứng** nếu muốn rút ngắn hoạt cảnh. **Nhật ký tu hành** cho phép lọc lại các biến cố, còn **Túi trữ vật** cho phép lọc theo loại đang sở hữu và sắp xếp theo tên hoặc số lượng.

## Dành cho người phát triển

Dự án dùng HTML, CSS và JavaScript thuần. Các script được nạp theo thứ tự khai báo trong `index.html`.

| Muốn chỉnh | Bắt đầu từ |
| --- | --- |
| Cảnh giới, nhân vật và vòng lặp thời gian | [character.js](js/character.js), [game.js](js/game.js) |
| Điều kiện, lựa chọn, kết quả và chuỗi sự kiện | [event-engine.js](js/event-engine.js), [events-v2.js](js/events-v2.js). Sự kiện đời đầu nằm trong [events.js](js/events.js). |
| Hành trang, túi trữ vật và phẩm chất đan | [inventory.js](js/inventory.js), [bag.js](js/bag.js), [alchemy.js](js/alchemy.js) |
| Ảnh minh họa, biểu tượng và hộp kết quả | [assets.js](js/assets.js), [fx.js](js/fx.js), [field-guide.css](css/field-guide.css) |

Khi thêm sự kiện, đăng ký định nghĩa cùng ID ổn định, điều kiện và lựa chọn trong bộ máy sự kiện. Có thể dùng trường `img` để chọn tranh riêng và `presentation` để chọn cỡ hộp (`standard`, `significant`, `major`). Nếu bỏ qua hai trường này, giao diện tự chọn cách trình bày từ dữ liệu sự kiện.

**Tác giả:** nhocsukiem · **Góp ý:** Trinh Dat
