# Nền tu luyện và đề xuất tích hợp GDD

Đối chiếu bảy trang của `He_Thong_Dot_Pha_Va_Dan_Duoc_Tu_Tien.pdf`. Tài liệu được dùng làm tham chiếu thiết kế dài hạn. Các hệ số, mốc, xác suất tử vong, khóa cảnh giới và ưu tiên tiêu hao trong các phiên bản sau cần phê duyệt và thử cân bằng riêng.

## Phân loại cơ chế

| Phân loại | Phạm vi |
| --- | --- |
| **IMPLEMENT IN P3** | ID và loại vật phẩm ổn định, bốn nhãn phẩm chất, ghi phẩm cấp đan mới luyện, vật phẩm Linh vật, tiêu hao đồng bộ, giữ bản lưu cũ. Tái dùng cờ lịch sử, NPC gặp gỡ, hiệu ứng có hạn và điều kiện sự kiện đang có. |
| **PREPARE FOR P4–P8** | Sự kiện có thể dùng danh mục hiện có để nhận diện linh vật, công pháp và NPC chỉ điểm. Tạo cơ hội qua cơ duyên, nhánh lựa chọn và chi phí đã có. Các phase sau cần duyệt nội dung và lịch thử nghiệm riêng. |
| **FUTURE MINOR VERSION** | V2.2.0 dùng phẩm cấp trong hệ quả thực tế, kháng thuốc, Đan Độc và giải độc. V2.3.0 xem xét độ tinh thuần linh lực, nén tu vi và phẩm chất Đạo Cơ/đột phá. V2.4.0 xem xét chuẩn bị đột phá, Hộ Mạch/Trấn Hồn, trận pháp, tâm ma và lôi kiếp theo cảnh giới. |
| **FUTURE MAJOR UPDATE** | Linh mạch là địa điểm thật, bí cảnh, phân bố linh vật, hệ NPC sâu hơn, tông môn, chủng tộc và các con đường sau khi mất thân xác. Chỉ đưa vào phạm vi V3.0.0 sau khi duyệt vòng chơi nền. |
| **REQUIRES DESIGN APPROVAL** | Đột phá chay, số viên được dùng, mọi ngưỡng độc và hệ số QS, yêu cầu bắt buộc có người chỉ điểm hay địa lợi, tử vong/thoái cảnh, khóa vĩnh viễn, tán công và cách cứu một kiếp đang tụt hậu. |
| **NOT SUITABLE FOR CURRENT ARCHITECTURE** | Sát thương kỹ năng, mất lượt chiến đấu, hồi mana hoặc máu, phạm vi thao tác theo dặm và chiến đấu vượt cấp theo nghĩa trực tiếp. Bản web dạng chữ hiện không có các hệ thống đó. Chỉ cân nhắc khi có thiết kế chiến đấu và tài nguyên riêng. |

## Phụ thuộc đề xuất

```mermaid
flowchart TD
  Items["Danh mục vật phẩm và phẩm chất đan"] --> Use["Tiêu hao đan theo phẩm cấp"]
  Use --> Resistance["Kháng thuốc theo nhóm đan"]
  Use --> Toxicity["Tích lũy Đan Độc"]
  Toxicity --> Detox["Giải độc và cơ hội hồi phục"]
  Retreat["Tu luyện và bế quan theo thời gian"] --> Purity["Độ tinh thuần linh lực"]
  Purity --> Compression["Nén tu vi ở ngưỡng đã đủ"]
  Region["Linh mạch và địa lợi"] --> Purity
  Items --> Treasure["Linh vật hiếm và cơ duyên"]
  Encounters["Lịch sử gặp NPC"] --> Guidance["Chỉ điểm có điều kiện"]
  Compression --> Foundation["Phẩm chất Đạo Cơ / nền móng"]
  Foundation --> Quality["Phẩm chất của lần đột phá"]
  Use --> Quality
  Toxicity --> Quality
  Treasure --> Quality
  Guidance --> Preparation["Chuẩn bị đột phá"]
  Region --> Preparation
  Treasure --> Preparation
  Preparation --> Tribulation["Lôi kiếp và hậu quả nâng cao"]
  Quality --> Tribulation
```

Hợp đồng P3 để nối tiếp là `S.pillGrades` tùy chọn, ánh xạ `pill`, `heal`, `bdp:<cảnh giới nguồn>` tới số lượng theo ID `low`, `medium`, `high`, `supreme`. `S.pill`, `S.heal`, `S.bdp` là tổng có thẩm quyền. Phần chênh được trình bày là Chưa phân phẩm. Bản cũ thiếu trường vẫn chơi được. Mã hiện tại loại phần chưa phân phẩm trước, sau đó đến phẩm thấp hơn khi kho giảm. V2.2.0 cần một hàm tiêu hao trả về phẩm cấp thực tế trước khi tính Đan Độc hoặc kháng thuốc, cùng quyết định người chơi được chọn viên hay dùng tự động. Chưa tạo trường khống cho độc, tinh thuần, Đạo Cơ hoặc QS.

## Mâu thuẫn phải giải quyết trước khi đổi gameplay

| Chủ đề | Game hiện tại và đề xuất trong PDF |
| --- | --- |
| Đột phá và đan | Hiện game yêu cầu đan đúng cảnh giới, tiêu một viên, dùng công thức hiện hành. PDF mở đột phá chay ở Trúc Cơ, đề xuất dùng nhiều viên và bỏ thưởng trực tiếp của đan ở cảnh giới cao. Phần mô tả và bảng lại khác nhau về khi nào Trúc Cơ Đan là bắt buộc. |
| Chỉ điểm và linh mạch | Hiện ngộ đạo mở ở Nguyên Anh, thông qua bế quan, tàn quyển hoặc cơ duyên cao nhân. PDF đặt nhiều khóa sớm hơn và phụ thuộc sư phụ, tâm cảnh, linh mạch hoặc trận pháp đặc thù. Game hiện dùng sự kiện và một số cờ, chưa có bản đồ linh mạch. |
| Hậu quả thất bại | Hiện mất thọ nguyên, tu vi, chịu thương thế và có thể chết theo công thức/vòng đời đang dùng. PDF đề xuất thoái cảnh, tỷ lệ chết khác theo đan và lôi kiếp, hình phạt vĩnh viễn, tán tu hoặc tái tạo căn cơ. Các khóa vĩnh viễn cần xác định đường hồi phục trước khi duyệt. |
| Đan Độc và QS | Hiện hồi phục và tu luyện dùng tài nguyên, thương thế, thời gian và hiệu ứng nhẹ. Các mốc Đan Độc và điểm QS có thể tạo ngưỡng phạt chồng nhau hoặc khiến một kiếp vô phương cứu chữa. Cần thử giới hạn tác dụng, cách giải độc và đường sửa nền móng trước khi lấy bất kỳ mốc nào từ PDF. |

## Đề xuất tiêu chí cho dân chơi tu tiên

1. Người chơi hiểu lý do nên chuẩn bị và chi phí của việc chờ. Trước khi dùng đan hay bước vào kiếp, hiển thị chi phí chắc chắn, nguy cơ và điều kiện còn thiếu. Linh cảm là dấu hiệu về xác suất và rủi ro. Kết quả chỉ xác định khi đã chọn.
2. Năm hoạt động tạo giá trị khác nhau: tu luyện cho tiến độ ổn định, bế quan đổi thời gian lấy nhịp tăng dài, thám hiểm mở cơ duyên và linh vật, thúc thảo bổ sung nguyên liệu, luyện đan biến tài nguyên thành hỗ trợ tức thời. Dùng các mô phỏng seeded để kiểm tra đường chơi thiên về đan, thiên về tự tu và thiên về cơ duyên đều có thể tiến triển trong thọ nguyên.
3. Cơ duyên hiếm làm đổi lựa chọn của một kiếp. Linh vật hoặc chỉ điểm nên mở thêm một đường chuẩn bị, đổi lại bằng một cái giá hoặc hậu quả rõ ràng. Nghiệp quả đi qua lựa chọn, cờ và bước chuỗi có thể giải thích cho người chơi.
4. Một cú ngã cần để lại quyết định tiếp theo. Trước khi duyệt khóa nặng, chỉ ra ít nhất một đường phục hồi có thể tiếp cận trong thời gian còn lại, chẳng hạn giải độc, tích lũy lại căn cơ, đổi hướng cơ duyên hoặc chuyển kiếp có đạo duyên. Khi thử số, kiểm tra cả kiếp tư chất kém và kiếp thiên phú để tránh ép lặp một hoạt động.
5. Duyệt từng lớp theo bản phát hành: Đan Đạo phải chứng minh lựa chọn dùng đan thú vị trước khi điểm độc tham gia vào Đạo Cơ. Đạo Cơ phải chứng minh nén tu vi xứng đáng với thời gian trước khi Nghịch Thiên thêm hậu quả lôi kiếp nặng hơn.
