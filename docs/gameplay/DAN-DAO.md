# Đan Đạo — quy tắc hiện hành (V2.3.1)

Đối chiếu với `js/dan-dao.js`, `js/alchemy.js`, `js/linh-duoc.js` tại commit `b4e6f20`. Số liệu mô phỏng và nghiệm thu lịch sử nằm ở [V2.3.0](../releases/V2.3.0.md).

## Công thức và điều kiện

| Đan dược | Gốc mỗi lần | Tháng cơ sở | Điều kiện riêng |
| --- | ---: | ---: | --- |
| Tụ Linh Đan | 3 | 2 | Từ Luyện Khí |
| Hồi Thương Đan | 3 | 2 | Từ Luyện Khí |
| Đan đột phá | `3 + 2 × cảnh giới` | `2 + floor(cảnh giới / 3)` | Loại của cảnh giới hiện tại |
| Thanh Độc Đan | 4 | 3 | Đan phương; ≥2 kinh nghiệm; 1 Thanh Nguyên ≥100 năm, dược lực ≥100 |
| Tinh Nguyên Đan | 6 | 4 | Kết Đan; đan phương; ≥6 kinh nghiệm; 1 Băng Tâm ≥300 năm, dược lực ≥170 |

`cảnh giới` là chỉ số từ 0. Hai công thức chuyên biệt có thể học qua cơ duyên; đạt 6/18 kinh nghiệm cũng tự mở tương ứng. Cấp luyện đan Học Đồ, Đan Sĩ, Đan Sư, Đan Tông, Đan Thánh bắt đầu ở 0, 6, 18, 45, 100 kinh nghiệm; hỏa hầu là 0…4. Thành hay bại đều tăng 1 kinh nghiệm mỗi lần. Mỗi hai cấp hỏa hầu giảm 1 tháng luyện, tối thiểu 1 tháng.

## Xác suất và phẩm

Gọi `Q` là phẩm chất trung bình của nguyên liệu thực tiêu và `B` là trung bình `min(0,08; dược lực / 8.000)` trên mỗi gốc (nguyên liệu chung đóng góp 0). Xác suất thành công là:

`clamp(base + 0,035 × min(xp, 6) + 0,0035 × max(0, min(xp, 100) − 6) + 0,06 × (Q − 1) + B − 0,02 × cảnh giới, min, 0,92)`

`base` của bốn công thức thường lần lượt 0,45 / 0,41 / 0,41 / 0,39. Đan đột phá dùng `0,41 − 0,045 × min(cảnh giới, 5)`; sàn từ Hợp Thể là `0,20 + 0,001 × min(xp, 100)`, còn lại 0,15. Đây là mức đã cân bằng trong V2.3.0; không dùng công thức cũ giảm base ở mọi cảnh giới.

Rủi ro nổ **sau khi luyện thất bại** là `clamp(blastBase − 0,036 × hỏa hầu − B/2, 0,06, 0,50)`. `blastBase` lần lượt 0,25 / 0,25 / 0,22 / 0,30; đan đột phá là `0,25 + 0,025 × cảnh giới`. Nếu nổ, nhân vật bị thương nhẹ.

Đặt `d = B/2 + 0,012 × max(0, Q − 1) + 0,005 × hỏa hầu`. Ngưỡng cộng dồn từ phẩm cao xuống là Cực `0,02 + d`, Thượng `0,08 + 0,75d`, Trung `0,30 + d`, còn lại Hạ. Mỗi lần thành công ra 1, 1, 2 hoặc 3 viên tương ứng Hạ đến Cực.

## Đan độc, kháng tính và thời gian

- Đan độc giới hạn 0…100. Từ 20 / 50 / 75 độc, hiệu suất tu luyện giảm 8% / 16% / 25%. Phần thời gian đi qua từng ngưỡng được tính theo đúng khoảng, không áp một mức cho cả lượt.
- Ba nhóm kháng tính `qi`, `heal`, `bd` có trần 80. Hệ số tác dụng liều là `clamp((1 − 0,006 × kháng tính) × (1 − mức phạt đan độc / 2), 0,45, 1)`. Đan chưa phân phẩm được dùng trước, rồi đến phẩm thấp nhất.
- Mỗi tháng hoạt động thường hồi 0,35 độc / 1,25 kháng; tu luyện 0,60 / 1,50; tĩnh tọa 1 / 1,75; bế quan 1,25 / 2. Thanh Độc Đan giảm 28–43 độc theo phẩm, chỉ dùng khi có độc và cách liều trước ít nhất 6 tháng.
- Hỏa hầu chỉ tăng theo cấp luyện đan; hiện không có thao tác chỉnh lửa. Từ V2.4.1, có thể khóa lô và ưu tiên một lô nguyên liệu hoặc chỉ dùng linh thảo chung cho phần không bắt buộc. Kế hoạch tiêu hao được xác nhận trước luyện đơn, nhanh và hàng loạt. Lô nhiều lần dừng khi nổ, thiếu tài nguyên, thiếu thọ nguyên hoặc cần quyết định cơ duyên. Kết quả từng lần đã thực hiện được lưu.

Nguồn xác nhận: `js/dan-dao.js` (`recipes`, `breakthrough`, `progression`, `quote`, `read`, `dose`, `breakthroughChance`) và `js/alchemy.js` (`alchemyOnce`, `alchemy`).
