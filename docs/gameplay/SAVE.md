# Bản lưu và tương thích (V2.3.1)

Đối chiếu với `js/game.js`, `js/linh-duoc.js`, `js/dan-dao.js` và `js/alchemy.js` tại commit `b4e6f20`.

- Game lưu trong `localStorage` dưới khóa `tutien_save_v2`. Giữ cùng trình duyệt, hồ sơ và địa chỉ trang để tiếp tục; xóa dữ liệu trang có thể làm mất bản lưu.
- Khi tải, `sane()` kiểm tra các trường lõi, giới hạn cảnh giới, nhật ký và kiểu dữ liệu. Các trường cũ bị thiếu nhận mặc định từ `newLife()`. Trường chưa biết được giữ khi trộn dữ liệu để tiếp tục tương thích; dữ liệu trạng thái đã biết được chuẩn hóa.
- JSON hỏng hoặc trạng thái không hợp lệ đánh dấu ô lưu chưa đọc được và chặn ghi đè tự động. Bản lưu có phiên bản `garden` hoặc `danDao` không hỗ trợ cũng bị từ chối; chỉ thay thế sau xác nhận của người chơi.
- Vườn khởi tạo nếu bản cũ chưa có `garden`. Dữ liệu lô được kiểm tra và giới hạn theo tổng `S.herb`/`S.hqs`; phần còn lại giữ nguyên dưới dạng nguyên liệu chung. Phẩm đan cũ không có metadata vẫn là **Chưa phân phẩm**. Kho đan và số kinh nghiệm cũ tiếp tục là nguồn dữ liệu gốc.
- Đan độc và kháng tính khởi tạo ở 0 cho dữ liệu cũ; mốc tháng hồi phục trong `danDao` ngăn hồi hai lần khi tải lại. Các kiếp đã kết thúc được lọc theo dữ liệu hợp lệ và chỉ giữ tối đa 30 bản ghi.
- Hành động của lô nhiều lượt được lưu sau từng lượt. Nếu tải lại khi lô đang mở, các lượt đã thực hiện vẫn còn, còn phiên thao tác chưa hoàn tất không tự nối tiếp.

Hạn chế hiện tại: chưa có chức năng xuất/nhập bản lưu. Đây là hành vi đã ghi nhận, không phải cam kết cho một phiên bản sau.
