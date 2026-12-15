# Thâm Uyên

Thâm Uyên là game tu tiên một người chơi trên trình duyệt. Mỗi kiếp bắt đầu với một linh căn, một thể chất và thọ nguyên hữu hạn. Bế quan có thể giúp nhân vật tiến gần tới đột phá, nhưng một năm trong động phủ cũng là một năm tuổi đời. Khi thọ nguyên sắp cạn, tìm đan dược hay chuẩn bị cho kiếp sau đều là những lựa chọn đáng cân nhắc.

**V2.4.2 · Gameplay Balance** · [Lịch sử cập nhật](CHANGELOG.md) · [Tài liệu](docs/README.md) · [Release notes](docs/releases/V2.4.2.md) · [Nghiệm thu V2.4.2](docs/releases/V2.4.2-ACCEPTANCE.md)

Ở ba mốc Trúc Cơ, Kim Đan và Nguyên Anh, khung **Chuẩn bị Đạo Cơ** cho phép tinh luyện, nén tu vi, cường hóa kinh mạch và ổn định nền móng khi đủ 75% tu vi. Phẩm dự kiến chỉ được nhận nếu đột phá thành công; tỉ lệ thành công hiển thị riêng. Hai cơ duyên Ngoại du và Bế quan có thể hỗ trợ chuẩn bị. [Luật Đạo Cơ](docs/gameplay/DAO-CO.md).

Trong bảng **Đan Đạo**, chọn đan phương để xem nguyên liệu còn thiếu, thời gian, xác suất và phân bố phẩm. Đan Phòng đặt lò đan ở trung tâm; hoạt cảnh luyện chế hiển thị theo kết quả thành đan, thất bại hoặc nổ lò thực tế. Có thể bật **Giảm hiệu ứng** trong Cài đặt để nhận kết quả ngay và dùng ảnh tĩnh trong Đan Phòng. Tĩnh tọa hoặc dùng Thanh Độc Đan để xử lý đan độc. [Quy tắc Đan Đạo](docs/gameplay/DAN-DAO.md) · [Nghiệm thu V2.3.0](docs/releases/V2.3.0.md).

## Bắt đầu chơi

1. Tải và giải nén dự án, hoặc clone kho mã về máy. Giữ nguyên các thư mục `css/`, `js/` và `img/` cạnh [index.html](index.html).
2. Mở `index.html` bằng trình duyệt. Game chạy trực tiếp, không cần cài gói phụ thuộc hay khởi động máy chủ.
3. Nhập danh xưng, chọn chân dung nếu muốn, rồi nhấn **Thức tỉnh linh căn**. Xem linh căn, thể chất và tốc độ tu luyện trước khi chọn **Bắt đầu tu tiên**.
4. Nếu đã có nhân vật, chọn **Tiếp tục** trên thẻ bản lưu để trở về kiếp đang chơi. Bắt đầu nhân vật mới sẽ yêu cầu xác nhận trước khi thay bản lưu hiện tại.

## Linh Điền

Trong **Dưỡng linh**, chọn **Vào Linh Điền**, chọn ô trống và gieo một trong hai hạt Thanh Nguyên ban đầu. Cây lớn theo số tháng nhân vật trải qua. Bạn có thể tưới để thu sớm hoặc để cây lâu năm nhằm tăng dược lực. Mở **Kho Linh Dược** để xem từng lô và **Bình Dưỡng Linh** để xem lượng dịch còn lại.

[Quy tắc Linh Dược hiện hành](docs/gameplay/LINH-DUOC.md) · [Nghiệm thu V2.2.1](docs/releases/V2.2.1.md).

## Một kiếp tu hành

| Hoạt động | Khi nào nên dùng |
| --- | --- |
| **Tu luyện và bế quan** | Tích lũy tu vi để chuẩn bị đột phá. Theo dõi cả vòng tu vi và số năm thọ nguyên còn lại trước khi bế quan dài ngày. |
| **Thám hiểm** | Mỗi lượt tốn ba tháng. Chọn ×1, ×5 hoặc ×10; lô dừng khi gặp cơ duyên, nguy hiểm hoặc sắp cạn thọ. Khi sự kiện chờ lựa chọn, bạn có thể đọc kỹ chi phí, phần thưởng và rủi ro trước khi quyết định. |
| **Dưỡng linh và luyện đan** | Thu nguyên liệu chung ven núi hoặc trồng linh dược và tưới bằng bình trong Linh Điền. Mở **Túi trữ vật** để xem số lượng, phẩm chất và công dụng của từng món. |
| **Đột phá cảnh giới** | Xem điều kiện còn thiếu và tỉ lệ thành công trong bảng **Đột phá cảnh giới**. Cân nhắc chữa thương và bày Hộ Pháp Trận trước khi thử. |
| **Chuyển sinh** | Khi một kiếp kết thúc, đạo duyên tích lũy giúp tăng tốc độ tu luyện cho kiếp sau. |

**Đọc thẻ Thọ nguyên:** `20 / 120` nghĩa là nhân vật 20 tuổi và có giới hạn 120 tuổi. Thời gian dùng cho hành động đã được tính khi sự kiện xuất hiện. Riêng thời gian bạn đọc hộp lựa chọn không làm nhân vật già đi.

**Tạm dừng tự tu luyện** và **Chờ đột phá** dừng đồng hồ tự động. Những hành động bạn chủ động chọn vẫn tốn thời gian. Khi tu vi viên mãn, dùng liên kết **Xem điều kiện đột phá** để kiểm tra pháp trận, đan và ngộ đạo.

**Thu nhanh linh thảo** cho nguyên liệu chung và tiêu thời gian trong game. **Thu nhanh ×5** chạy tối đa năm lượt. Trong **Linh Điền**, tưới bằng linh dịch và thu hoạch theo từng loài. Trong **Luyện đan**, chọn số lần rồi chọn công thức để xem nguyên liệu và thời gian tối đa trước khi khai lò. Mỗi lần dùng tỉ lệ hiện hành. Lô dừng khi gặp cơ duyên, cạn thọ nguyên hoặc nổ lò. Hành trang hiển thị số gốc linh thảo theo từng phẩm chất hiện có trong kho.

## Lưu tiến độ và giao diện

Game lưu tiến độ vào `localStorage` của trình duyệt. Dùng nút **Lưu** trước khi thoát. Lần sau, mở game bằng cùng trình duyệt, hồ sơ và đường dẫn để tiếp tục. Xóa dữ liệu trang có thể làm mất bản lưu.

### Thống kê người chơi

Trên Vercel, bật **Web Analytics** cho dự án `tham-uyen` rồi triển khai phiên bản có `js/analytics.js`. Trong **Analytics → Visitors**, tổng lượt vào web nằm ở trang `/`; chọn trang ảo `/gameplay` để xem số khách đã thực sự vào màn tu hành, dù bắt đầu nhân vật mới hay tiếp tục bản lưu. Mỗi phiên trình duyệt chỉ ghi một lượt `/gameplay`; không gửi tên nhân vật hay nội dung bản lưu. Số khách của Vercel được nhận diện theo ngày, không phải tổng tài khoản người chơi vĩnh viễn. Dữ liệu chỉ bắt đầu từ khi bật Analytics và triển khai bản có mã thống kê.

Trong **Cài đặt**, chọn **Thanh Mặc** cho nền giấy sáng hoặc **Huyền Mặc** cho nền mực tối. **Giảm hiệu ứng** rút gọn thu hái, luyện đan, thám hiểm và bế quan; lôi kiếp chuyển thẳng đến kết quả. Nhấn Escape hoặc bấm ra ngoài để đóng Cài đặt. **Nhật ký tu hành** có bộ lọc và nút mở rộng. Trên màn hình hẹp, thanh điều hướng ở đáy trang đưa bạn tới các khu vực chính.

Sau Phi thăng, chọn **Xem lại hành trình** để đọc tổng thời gian tu hành, số lần đột phá thất bại, đạo duyên và các kiếp đã có bản ghi. Bạn có thể chuyển thế ngay từ bảng tổng kết.

Khi một kiếp kết thúc vì nhân vật qua đời, thẻ Luân Hồi tạo **ảnh thành tích PNG** với cảnh giới, thọ nguyên, đạo duyên và các hoạt động có số liệu trong bản lưu. Chọn **Chia sẻ ảnh** để mở danh sách ứng dụng trên thiết bị hỗ trợ chia sẻ tệp. Trên thiết bị khác, chọn **Sao chép ảnh** rồi dán vào ứng dụng muốn đăng; nếu trình duyệt không cho sao chép, ảnh PNG sẽ được tải về. Nút **Tải ảnh PNG** luôn có sẵn. Thao tác chia sẻ chỉ gửi tệp ảnh, không kèm bài viết hay đường dẫn.

## Dành cho người phát triển

Dự án dùng HTML, CSS và JavaScript thuần. Các script được nạp theo thứ tự khai báo trong `index.html`.

Khi kiểm tra hồi quy, chạy `node dev/phase0.js` cho QA-01–09. Runner dùng Python Playwright nếu có, hoặc Node.js Playwright và Chromium đã cài; xem [hướng dẫn kiểm thử](dev/README.md). Để kiểm tra riêng Đan Đạo, chạy `node --test dev/dan-dao.test.js` và `python dev/alchemy-animation-qa.py`.

| Muốn chỉnh | Bắt đầu từ |
| --- | --- |
| Cảnh giới, nhân vật và vòng lặp thời gian | [character.js](js/character.js), [game.js](js/game.js) |
| Điều kiện, lựa chọn, kết quả và chuỗi sự kiện | [event-engine.js](js/event-engine.js), [events-v2.js](js/events-v2.js). Sự kiện đời đầu nằm trong [events.js](js/events.js). |
| Hành trang, túi trữ vật và phẩm chất đan | [inventory.js](js/inventory.js), [bag.js](js/bag.js), [alchemy.js](js/alchemy.js) |
| Ảnh minh họa, biểu tượng và hộp kết quả | [assets.js](js/assets.js), [fx.js](js/fx.js), [field-guide.css](css/field-guide.css) |

Khi thêm sự kiện, đăng ký định nghĩa cùng ID ổn định, điều kiện và lựa chọn trong bộ máy sự kiện. Có thể dùng trường `img` để chọn tranh riêng và `presentation` để chọn cỡ hộp (`standard`, `significant`, `major`). Nếu bỏ qua hai trường này, giao diện tự chọn cách trình bày từ dữ liệu sự kiện.

**Tác giả:** nhocsukiem · **Góp ý:** Trinh Dat

## Phát hành V2.5.1

Bản World Exploration được Product Owner phê duyệt **Production GO with known limitations**. [Báo cáo nghiệm thu](qa/GAME-PRODUCTION-ACCEPTANCE-REPORT.md) ghi rõ kết quả kiểm thử, giới hạn còn lại và phương án rollback; [release notes](docs/releases/V2.5.1-RC-RELEASE-NOTES.md) ghi lịch sử candidate. Kiểm tra phiên bản V2.5.2 trên giao diện khi mở [Production](https://tham-uyen.vercel.app/). Bản lưu vẫn ở `localStorage` của chính trình duyệt và hồ sơ đang dùng. Tên miền cũ `tu-tien-ky-omega.vercel.app` vẫn được giữ để người chơi truy cập bản lưu tại địa chỉ đó; bản lưu không tự chuyển sang tên miền mới.
