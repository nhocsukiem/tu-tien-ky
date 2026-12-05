# Linh Dược — quy tắc hiện hành (bổ sung V2.4.2)

Đối chiếu với `js/linh-duoc.js`, `js/alchemy.js` và `js/game.js` tại commit `b4e6f20`. Đây là đặc tả hành vi hiện hành; kết quả nghiệm thu lịch sử nằm ở [V2.2.0](../releases/V2.2.0.md) và [V2.2.1](../releases/V2.2.1.md).

## Linh Điền và thời gian

- Mỗi kiếp bắt đầu với 2 hạt Thanh Nguyên Thảo, 6 linh dịch và 2 ô mở. Số ô là `min(6, 2 + floor(cảnh giới / 2))`. Vườn thuộc kiếp hiện tại.
- Tám loài có thời gian trưởng thành lần lượt 6, 12, 18, 24, 36, 48, 60 và 84 tháng; chỉ gieo được loài không vượt cảnh giới. Hạt cổ bắt đầu ở 25% chu kỳ. Tháng chỉ tiến qua hoạt động trong game.
- Bình chứa tối đa `24 + 12 × cảnh giới` linh dịch và hồi `0,5` dịch mỗi tháng đã trôi. Tưới tốn `4 + cảnh giới yêu cầu của loài`, tăng `ceil(tháng trưởng thành / 3)` tháng tăng trưởng hoặc phần còn lại tới trần, lấy số nhỏ hơn. Tối đa 3 lần chăm có hiệu lực; cây dừng tăng trưởng ở 3 chu kỳ và không thể tưới tiếp.
- Có thể hái từ khi đủ 1 chu kỳ. Niên đại ở chu kỳ 1, 2, 3 là `100`, `500`, `1.000` nhân với `(1 + cảnh giới yêu cầu của loài)`.
- Từ chu kỳ 2 (mốc 500 năm đối với Thanh Nguyên Thảo), thu hoạch trả thêm 1 hạt cùng loài. Vườn báo cây chín, số lần chăm, dự báo phẩm và thời gian tới mốc niên đại tiếp theo.

## Phẩm chất, biến dị và dược lực

- Bốn phẩm là Hạ, Trung, Thượng, Cực (`q = 0…3`). Khi thu, dùng `roll = random() + 0,07 × số lần chăm + 0,06 × số chu kỳ chờ thêm`; phẩm Cực nếu `roll > 1,02`, Thượng nếu `> 0,78`, Trung nếu `> 0,43`, còn lại Hạ.
- Xác suất biến dị là `1,5% + 1,5 điểm phần trăm × số lần chăm + 1 điểm phần trăm × số chu kỳ chờ thêm`.
- Dược lực lô là `round(√niên đại × (1 + 0,35 × q) × hệ số biến dị × 10)`, hệ số biến dị `1,6`, còn lại `1`. Mỗi gốc từ lô đóng góp tối đa `min(0,08; dược lực / 8.000)` vào phần thưởng nguyên liệu khi luyện đan.

## Kho và nguyên liệu chung

- `S.herb` và `S.hqs` là tổng số gốc và tổng điểm phẩm chất; `S.garden.lots` là chi tiết theo loài, niên đại, phẩm và biến dị. Lô cùng bốn thuộc tính được gộp số lượng. Kho hiển thị theo từng lượt 24 lô.
- **Thu nhanh linh thảo** cho 1 gốc chung Hạ phẩm mỗi lượt; thời gian là `max(1, 2^cảnh giới / 8)` tháng. Nguồn này không có loài, niên đại hoặc biến dị. Thu nhanh có thể chọn nhiều lượt, nhưng mỗi lượt vẫn áp dụng luật thời gian riêng.
- Với công thức cần loài cụ thể, trước hết lấy lô đạt điều kiện theo dược lực tăng dần; phần còn lại dùng nguyên liệu chung rồi các lô khác theo thứ tự kho. Công thức không yêu cầu loài dùng nguyên liệu chung trước. Phẩm chất và dược lực của mẻ lấy từ nguyên liệu thực tiêu.
- V2.4.1 cho khóa từng lô để giữ lại; lô khóa không dùng để đáp ứng công thức hoặc luyện đan. Người chơi có thể chọn tự động, chỉ dùng nguyên liệu chung cho phần không bắt buộc, hoặc ưu tiên một lô không khóa. Đan phương có yêu cầu loài/niên đại/dược lực vẫn lấy phần bắt buộc trước. Màn xác nhận hiển thị chính xác kế hoạch tiêu hao cho luyện đơn, nhanh và hàng loạt.
- Bản lưu cũ chỉ có tổng số và điểm phẩm vẫn dùng được. Phần nguyên liệu chưa định danh giữ ở kho chung; không tự gán loài hoặc phẩm cho dữ liệu không đủ thông tin. Xem [quy tắc lưu dữ liệu](SAVE.md).

## Cơ duyên

Cơ duyên hiện có có thể cho hạt thường, hạt cổ, dược liệu hoang dã hoặc linh dịch. Linh tuyền chỉ nhận tối đa phần còn trống của bình. Hạt cổ chọn trong các loài cao nhất đang đủ cảnh giới; hạt nhiệm vụ bí ẩn vẫn là vật phẩm thuộc chuỗi sự kiện riêng.

Nguồn xác nhận: `js/linh-duoc.js` (`species`, `slots`, `capacity`, `sync`, `stage`, `sow`, `nurture`, `harvest`, `potency`, `planIngredients`, `restore`) và `js/alchemy.js` (`plantT`, `plantOnce`).

## Thay đổi đã duyệt V2.4.2

- Tốc độ sinh trưởng Linh Điền là **1,25 đơn vị tăng trưởng cho mỗi tháng lịch** ở mọi cảnh giới; thời gian cơ bản chia 1,25. Niên đại và phẩm vẫn tính từ đơn vị tăng trưởng đã tích lũy. Thời gian chín và mốc kế tiếp trên giao diện đổi ngược ra tháng lịch. Tưới, luật hạt trả về và save schema giữ nguyên.
- Từ Hợp Thể (`realm ≥ 6`), mỗi lượt thu nhanh độc lập có 25% cơ hội nhận thêm **một gốc chung Hạ phẩm**. Lượt ×5/×10 cộng kết quả thật của từng lượt, không nhân hạt hay lô đã trồng. Thời gian thu nhanh và giá Phi Thăng Đan 19 gốc giữ nguyên.
