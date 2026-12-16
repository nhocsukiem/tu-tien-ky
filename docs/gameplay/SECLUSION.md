# Bế quan V2.7.0

Mở **Bế quan** từ màn Tu hành để chọn phương thức, thời hạn và điều kiện dừng. Một tháng bế quan luôn tăng tuổi nhân vật một tháng; tốc độ ×1/×2/×5 chỉ đổi thời gian chờ trên màn hình. Có thể tạm dừng, xử trí sự kiện, xuất quan và xem biên nhận. Khi đã chuẩn bị xong bình cảnh, người chơi tự chọn **Thử đột phá** hoặc **Xuất quan**.

| Phương thức | Tác dụng | Chi phí và giới hạn |
| --- | --- | --- |
| Thường | Tu luyện với thưởng tu vi khi tâm cảnh ổn định. | Tuổi và thọ nguyên trôi theo đồng hồ chung. |
| Phục đan | Dùng viên đan đã chọn theo chu kỳ 12 tháng, qua cùng đường tính đan lực và đan độc của Đan Đạo. | Cần đan còn hữu ích; có thể dừng khi hết đan hoặc đan độc cao. |
| Luyện hóa | Dồn thời gian vào một hướng Đạo Cơ hoặc thanh lọc đan độc. | Chỉ mở khi hướng chọn còn có tác dụng; không tự cấp phẩm Đạo Cơ. |
| Bế tử quan | Thêm thưởng tu vi, rút ngắn chuẩn bị bình cảnh và tăng tối đa 5 điểm phần trăm cho một lần thử đột phá đã chuẩn bị. | Mỗi tháng tốn thêm 2 tháng sinh cơ ngoài 1 tháng tuổi; có thể gây thương thế hoặc giảm tinh thuần. Cần ít nhất 12 tháng thọ nguyên còn lại để bắt đầu. |

Thời hạn có các mốc 3, 6, 12, 36, 60 tháng và giá trị tùy chỉnh hợp lệ 1–6000 tháng. Điều kiện dừng gồm đầy tu vi, thọ nguyên thấp, hết đan, đan độc và thương thế; sự kiện bắt buộc phải được xử trí trước khi xuất quan. Tin thế giới được tính theo lịch bế quan, có dấu mốc trong bản lưu để tải lại không lặp thưởng.

Bản lưu vẫn dùng khóa `tutien_save_v2`. Trường `seclusion` được mở rộng trong `v:1`; bản lưu cũ thiếu trường mới được phục hồi với phương thức Thường và giá trị an toàn. Nhật ký của kiếp hiện tại giữ riêng các mục có thời điểm hợp lệ; mục vượt tuổi hiện tại được lưu trong `historicalLog` để không biến mất khi tải lại hoặc luân hồi. Bản lưu gắn với origin của trình duyệt và có bảo vệ ghi đồng thời giữa các tab.

Các thông số cân bằng và bằng chứng kiểm thử nằm trong [V2.7.0-BALANCE.md](../releases/V2.7.0-BALANCE.md) và [báo cáo phát hành](../releases/V2.7.0-RELEASE-REPORT.md).
