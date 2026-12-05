# Bản lưu và tương thích (V2.4.0)

Đối chiếu với `js/game.js`, `js/linh-duoc.js`, `js/dan-dao.js` và `js/alchemy.js` tại commit `b4e6f20`.

- Game lưu trong `localStorage` dưới khóa `tutien_save_v2`. Giữ cùng trình duyệt, hồ sơ và địa chỉ trang để tiếp tục; xóa dữ liệu trang có thể làm mất bản lưu.
- Khi tải, `sane()` kiểm tra các trường lõi, giới hạn cảnh giới, nhật ký và kiểu dữ liệu. Các trường cũ bị thiếu nhận mặc định từ `newLife()`. Trường chưa biết được giữ khi trộn dữ liệu để tiếp tục tương thích; dữ liệu trạng thái đã biết được chuẩn hóa.
- JSON hỏng hoặc trạng thái không hợp lệ đánh dấu ô lưu chưa đọc được và chặn ghi đè tự động. Bản lưu có phiên bản `garden` hoặc `danDao` không hỗ trợ cũng bị từ chối; chỉ thay thế sau xác nhận của người chơi.
- Vườn khởi tạo nếu bản cũ chưa có `garden`. Dữ liệu lô được kiểm tra và giới hạn theo tổng `S.herb`/`S.hqs`; phần còn lại giữ nguyên dưới dạng nguyên liệu chung. Phẩm đan cũ không có metadata vẫn là **Chưa phân phẩm**. Kho đan và số kinh nghiệm cũ tiếp tục là nguồn dữ liệu gốc.
- Đan độc và kháng tính khởi tạo ở 0 cho dữ liệu cũ; mốc tháng hồi phục trong `danDao` ngăn hồi hai lần khi tải lại. Các kiếp đã kết thúc được lọc theo dữ liệu hợp lệ và chỉ giữ tối đa 30 bản ghi.
- Hành động của lô nhiều lượt được lưu sau từng lượt. Nếu tải lại khi lô đang mở, các lượt đã thực hiện vẫn còn, còn phiên thao tác chưa hoàn tất không tự nối tiếp.

## Phase 1 V2.4.0 · Đạo Cơ

Save giữ khóa `tutien_save_v2` và thêm `daoCo:{v:1,preparation,quality}`. Nhân vật mới có đợt chuẩn bị `{realm:0,purity:40,compression:0,meridians:35,instability:0}` và `quality:{}`. Save cũ thiếu nhánh được khởi tạo theo cảnh giới hiện tại; từ Nguyên Anh, `preparation:null`. Không suy phẩm cho cảnh giới đã qua.

Khi tải, đợt có `realm` sai được đặt lại theo cảnh giới. Các điểm hợp lệ được làm tròn xuống và giới hạn 0–100, điểm thiếu hoặc không hữu hạn dùng mặc định của riêng trường. Chỉ giữ phẩm hợp lệ tại mốc đã đạt: Trúc Cơ `pham/dia/thien`, Kim Đan số nguyên 1–9, Nguyên Anh `nguy/chan/tuPhu`. Nhánh sai kiểu dùng mặc định. Nhánh có `v` khác 1 bị từ chối như save tương lai, không ghi đè tự động. Khôi phục lặp lại giữ cùng dữ liệu.

Phase 3 ghi phẩm đúng một lần sau khi đột phá thành công, cùng lượt lưu kết quả lôi kiếp. Thất bại giữ điểm chuẩn bị. Thành công vào Trúc Cơ hoặc Kết Đan mở đợt mới với điểm mặc định; vào Nguyên Anh đặt `preparation:null`. Phẩm của save cũ vẫn vắng mặt và không nhận thưởng hồi tố. Thưởng tu luyện hiện tại được tính khi dùng từ các phẩm đã lưu, không lưu hệ số riêng.

Phase 4 dùng lịch sử và `pending` của Event Engine để giữ hai cơ duyên Đạo Cơ qua tải lại. Mỗi ID được giải quyết tối đa một lần trong kiếp, kể cả chọn rời đi. Nếu điều kiện thưởng thay đổi trong lúc sự kiện đang chờ, lựa chọn nhận bị khóa và lựa chọn rời đi vẫn giải quyết được sự kiện. Chuyển sinh tạo lịch sử sự kiện mới theo luồng hiện có.

Phase 7 đã chạy QA-07 49/49, fixture 46/46 trong runner và vòng trình duyệt lưu → tải lại → chuyển kiếp. Nhãn ứng viên V2.4.0 trong giao diện không đổi khóa `tutien_save_v2` hoặc cấu trúc save. Xem [nghiệm thu](../releases/V2.4.0-ACCEPTANCE.md).

Hạn chế hiện tại: chưa có chức năng xuất/nhập bản lưu. Đây là hành vi đã ghi nhận, không phải cam kết cho một phiên bản sau.

## Bổ sung V2.4.1

Khóa LocalStorage vẫn là `tutien_save_v2`. `milestones` là lịch sử dấu mốc riêng của kiếp hiện tại; khi tải save cũ thiếu trường này, hệ thống tạo mảng rỗng và không suy diễn từ nhật ký tối đa 120 dòng. Các bản ghi không hợp lệ hoặc khác số kiếp bị lọc. `completedLives` vẫn là lịch sử kiếp đã kết thúc.

Lô Linh Dược nhận cờ `locked` mặc định `false`; bộ chọn nguyên liệu `ingredientPreference` có thể là `auto`, `generic` hoặc `lot:<khóa lô>`. Lô không tồn tại/đã khóa không được chọn khi dựng giao diện. `passiveCooldowns` lưu tháng cuối của từng sự kiện thụ động; dữ liệu sai kiểu, chỉ số ngoài bảng hoặc tháng vượt thời gian hiện tại bị lọc khi tải. `daoCo.spent` thiếu trong save cũ nhận 0. QA-07 và các test migration V2.4.1 xác nhận lưu/tải không tạo lịch sử giả hoặc mất tài nguyên.
