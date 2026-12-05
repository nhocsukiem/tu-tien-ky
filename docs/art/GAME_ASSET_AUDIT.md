# Kiểm kê mỹ thuật — Tu Tiên Ký

**Cập nhật 05/12/2026:** [Sổ quyền V2.4.1](ASSET_RIGHTS_REGISTER.csv) và [báo cáo Asset Rights Gate](ASSET_RIGHTS_REPORT.md) đối chiếu đủ 108 tệp hiện có. Sau xác nhận nguồn, quyền input và quyền phân phối/phái sinh của chủ dự án, 97 mục từng chặn V2.4.0 đã đạt GO về quyền tài sản. Các mục dưới đây là ghi chép lịch sử và không thay thế kết luận quyền trong báo cáo mới.

## Checklist nguồn gốc và quyền phát hành V2.4.0

[Sổ tài sản](GAME_ASSET_REGISTER.csv) là danh sách kiểm **theo từng tệp**; lọc cột `Quyền sử dụng` chứa `chưa xác minh` để lấy đúng **97 dòng** đang chặn phát hành công khai. Giữ nguyên đường dẫn `Tệp` làm khóa đối chiếu, không lập bản sao 97 dòng ở tài liệu khác. Phân nhóm hiện tại: **84** tệp có sẵn trong repository nhưng chưa ghi nguồn; **4** crop kế thừa ảnh repository chưa rõ quyền; **9** tranh tĩnh Đạo Cơ từ ba PNG người dùng cung cấp. Bốn WebP động Đạo Cơ kế thừa cùng ba PNG nguồn và cũng bị chặn theo nguồn, dù cột quyền của chúng hiện ghi `Kế thừa ảnh nguồn` và không nằm trong số 97 dòng lọc. Quyền dùng nội bộ hoặc việc có ảnh trong repository **không** tự chứng minh quyền tái phân phối.

Với **mỗi dòng trong 97 dòng** và mỗi bản phái sinh phụ thuộc, người rà quyền cần hoàn tất checklist sau ngay tại bản ghi `Nguồn`, `Quyền sử dụng` và ghi chú của sổ:

- [ ] Xác định tệp gốc, tác giả/chủ quyền, ngày nhận và quan hệ crop/animation/phái sinh; truy ngược tới nguồn gốc cuối cùng.
- [ ] Lưu đường dẫn hoặc mã tham chiếu đến bằng chứng có thể kiểm lại: giấy phép, điều khoản công cụ tạo ảnh tại ngày tạo, hợp đồng chuyển giao hoặc xác nhận bằng văn bản từ chủ quyền. Không ghi bản thân tệp ảnh là bằng chứng quyền.
- [ ] Kiểm phạm vi cho **phân phối công khai**, thương mại nếu dự kiến, sửa đổi/phái sinh và yêu cầu ghi công; ghi điều kiện cụ thể thay cho nhãn “được dùng”.
- [ ] Kiểm các thành phần bên trong ảnh (nhân vật, logo, watermark, tài sản game khác), cùng các hạn chế của ảnh nguồn và ảnh phái sinh.
- [ ] Ghi người rà, ngày, kết luận và tài liệu dẫn chiếu trong sổ hoặc hồ sơ quyền được liên kết từ sổ. Chỉ đổi trạng thái `Chưa xác minh` sau khi bằng chứng đủ cho phạm vi phát hành; nếu không, giữ blocker.

Hai GIF Đan Đạo do người dùng cung cấp, poster kế thừa và bốn ảnh ImageGen không thuộc 97 dòng lọc nhưng vẫn cần đối chiếu điều khoản/ủy quyền trước public release; sổ hiện chưa phải giấy phép tổng thể. Không xóa hoặc thay thế asset production bằng kết quả quét tham chiếu tĩnh. Cổng công khai chỉ mở khi mọi tài sản thực tế phân phối có bằng chứng quyền phù hợp và người phụ trách phát hành duyệt riêng.

**Nghiệm thu Phase 7 (04/12/2026).** Audit toàn bộ `img/` bằng `python dev/phase7-asset-audit.py`: 108/108 tệp khớp sổ, không thiếu, không ngoài sổ, không sai dung lượng; tổng 6.805.434 byte. Hai GIF Đan Đạo cũ vượt 500 KiB (1.030.775 và 956.740 byte), đã tải và giải mã trong QA browser. Quét chuỗi tĩnh đánh dấu 38 đường dẫn không xuất hiện nguyên văn trong HTML/CSS/JS; nhiều ảnh được ghép đường dẫn ở runtime, nên đây là danh sách cần rà thủ công, **không phải kết luận tài sản thừa**. 97 mục vẫn ghi quyền tái phân phối chưa xác minh. Đó là blocker của phát hành công khai; không xóa hay thay ảnh trong Phase 7. Xem [báo cáo nghiệm thu](../releases/V2.4.0-ACCEPTANCE.md).

## Bổ sung Đạo Cơ · Phase 5 (04/12/2026)

Tranh mới là crop từ các PNG do người dùng gửi trong yêu cầu Phase 5. Quyền sử dụng trong dự án được suy ra từ yêu cầu; giấy phép tái phân phối bên ngoài chưa được xác minh. `img/dao-co/spring.webp` từ *Linh Tuyền Ngọc Bích Giữa Núi Mây-1.png*; `cave.webp`, `truc-co.webp`, `kim-dan.webp`, `nguyen-anh.webp`, `compression.webp`, `meridians.webp`, `stability.webp` từ *Hành trình tu luyện giữa núi non huyền ảo-2.png*; `purity.webp` từ *Thiền Định Bên Liên Hoa Ngọc Bích-3.png*. Bốn WebP động lấy trực tiếp từ hai PNG gốc, mỗi ảnh có tám khung 540×324 trong một vòng hai giây, sáng cục bộ và zoom nhẹ. Trình duyệt chỉ nạp WebP động sau thao tác; chế độ giảm hiệu ứng nạp poster WebP. Không tạo ảnh mới từ nguồn không rõ quyền.

| Nhóm | Tệp | Kích thước | Dung lượng | Sử dụng |
|---|---|---:|---:|---|
| Cơ duyên | `spring.webp`, `cave.webp` | 720×405; 720×390 | 75.026; 42.318 B | Cửa sổ sự kiện |
| Mốc | `truc-co.webp`, `kim-dan.webp`, `nguyen-anh.webp` | 540×476; 540×455; 540×470 | 37.548; 36.358; 34.214 B | Dự báo và thẻ thành công |
| Poster thao tác | `purity.webp`, `compression.webp`, `meridians.webp`, `stability.webp` | 360×215 | 17–20 KiB/tệp | Giảm chuyển động |
| Phản hồi thao tác | `*-motion.webp` | 540×324 | xem số byte chính xác trong asset register | Chỉ tải khi hành động tương ứng hoàn tất |

Kiểm crop trên mobile và desktop, hai chủ đề; nguồn của mốc Trúc Cơ–Nguyên Anh là ba ô cùng bộ tranh nên nhân vật/pháp quang đồng nhất. Kiểm giải mã WebP động bằng Chromium. Không còn tranh bắt buộc thiếu trong phạm vi Phase 5. Bộ năm ảnh đính kèm còn lại không phải chỉ thị gameplay; hai tệp không dùng là tham chiếu phong cách dự phòng.

Nghiệm thu giao diện cuối Phase 5 không tạo thêm tài sản. Bốn thumbnail và toàn bộ nút thao tác luôn hiện trong thẻ Đạo Cơ; Đột phá trở lại sau Luyện đan. Playwright kiểm ảnh, tỷ lệ, trạng thái nút, hai chủ đề và giảm chuyển động tại 1920×1080, 1600×900, 1366×768, 1024×812 và 375×812. Bốn WebP động lần lượt `purity`, `compression`, `meridians`, `stability`: 414.398, 340.036, 298.802, 379.334 B; poster tĩnh 360×215. Tranh cơ duyên giữ 720×405 và 720×390; tranh mốc giữ 540×476, 540×455, 540×470. Không thấy ảnh thiếu hoặc méo trong các viewport mục tiêu; quyền tái phân phối bên ngoài vẫn cần xác minh trước khi phát hành.

**Audit Phase 6.** `python dev/phase6-asset-audit.py` đối chiếu 13/13 tệp Đạo Cơ với dung lượng trong sổ, không thiếu hoặc sai byte. Trong toàn bộ 108 mục của sổ, 97 mục ghi rõ quyền chưa xác minh; bốn WebP động Đạo Cơ kế thừa tình trạng quyền ảnh PNG nguồn. Quyền dùng trong bản làm việc không chứng minh quyền phân phối công khai. Cần lưu giấy phép/nguồn quyền của ảnh do người dùng gửi và các ảnh repository cũ trước khi phát hành ngoài dự án.

**Bản kiểm kê lịch sử ngày 03/12/2026.** Số lượng, trạng thái tích hợp, đề xuất và kết quả QA phản ánh mốc đó; không thay thế kiểm tra mã và tài sản runtime V2.3.1. Ảnh chụp QA tạm từng ở `art-review/` đã được loại khỏi nhánh chính khi dọn repository; có thể xem lại trong lịch sử Git. Đường dẫn `img/` trong bảng là đường dẫn tính từ gốc repository.

## Tài sản Linh Dược từ V2.2.0

Tám ảnh loài WebP RGBA 224×224 có alpha, được dùng chung ở ô trồng, danh sách hạt, kho và kết quả theo trường `art` của loài trong `js/linh-duoc.js`. `img/linh-duoc/garden.webp` là cảnh nền; `garden-banner.webp` là crop banner bổ sung về sau. Bình trong bảng Linh Điền dùng `img/cinema/gourd.webp`; hạt giai đoạn đầu dùng `img/mysterySeed.png`, còn `seedling.webp` được bổ sung cho pha nảy mầm. Nguồn V2.2.0 ghi ImageGen tạo tấm tám mẫu và phong cảnh, Pillow tách nền và mã hóa WebP. Byte, phân loại và trạng thái quyền của từng tệp nằm trong [sổ tài sản](GAME_ASSET_REGISTER.csv). Bản ghi nguồn cũ không chứng minh quyền của mọi ảnh; các mục chưa xác minh vẫn được đánh dấu như vậy.

Tám ảnh JPG ghi ở bảng `art-review/originals/` bên dưới là tư liệu nguồn từng được thấy trong workspace kiểm kê, **không thuộc tập tin Git hiện hành**. Các dòng KEEP của chúng chỉ phản ánh nhận xét lịch sử, không cam kết rằng tệp còn có trong repository.

Kiểm kê ngày **03/12/2026** trên bản làm việc hiện có, đối chiếu [Định hướng mỹ thuật](GAME_ART_DIRECTION.md). Bảng tệp ghi cả tài sản đang dùng, chỉ được khai báo, bị CSS ghi đè hoặc dùng làm dự phòng. Mục giao diện thống kê theo bề mặt, còn bảng thiếu ghi theo nhu cầu hình ảnh.

| Phạm vi | Số mục | KEEP | IMPROVE | REPLACE | MISSING |
|---|---:|---:|---:|---:|---:|
| Tệp trong `img/` | 87 | 75 | 11 | 1 | 0 |
| Tệp nguồn trong `art-review/originals/` | 8 | 8 | 0 | 0 | 0 |
| **Tổng tài sản hiện có đã duyệt** | **95** | **83** | **11** | **1** | **0** |
| Nhu cầu hình ảnh chưa đáp ứng | 5 | 0 | 0 | 0 | 5 |

## Phạm vi và bằng chứng

- Duyệt đệ quy `img/`, đối chiếu `index.html`, manifest, các tệp CSS và JS, kể cả đường dẫn dựng động từ tên loài, lớp cinematic và nhóm nhật ký. Duyệt riêng 8 nguồn JPG trong `art-review/originals/`. Các ảnh chụp QA, ảnh đối chiếu bố cục, outputs thử nghiệm và tệp hỗ trợ được nhận diện theo thư mục. Chúng là tư liệu đánh giá, không nằm trong tổng số tài sản mỹ thuật.
- Chromium qua Playwright tải và decode toàn bộ 87 tệp runtime. Tổng **2.904.360 byte** trên đĩa, xấp xỉ 2,77 MiB. So sánh SHA-256 không có cặp giống hệt trong `img/`. Một số tài sản có cùng vai trò với ảnh kế nhiệm, ghi rõ theo từng dòng. Bảng dùng tỷ lệ đúng theo kích thước pixel rút gọn. Với SVG, dùng tỷ lệ `viewBox` thay kích thước raster mặc định của trình duyệt.
- Chụp **41 ảnh** ở 1440×900 hoặc 390×844, trong Chromium, trên localhost và dùng bản lưu cô lập. Kiểm cả Huyền Mặc và Thanh Mặc qua các mẫu thực tế, đồng thời thử bế quan ở chế độ giảm hiệu ứng. Trong 31 mẫu của lượt chính, không có lỗi JS, phản hồi HTTP lỗi, ảnh DOM hiển thị thiếu hoặc tràn ngang cấp tài liệu. Chạy bổ sung cảnh đột phá với đủ điều kiện và dùng nút thực, đối chiếu tiêu đề và nội dung hai nhánh. Một số mẫu gieo, tưới, thu hoạch, cơ duyên hoặc luyện đan dùng trạng thái bơm trước để lặp lại được. Mẫu lò giữ animation ở khoảng 1,6 giây để chụp.
- **Đã thấy trong trình duyệt** dẫn tới ảnh chụp. **Đối chiếu mã** mô tả cách chương trình chọn ảnh hoặc vốn không có lớp minh họa ở bề mặt đó. **Đề xuất** là bước cải thiện. Chưa thực hiện profiling mạng chậm, kiểm mọi tổ hợp viewport/chủ đề, xác minh quyền của từng ảnh hoặc chạy QA-01–QA-09. Cảnh hiếm như nổ lò, phi thăng và toàn bộ nhánh cơ duyên V2 chỉ được đối chiếu mã. Yêu cầu lượt này chỉ kèm văn bản; vị trí đính kèm không có ảnh/GIF để kiểm tra trực tiếp.

## Bề mặt và hoạt cảnh

| Bề mặt | Quan sát và nguồn | Phân loại · ưu tiên · độ phức tạp | Đề xuất |
|---|---|---|---|
| Nhập Đạo, nhân vật nam/nữ, hồ sơ | **Trình duyệt:** trang nhập dùng tranh dọc, hồ sơ dùng cover và mask. Cặp hiện hành cùng trang phục tông ngà/ngọc. Fallback núi toàn cảnh trở thành lát hẹp trên mobile. | IMPROVE · P2 · Thấp | Giữ tranh, chọn focal point theo từng ảnh và khung dọc. Nhập Đạo, Hồ sơ nữ, Hồ sơ nam |
| Tu luyện và bế quan | **Trình duyệt:** Tu luyện có tranh nền nút, số liệu/nhật ký thay đổi. Bế quan có modal tranh hang, tên hành động và chênh lệch tu vi. **Mã:** `js/activity-cards.js` đổi sang toast khi giảm hiệu ứng. | KEEP · P3 · Thấp | Giữ bố cục. Nếu cần một nhịp hoạt cảnh, ưu tiên cảnh và số liệu đã có. Tu luyện, Bế quan |
| Ô Linh Điền, Kho Linh Dược, Hạt giống, Bình Dưỡng Linh | **Trình duyệt:** tab đọc được ở 390 px, ô hiển thị giai đoạn và tiến độ. **Mã:** ô ban đầu dùng icon hạt bí ẩn, sau đó co ảnh trưởng thành theo tỷ lệ. | IMPROVE · P1 · Vừa | Tách vai trò icon hạt, mầm và cây trưởng thành. Giữ 8 ảnh loài và tận dụng điểm gốc của từng loài. Linh Điền, Kho, Hạt giống, Bình |
| Gieo hạt và kết quả | **Trình duyệt:** hạt đã nằm trong hốc, kết quả có tên cây, số ô và nút Tiếp tục. **Mã:** `css/effects.css` ghép luống hai trạng thái và hơi linh khí, `js/garden-ui.js` gắn ảnh cây trưởng thành cho kết quả gieo. | IMPROVE · P1 · Thấp | Giữ cảnh nền và hạt. Dùng icon hạt hiện có trong modal gieo để khớp giai đoạn, kiểm đường che sau khi hạt chạm đất. Gieo, Kết quả |
| Dưỡng cây và thu hoạch | **Trình duyệt:** bình và cây có khoảng hở, ảnh cây sắc và bão hòa hơn luống đất; thu hoạch có ảnh loài, phẩm chất và niên đại trong kết quả. **Mã:** hiệu ứng theo transform, sprite thay tỷ lệ quanh đáy. | IMPROVE · P1 · Vừa | Đồng bộ miệng bình, quỹ đạo giọt, thời điểm giọt chạm gốc và thay đổi cây. Giữ WebP, chỉnh bóng tiếp xúc và cue đất lúc nhấc rễ. Tưới, Thu, Kết quả thu |
| Thu nhanh ven núi | **Trình duyệt:** cảnh thu nhanh hiện bình và cây lơ lửng trên sườn núi, trong khi phụ đề mô tả tìm linh thảo. **Mã:** nhánh `plant()` gọi cinematic garden chung và dùng icon nguyên liệu chung cho kết quả. | IMPROVE · P1 · Vừa | Tái sử dụng ảnh cảnh ven núi và sprite cây; dùng chuyển động thu gom, bỏ lớp tưới trong nhánh này. Thu nhanh |
| Đan Đạo, lò, đan dược và kết quả luyện | **Trình duyệt:** lò/nắp đọc được ở giữa cảnh. Ánh cam dưới lò sáng và kết quả tắt lửa cắt từ hang sang hiên. Modal có ảnh, tên đan, số lượng hoặc tiêu hao, chữ trạng thái và nút tiếp tục. **Mã:** mẻ hàng loạt dùng header, tiến độ và dòng kết quả riêng. | IMPROVE · P1 · Vừa | Giữ bộ lò và tranh thành/bại. Hạ cường độ glow cục bộ, nối cảnh qua tàn lửa, hiển thị viên đúng công thức khi cần phân biệt. Đan Đạo, Lò, Thành công, Thất bại |
| Ngoại du, nhật ký và cơ duyên | **Trình duyệt:** bí cảnh lớn dùng tranh hai cột desktop; cơ duyên thường dùng icon ở mobile; Ngoại du nhiều lượt có khung báo kết quả. **Mã:** `encounterPresentation()` chọn scene hoặc biểu tượng và có fallback. | KEEP · P2 · Thấp | Giữ phân cấp đại cơ duyên/việc thường. Với chuỗi dài cùng dùng một tranh, cân crop hoặc chi tiết kể chuyện khi có bằng chứng cần phân biệt. Ngoại du, Hàng loạt, Đại cơ duyên, Icon cơ duyên |
| Đột phá, pháp trận, Thiên Kiếp | **Trình duyệt:** sét Canvas và phụ đề chạy trên nền tối; tranh thành/bại rõ và dùng tiếng Việt. **Mã:** cấp kiếp thay số đạo/màu, dùng cùng nền sinh bằng gradient; không ghép hình tu sĩ vào Canvas, bỏ cảnh khi giảm chuyển động. | IMPROVE · P2 · Vừa | Nối điểm nhìn từ tranh pháp trận qua cảnh kiếp rồi đến kết quả bằng silhouette hoặc crop từ tranh sẵn. Kiểm chớp và cue sét ở cấp cao. Lôi kiếp, Thành công, Thất bại |
| Hành trang, Túi trữ vật, trang bị | **Trình duyệt:** túi dùng bộ icon ngọc ở tab lọc và hàng vật phẩm. **Mã:** `inventoryRows()` dùng chung cho hai bề mặt. Danh mục có nhãn Linh bảo/Pháp khí, bảng định nghĩa hiện hành có hạt, hoa, tàn quyển, tài nguyên và đan. Hồ sơ có pháp trận; chưa thấy UI trang bị mặc/cầm hay slot tương ứng. | KEEP · P3 · Thấp | Giữ bộ icon và dùng lại nguồn cho hàng cùng vật phẩm. Rà soát icon trang bị khi có một vật phẩm trang bị cụ thể. Túi có vật phẩm |
| Kết quả dùng chung, thông báo, xác nhận | **Trình duyệt:** modal cốt lõi đã có ảnh. Toast giảm hiệu ứng của Bế quan chứa cả tên lẫn tóm tắt lặp tên và phủ một phần vùng thao tác ở sát thanh mobile. **Mã:** toast tự ẩn sau 4,5 giây, có role status. Phi Thăng dùng cùng khung kết quả với ảnh rỗng. | IMPROVE · P1 · Thấp | Rút lặp chữ trong toast, giữ nhật ký dài. Giữ UI kết quả ảnh + chữ cho sự kiện quan trọng. Đồng nhất cấp bậc chữ và vị trí nút. Toast ở 390 px, Thanh Mặc |

## Nhu cầu còn thiếu

| Nhu cầu | Xác minh và tác động | Phân loại · ưu tiên · độ phức tạp | Cách đáp ứng |
|---|---|---|---|
| Hình mầm và cây non dùng chung cho các giai đoạn trong Linh Điền | Ô dùng ảnh hạt đã nảy mầm khi tỷ lệ dưới 25%, rồi chuyển sang ảnh cây trưởng thành thu nhỏ. Thiếu silhouette thật sự khác theo giai đoạn. | MISSING · P1 · Vừa | Thử lớp che hoặc crop từ ảnh loài, tận dụng hạt cinematic. Chỉ tạo mầm riêng nếu khác biệt vẫn khó đọc. |
| Minh họa hoặc hoạt cảnh riêng cho nhịp thu nhanh ven núi | `plant()` dùng chung lớp bình/cây của cinematic garden trên nền núi, dù hoạt động là thu hái. | MISSING · P1 · Vừa | Dựng lớp tay hoặc gốc cây bằng ghép cảnh hiện có, ưu tiên chỉnh trình tự và bỏ sprite không liên quan trước. |
| Minh họa kết quả Phi Thăng Tiên Giới | `deathCard()` đặt `img:null` khi phi thăng. Bảng cột mốc có chữ và nút nhưng thiếu mốc hình riêng. | MISSING · P2 · Thấp | Tái sử dụng crop tranh đột phá thành công hoặc pháp trận; chỉ lên brief mới nếu cần phân biệt hình ảnh phi thăng. |
| Chuyển cảnh từ Canvas lôi kiếp sang tranh kết quả | `tribulation()` kết thúc lớp Canvas rồi bật modal; đã có tranh thành/bại và hai trạng thái đều hiển thị đúng. Thiếu nhịp nối không gian. | MISSING · P2 · Vừa | Dùng fade tàn sét và silhouette/crop có sẵn. Kiểm nhánh giảm chuyển động. |
| Nhịp chuyển động riêng cho Tu luyện/Bế quan | Tu luyện cập nhật số liệu và nhật ký; bế quan có thẻ tĩnh hoặc toast. Thiếu nhịp minh họa trước kết quả nếu muốn nhấn hành động. | MISSING · P3 · Vừa | Chỉ làm khi giúp đọc thời điểm nhận kết quả; dùng hang núi và ảnh tu sĩ hiện có. |

Các nhánh cơ duyên thường đã có biểu tượng có chủ đích. Tài sản riêng cho trang bị chỉ có căn cứ khi game có vật thể hoặc màn hình trang bị tương ứng.

## Lộ trình đề xuất

1. **P1 — Sửa liên hệ hành động và kết quả.** Dùng icon hạt cho modal gieo, sửa đường giọt và bóng tiếp xúc trong cảnh tưới/thu, tách nhánh thu nhanh khỏi lớp bình. Tái sử dụng bộ luống, hạt và 8 ảnh loài. Dùng cùng ảnh linh thảo chung ở Hành trang, Túi và Kho Linh Dược. Rút phần lặp trong toast.
2. **P1 — Nối cảnh lò với tranh kết quả.** Chỉnh tâm lò, ánh từ lửa và chuyển tiếp ở nhánh tắt lửa/nổ. Kiểm viên đan đúng công thức, kết quả thường và nhiều lượt ở desktop/mobile.
3. **P2 — Làm rõ cột mốc.** Dùng tranh sẵn cho Phi Thăng, nối lôi kiếp với kết quả; giữ đại cơ duyên hai cấp trình bày. Kiểm crop hồ sơ hai giới, icon cổng ở kích thước thật và đo dung lượng banner Linh Điền trong lần mở đầu.
4. **P3 — Củng cố kho.** Ghi nguồn và quyền của tài sản. Đánh dấu ảnh gốc, ảnh dự phòng và URL bị ghi đè để tránh tối ưu nhầm. Chỉ duyệt ảnh và animation mới sau khi thử phương án tái sử dụng.

## Kiểm kê theo tệp

**KEEP** đạt vai trò hiện hành hoặc đáng lưu làm bản dự phòng. **IMPROVE** dùng được, phần cần sửa ở tích hợp, crop, điểm neo, dung lượng hoặc sắc độ nhẹ. **REPLACE** đổi hình đang hiển thị trong đúng ngữ cảnh đã nêu vì khác hệ đáng kể. **MISSING** là nhu cầu chưa có tác phẩm hoặc hiệu ứng; xem bảng riêng ở trên. **P1/P2/P3** lần lượt là lượt ưu tiên, lượt sau và khi có nhu cầu. **Thấp/Vừa/Cao** ước lượng theo phạm vi chỉnh ảnh/tích hợp. Dung lượng ghi bằng byte.

| Tệp | Kích thước · tỷ lệ · định dạng · byte | Hoạt động | Cách dùng hoặc trạng thái truy vết | Chất lượng, vấn đề và hướng xử lý | Loại · ưu tiên · độ phức tạp |
|---|---|---|---|---|---|---|
| `img/alchemy-embers.webp` | 640×427 · 640:427 · WebP · 45.718 | Luyện đan | Lửa tắt trong modal, nền header mẻ luyện | Lò tắt, tro và sắc trung tính có thông tin kết quả; giữ. Mẫu trình duyệt thấy đổi địa điểm từ hang sang hiên, xử lý ở chuyển cảnh. | KEEP · P3 · Thấp |
| `img/be-quan-tu-luyen.jpg` | 960×717 · 320:239 · JPEG · 152.820 | Tu luyện | Nền nút Tu luyện, cover dưới gradient | Chủ thể ngồi và linh khí rõ ở ảnh nguồn; giữ bản nguồn và đo focal point nếu đổi kích thước nút. | KEEP · P3 · Thấp |
| `img/bi-canh.jpg` | 720×480 · 3:2 · JPEG · 66.454 | Cơ duyên / nhận diện | Tranh đại cơ duyên; favicon, OG và icon manifest | Cổng sáng tạo khung tự nhiên, modal giữ toàn ảnh. Ở icon vuông rất nhỏ, nhiều chi tiết; dùng crop riêng từ cổng khi tối ưu nhận diện. | IMPROVE · P2 · Thấp |
| `img/chi-diem.jpg` | 660×440 · 3:2 · JPEG · 74.280 | Cơ duyên | Tranh Kỳ ngộ cao nhân theo khóa mentor của V2 | Nhân vật gần, ánh sáng dịu; giữ cùng tỷ lệ 3:2, thử bố cục mobile khi chạm nhánh. | KEEP · P3 · Thấp |
| `img/cinema/furnace.webp` | 480×433 · 480:433 · WebP · 73.076 | Luyện đan | Sprite lò, ghép nắp và lửa trên nền hang | Vật liệu đồng và ngọc đọc rõ. Giữ ảnh; chỉnh ánh phản và bóng dưới chân tại lớp ghép. | KEEP · P3 · Thấp |
| `img/cinema/garden-bed-hole.webp` | 1280×720 · 16:9 · WebP · 80.642 | Gieo hạt | Nền riêng lúc gieo, cover trong khung cinematic | Hốc thật đọc được và khớp bản luống phủ; giữ. | KEEP · P3 · Thấp |
| `img/cinema/garden-bed.webp` | 1280×720 · 16:9 · WebP · 75.854 | Linh Điền | Nền tưới/thu, lớp phủ đất khi gieo | Luống có điểm tụ và màu nhất quán; giữ cặp với bản có hốc, kiểm ghép hai lớp ở mép hốc. | KEEP · P3 · Thấp |
| `img/cinema/gourd.webp` | 449×480 · 449:480 · WebP · 61.020 | Linh Điền | Sprite tưới và ảnh lớn tab Bình Dưỡng Linh | Chất liệu khớp ngọc; lớp tưới đứng cách rễ, giọt và miệng bình rời thị giác. Giữ ảnh, sửa điểm neo, quỹ đạo và độ sáng. | IMPROVE · P1 · Vừa |
| `img/cinema/herb.webp` | 448×480 · 14:15 · WebP · 84.066 | Thu hái / luyện đan | Sprite thu nhanh ven núi, linh thảo đưa vào lò, ảnh kho Linh Dược rỗng | Cây có rễ và bóng sắc nét; dùng biến đổi quanh gốc khi cần gắn cây vào nền. | KEEP · P3 · Thấp |
| `img/cinema/lid.webp` | 480×434 · 240:217 · WebP · 42.438 | Luyện đan | Sprite nắp độc lập trên lò | Màu và chi tiết khớp lò; giữ origin theo miệng lò trong từng frame. | KEEP · P3 · Thấp |
| `img/cinema/spirit-seed.webp` | 320×320 · 1:1 · WebP · 11.232 | Gieo hạt | Sprite hạt rơi vào hốc, WebP alpha | Dáng hạt chưa nảy mầm và màu vàng đất rõ; giữ, tái sử dụng cho kết quả gieo nếu phù hợp. | KEEP · P3 · Thấp |
| `img/cultivator-portrait-female.webp` | 288×320 · 9:10 · WebP · 25.516 | Chân dung dự phòng | Chưa thấy tham chiếu runtime, ảnh nữ đời trước | Nét cọ phù hợp, trời xanh và đào hồng khác cặp đạo sĩ hiện hành; giữ dự phòng cùng cặp. | KEEP · P3 · Thấp |
| `img/cultivator-portrait.webp` | 288×320 · 9:10 · WebP · 11.266 | Chân dung dự phòng | Chưa thấy tham chiếu runtime, ảnh nam đời trước | Chân dung tối và mực có chiều sâu; giữ dự phòng cùng cặp, tránh trộn với một ảnh duy nhất từ cặp hiện hành. | KEEP · P3 · Thấp |
| `img/dan-thanh-cong.jpg` | 720×480 · 3:2 · JPEG · 45.530 | Luyện đan | Tranh đan thành thượng/cực phẩm, modal | Viên vàng là tâm sáng, hợp tiên hiệp; màu chung cho nhiều công thức. Giữ tranh, bổ sung icon viên đúng công thức trong UI nếu cần phân biệt nhanh. | KEEP · P3 · Thấp |
| `img/dan-that-bai.jpg` | 720×480 · 3:2 · JPEG · 60.670 | Luyện đan dự phòng | JPG không thấy tham chiếu chính xác; nhánh lửa tắt dùng WebP khác | Tranh lò thất bại cùng nền đất vàng; giữ dự phòng, ghi rõ bối cảnh để tránh gắn sai nhánh. | KEEP · P3 · Thấp |
| `img/dao-si.jpg` | 400×400 · 1:1 · JPEG · 39.260 | Nhân vật nam | Chọn nhân vật, ảnh hồ sơ cover, bản lưu dạng tròn | Nét mặt rõ, cùng cặp ảnh nữ. Khung dọc hẹp dùng mask ngang; tinh chỉnh focal point khi mặt sát vùng mờ. | IMPROVE · P2 · Thấp |
| `img/dot-pha-thanh-cong.jpg` | 960×717 · 320:239 · JPEG · 171.107 | Đột phá | Ảnh kết quả thành công, đồng thời nền mờ tiêu đề panel | Tranh vàng ngà và mây cuộn dễ nhận; giữ, kiểm crop riêng cho dải nền. | KEEP · P3 · Thấp |
| `img/dot-pha-that-bai.jpg` | 960×717 · 320:239 · JPEG · 172.704 | Đột phá | Ảnh kết quả thất bại, dùng lại khi chết vì tâm ma | Mảng đen/đỏ đối lập thành công, toàn ảnh giữ trọng tâm. Giữ tranh cho nhánh liên quan. | KEEP · P3 · Thấp |
| `img/healing-pill.webp` | 128×128 · 1:1 · WebP · 2.186 | Hành trang dự phòng | Chưa thấy tham chiếu runtime; icon Hồi Thương hiện dùng jade/heal.jpg | Nền ngà, bình và viên nhỏ; giữ dự phòng, không trộn cùng dãy icon nền mực. | KEEP · P3 · Thấp |
| `img/hidden-relic.webp` | 640×427 · 640:427 · WebP · 59.314 | Cơ duyên | Tranh thu hoạch kỳ ngộ từ nhánh có lợi legacy | Ánh ngọc dẫn vào cổ vật; giữ, thử render nhánh hiếm riêng. | KEEP · P3 · Thấp |
| `img/icons/journal/adverse.svg` | viewBox 24×24 · 1:1 · SVG · 266 | Bất lợi | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Tam giác đỏ giữ nghĩa nguy hiểm, rõ ở kích thước nhỏ. | KEEP · P3 · Thấp |
| `img/icons/journal/alchemy.svg` | viewBox 24×24 · 1:1 · SVG · 301 | Luyện đan | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Ngọn lửa cam dễ nhận trong nhật ký, phù hợp hành động. | KEEP · P3 · Thấp |
| `img/icons/journal/breakthrough.svg` | viewBox 24×24 · 1:1 · SVG · 302 | Đột phá | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Hình thoi vàng và viền sáng đồng nhất màu cột mốc. | KEEP · P3 · Thấp |
| `img/icons/journal/cultivation.svg` | viewBox 24×24 · 1:1 · SVG · 342 | Tu luyện | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Hoa sen xanh đọc rõ, cùng ngôn ngữ biểu tượng tu hành. | KEEP · P3 · Thấp |
| `img/icons/journal/drought.svg` | viewBox 24×24 · 1:1 · SVG · 269 | Đại hạn | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Mặt trời cam nổi bật, giữ hình khối cho sự kiện khô hạn. | KEEP · P3 · Thấp |
| `img/icons/journal/encounter.svg` | viewBox 24×24 · 1:1 · SVG · 271 | Gặp gỡ | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Bong bóng xanh lam khá tươi khi đứng cạnh viền vàng. Giảm bão hòa nhẹ, giữ dáng. | IMPROVE · P2 · Thấp |
| `img/icons/journal/fortune.svg` | viewBox 24×24 · 1:1 · SVG · 292 | Cơ duyên | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Sao vàng rõ trên hai nền, giữ. | KEEP · P3 · Thấp |
| `img/icons/journal/healing.svg` | viewBox 24×24 · 1:1 · SVG · 291 | Hồi phục | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Trái tim có dấu cộng, rõ hơn chỉ đổi màu theo trạng thái. | KEEP · P3 · Thấp |
| `img/icons/journal/herb.svg` | viewBox 24×24 · 1:1 · SVG · 265 | Dược liệu | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Lá xanh có gân và dáng rõ ở cỡ nhật ký. | KEEP · P3 · Thấp |
| `img/icons/journal/injury.svg` | viewBox 24×24 · 1:1 · SVG · 247 | Thương thế | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Dấu cộng đỏ nổi bật. Giữ tương phản và nhãn thương thế. | KEEP · P3 · Thấp |
| `img/icons/journal/ordinary.svg` | viewBox 24×24 · 1:1 · SVG · 279 | Sự kiện thường | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Cuộn giấy nâu ngà, hợp màu vàng cổ. | KEEP · P3 · Thấp |
| `img/icons/journal/treasure.svg` | viewBox 24×24 · 1:1 · SVG · 254 | Bảo vật | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Tinh thể lam sáng cạnh các icon trầm. Cân bão hòa với bộ đá ngọc. | IMPROVE · P2 · Thấp |
| `img/icons/journal/tribulation.svg` | viewBox 24×24 · 1:1 · SVG · 254 | Thiên kiếp | SVG 24×24 theo khóa nhật ký; có thể dùng làm icon cơ duyên 48 px | Tia sét tím có silhouette khác lửa. Giảm sắc neon nhẹ nếu cần đi cùng tranh kiếp. | IMPROVE · P2 · Thấp |
| `img/jade/bag.jpg` | 152×152 · 1:1 · JPEG · 5.029 | Túi trữ vật | Icon nút túi và tiêu đề modal | Túi vàng rõ trên nền tối, đồng nhất điểm truy cập và panel. | KEEP · P3 · Thấp |
| `img/jade/bottle.jpg` | 152×152 · 1:1 · JPEG · 4.424 | Bình dưỡng dự phòng | Chưa thấy tham chiếu runtime; trùng vai trò với sprite bình | Hợp bộ ngọc; giữ tùy chọn icon nhỏ, tránh gửi ảnh song song nếu không dùng. | KEEP · P3 · Thấp |
| `img/jade/break.jpg` | 152×152 · 1:1 · JPEG · 2.953 | Đan đột phá | Công thức, Hành trang, Túi, Đan Đạo và sprite viên đan | Viên vàng chung nhiều cảnh giới; giữ, phân biệt bằng tên và cấp. | KEEP · P3 · Thấp |
| `img/jade/cloud.svg` | viewBox 80×60 · 4:3 · SVG · 288 | Masthead / Đột phá | Họa tiết mây trên tiêu đề và góc panel | SVG vàng cổ mảnh, hợp trang trí lặp nhẹ. | KEEP · P3 · Thấp |
| `img/jade/cult.jpg` | 152×152 · 1:1 · JPEG · 3.638 | Tu luyện | Hình tu sĩ ngồi trên nút Tu luyện | Dáng và màu sáng rõ ở cỡ nhỏ, phối hợp nền hang. | KEEP · P3 · Thấp |
| `img/jade/detox.webp` | 256×256 · 1:1 · WebP · 24.950 | Thanh Độc Đan | Thẻ cơ chế Đan Đạo, ảnh công thức, icon túi và viên đan | Alpha cho hai chủ đề, lá xanh phân biệt nhóm thuốc. | KEEP · P3 · Thấp |
| `img/jade/essence.webp` | 256×256 · 1:1 · WebP · 25.594 | Tinh Nguyên Đan | Ảnh công thức, icon túi và viên đan | Viên tím và viền vàng rõ, giữ. | KEEP · P3 · Thấp |
| `img/jade/formation.jpg` | 520×520 · 1:1 · JPEG · 76.371 | Đột phá | Tranh pháp trận trong panel, cover có focal point | Ảnh vuông giữ vòng trận và người ngồi trong mẫu desktop; kiểm lại khi đổi bố cục. | KEEP · P3 · Thấp |
| `img/jade/heal.jpg` | 152×152 · 1:1 · JPEG · 2.804 | Hồi Thương Đan | Công thức, kho, Đan Đạo và viên đan | Nền mực và viên đỏ cùng dòng icon, giữ. | KEEP · P3 · Thấp |
| `img/jade/herb.jpg` | 152×152 · 1:1 · JPEG · 3.778 | Dược liệu chung | Nút thu hái, hành trang, chữa thương và ảnh kết quả thu nhanh | Cây xanh sáng trên mực cho icon nhỏ; dùng lại tại kho để nhận diện đồng nhất. | KEEP · P3 · Thấp |
| `img/jade/mark-bag.svg` | viewBox 24×24 · 1:1 · SVG · 180 | Dấu UI | Glyph vàng tại tiêu đề Hành trang; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-cauldron.svg` | viewBox 24×24 · 1:1 · SVG · 271 | Dấu UI | Glyph vàng tại tiêu đề Luyện đan; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-flame.svg` | viewBox 24×24 · 1:1 · SVG · 203 | Dấu UI | Glyph vàng tại tiêu đề Đột phá; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-hourglass.svg` | viewBox 24×24 · 1:1 · SVG · 260 | Dấu UI | Glyph vàng tại chỉ số Thọ nguyên; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-leaf.svg` | viewBox 24×24 · 1:1 · SVG · 156 | Dấu UI | Glyph vàng tại chỉ số tốc độ Tu luyện; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-lotus.svg` | viewBox 24×24 · 1:1 · SVG · 246 | Dấu UI | Glyph vàng tại Linh căn và tiêu đề Tu hành; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-mountain.svg` | viewBox 24×24 · 1:1 · SVG · 141 | Dấu UI | Glyph vàng tại tiêu đề Ngoại du; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-scroll.svg` | viewBox 24×24 · 1:1 · SVG · 208 | Dấu UI | Glyph vàng tại tiêu đề Nhật ký; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-spark.svg` | viewBox 24×24 · 1:1 · SVG · 188 | Dấu UI | Glyph vàng tại chỉ số Tu vi; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-spiral.svg` | viewBox 24×24 · 1:1 · SVG · 227 | Dấu UI | Glyph vàng tại chỉ số Đạo Duyên; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-sprout.svg` | viewBox 24×24 · 1:1 · SVG · 164 | Dấu UI | Glyph vàng tại tiêu đề Dưỡng linh; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-swords.svg` | viewBox 24×24 · 1:1 · SVG · 211 | Dấu UI | Glyph vàng tại dấu nối hai cảnh giới ở panel Đột phá; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/mark-yin.svg` | viewBox 24×24 · 1:1 · SVG · 301 | Dấu UI | Glyph vàng tại chỉ số Thể chất; SVG một màu | Silhouette gọn và đúng hệ dấu, giữ độ rõ ở cỡ chỉ số. | KEEP · P3 · Thấp |
| `img/jade/moon.jpg` | 1500×500 · 3:1 · JPEG · 77.501 | Banner chính | Ảnh masthead cover 3:1 dưới gradient | Cụm kiến trúc phía trái còn nhìn được ở mobile; giữ. | KEEP · P3 · Thấp |
| `img/jade/qi.jpg` | 152×152 · 1:1 · JPEG · 2.858 | Tụ Linh Đan | Công thức, kho, Đan Đạo và viên đan | Viên xanh trên mực sắc ở cỡ chip; chỉ dùng cỡ lớn có nền chuyển tiếp. | KEEP · P3 · Thấp |
| `img/jade/rank.webp` | 256×256 · 1:1 · WebP · 26.060 | Đan Đạo | Icon tiêu đề thẻ Luyện Đan Sư | Phù hiệu vàng, alpha sạch và hình ngọn lửa dễ nhận. | KEEP · P3 · Thấp |
| `img/jade/recipe.webp` | 256×256 · 1:1 · WebP · 24.146 | Đan Đạo | Icon tiêu đề thẻ Đan Phương | Cuộn giấy ngà và ngọc xanh ăn khớp với vật phẩm khác. | KEEP · P3 · Thấp |
| `img/jade/stone.jpg` | 152×152 · 1:1 · JPEG · 3.794 | Linh thạch | Chỉ số, nút bày trận, Hành trang/Túi | Đá xanh có silhouette rõ, giữ một nguồn đang hoạt động. | KEEP · P3 · Thấp |
| `img/linh-duoc/bang-tam.webp` | 224×224 · 1:1 · WebP · 33.976 | Băng Tâm Thảo | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua tinh thể xanh băng. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-duoc/garden.webp` | 1248×624 · 2:1 · WebP · 202.954 | Linh Điền | Banner header cover dưới gradient | Tranh vườn đẹp; 202.954 B trên dải ngắn. Đo lợi ích của WebP nhỏ hơn và crop riêng nếu tốn tải lần đầu. | IMPROVE · P2 · Thấp |
| `img/linh-duoc/hoa-linh-chi.webp` | 224×224 · 1:1 · WebP · 23.912 | Hỏa Linh Chi | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua cụm nấm đỏ cam. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-duoc/huyen-tam.webp` | 224×224 · 1:1 · WebP · 26.102 | Huyền Tâm Liên | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua chuông rủ xanh lạnh. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-duoc/kim-quang.webp` | 224×224 · 1:1 · WebP · 27.794 | Kim Quang Thảo | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua hoa vàng và lá dài. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-duoc/ngoc-sam.webp` | 224×224 · 1:1 · WebP · 29.438 | Ngọc Linh Sâm | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua rễ vàng xòe và chùm quả. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-duoc/thanh-nguyen.webp` | 224×224 · 1:1 · WebP · 27.020 | Thanh Nguyên Thảo | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua lá xanh và quả nhỏ. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-duoc/thien-huong.webp` | 224×224 · 1:1 · WebP · 25.628 | Thiên Hương Thảo | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua cụm hoa nhỏ màu hồng. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-duoc/tu-linh.webp` | 224×224 · 1:1 · WebP · 24.136 | Tử Linh Hoa | Ảnh alpha trong ô, kho, ảnh xem hạt và kết quả Linh Điền theo ID loài | Nhận dạng qua sen tím và lá nổi. Giữ tranh; dùng điểm gốc phù hợp khi thu nhỏ theo tiến độ. | KEEP · P3 · Thấp |
| `img/linh-thao-truong-thanh.jpg` | 720×480 · 3:2 · JPEG · 65.830 | Dược liệu dự phòng | Khai báo IMG.ltTruong, chưa thấy lời gọi khóa đó trong runtime | Cây trưởng thành nằm trong cảnh; giữ để dùng làm tranh, kết quả Linh Điền hiện dùng từng loài. | KEEP · P3 · Thấp |
| `img/linh-thao.jpg` | 720×480 · 3:2 · JPEG · 51.916 | Dược liệu dự phòng | Khai báo IMG.herb, chưa thấy lời gọi khóa đó trong runtime | Nét vẽ cây trên sườn đá rõ; giữ dự phòng cho ngữ cảnh dược liệu hiếm. | KEEP · P3 · Thấp |
| `img/luyen-dan-thanh-cong.jpg` | 720×480 · 3:2 · JPEG · 56.397 | Luyện đan | Tranh modal đan thường thành công | Lò còn lửa ở cảnh khác cảnh hang; giữ minh họa kết quả và làm mềm điểm cắt. | KEEP · P3 · Thấp |
| `img/luyen-dan-that-bai.jpg` | 720×480 · 3:2 · JPEG · 62.462 | Luyện đan | Tranh modal nhánh nổ lò | Mảnh lò và tro nói rõ vụ nổ; giữ tranh, xác nhận nhánh burst riêng trước khi sửa. | KEEP · P3 · Thấp |
| `img/mountain-retreat.webp` | 1280×400 · 16:5 · WebP · 65.774 | Hồ sơ / cinematic | Fallback hồ sơ/bản lưu và nền cinematic mặc định | Panorama 3,2:1 bị lấy lát hẹp ở hồ sơ mobile, ảnh vẫn đúng tỷ lệ ở cảnh rộng. Giữ ảnh, chọn crop dọc có chủ thể nếu cần. | IMPROVE · P2 · Thấp |
| `img/mysterySeed.png` | 96×96 · 1:1 · PNG · 11.808 | Linh Điền / cơ duyên | Icon túi cho Hạt giống bí ẩn, ảnh giai đoạn đầu trong ô, ảnh rỗng tab Hạt giống | Hạt đã có mầm, tên hạt đặc biệt và trạng thái chung dễ nhập nhằng. Giữ vai trò vật phẩm cơ duyên; dùng icon hạt cinematic hoặc biến thể giai đoạn có chỉ định. | IMPROVE · P1 · Thấp |
| `img/nhap-dao.jpg` | 800×1200 · 2:3 · JPEG · 175.987 | Màn vào game | Nền dọc entry-cover cover | Tranh núi mực đúng tông, crop theo chiều cao khung đổi theo màn hình. Ghi tiêu điểm cho desktop và mobile, giữ ảnh. | IMPROVE · P2 · Thấp |
| `img/nu-dao-si.jpg` | 400×400 · 1:1 · JPEG · 36.120 | Nhân vật nữ | Chọn nhân vật, ảnh hồ sơ cover, bản lưu dạng tròn | Cặp phục trang và ánh sáng ăn khớp ảnh nam. Cân crop dải dọc với vùng mặt và mask. | IMPROVE · P2 · Thấp |
| `img/qi-pill.webp` | 128×128 · 1:1 · WebP · 1.498 | Hành trang dự phòng | Chưa thấy tham chiếu runtime; Tụ Linh Đan dùng jade/qi.jpg | Nền giấy, viên xanh và đĩa khác hệ icon ngọc. Giữ làm ảnh dự phòng có nhãn. | KEEP · P3 · Thấp |
| `img/retreat-cave.webp` | 640×427 · 640:427 · WebP · 55.392 | Bế quan / luyện đan | Modal bế quan, nền nút, nền cinematic lò và header Đan Đạo | Hang đá và bồ đoàn là neo không gian tốt. Giữ ảnh; lớp lò thêm bóng trên bồ đoàn. | KEEP · P3 · Thấp |
| `img/scrollFragment.png` | 96×96 · 1:1 · PNG · 13.467 | Công pháp / túi | Icon Mảnh tàn quyển qua IMG và EventEngine | Dáng cuộn giấy ngà nhận ra ở cỡ nhỏ, hạn chế phóng từ 96 px. | KEEP · P3 · Thấp |
| `img/spirit-gourd.webp` | 168×168 · 1:1 · WebP · 2.012 | Bình dưỡng dự phòng | Chưa thấy tham chiếu runtime, Bình Dưỡng Linh dùng sprite gourd | Bình đá trầm khác bình ngọc hiện tại; ghi là biến thể dự phòng. | KEEP · P3 · Thấp |
| `img/spirit-herb.webp` | 128×128 · 1:1 · WebP · 2.382 | Kho Linh Dược | Ảnh hàng Linh thảo chung trong Kho Linh Dược | Nền ngà đặc và kiểu minh họa nhạt tách khỏi icon ngọc hiển thị cùng vật phẩm ở Hành trang. Dùng lại jade/herb.jpg cho hàng kho; giữ tệp cũ trong dự phòng. | REPLACE · P1 · Thấp |
| `img/spirit-stone.webp` | 128×128 · 1:1 · WebP · 1.936 | Linh thạch dự phòng | URL trong CSS sớm; selector sau đổi sang jade/stone.jpg | Mẫu mực nhạt trên giấy ngà khác icon đá xanh hiện hành. Ghi nhận bị cascade ghi đè. | KEEP · P3 · Thấp |
| `img/tham-hiem-bi-canh.jpg` | 960×717 · 320:239 · JPEG · 158.553 | Ngoại du | Banner panel, header nhiều lượt và modal một lượt | Cổng và núi rõ trên banner thấp đã chụp; modal dùng ảnh lớn hơn. Giữ, kiểm vị trí cổng khi đổi tỷ lệ. | KEEP · P3 · Thấp |
| `img/thu-hoach-ky-ngo.jpg` | 720×480 · 3:2 · JPEG · 64.117 | Cơ duyên dự phòng | Chưa thấy tham chiếu runtime; khóa kyngo hiện dùng hidden-relic.webp | Tranh người mở rương có câu chuyện riêng; giữ làm phương án dự phòng. | KEEP · P3 · Thấp |
| `img/violetFlower.png` | 96×96 · 1:1 · PNG · 12.019 | Hoa tím / túi | Icon vật phẩm từ chuỗi Hạt giống bí ẩn | Dáng hoa tím dễ nhận, 96 px đủ cho hàng gọn; giữ. | KEEP · P3 · Thấp |

### Nguồn lưu trong kho đối chiếu

Nguồn gốc, ngày tạo và quyền tái sử dụng chưa được xác minh cho cả nhóm. Các nhận định về vai trò dựa trên tên tệp, metadata, vị trí lưu và đối chiếu với phiên bản dùng trong game.

| Tệp | Kích thước · tỷ lệ · định dạng · byte | Hoạt động | Cách dùng | Nhận định | Loại · ưu tiên · độ phức tạp |
|---|---|---|---|---|---|
| `art-review/originals/bi-canh.jpg` | 306×550 · 153:275 · JPEG · 59.075 | Cơ duyên | Bản nguồn ngoài đường dẫn runtime | Tham chiếu nguồn dọc cho cổng bí cảnh; ảnh runtime tương ứng đã đổi bố cục ngang. | KEEP · P3 · Thấp |
| `art-review/originals/dan-thanh-cong.jpg` | 800×800 · 1:1 · JPEG · 95.687 | Luyện đan | Bản nguồn ngoài đường dẫn runtime | Nguồn vuông của kết quả thành công; giữ để đối chiếu các biến thể. | KEEP · P3 · Thấp |
| `art-review/originals/dan-that-bai.jpg` | 600×800 · 3:4 · JPEG · 57.537 | Luyện đan | Bản nguồn ngoài đường dẫn runtime | Nguồn dọc chủ đề thất bại; giữ làm tư liệu khi so sánh cảnh lửa tắt. | KEEP · P3 · Thấp |
| `art-review/originals/linh-thao-truong-thanh.jpg` | 320×848 · 20:53 · JPEG · 73.455 | Dược liệu | Bản nguồn ngoài đường dẫn runtime | Nguồn dọc cây trưởng thành; tỷ lệ dài, giữ làm tư liệu. | KEEP · P3 · Thấp |
| `art-review/originals/linh-thao.jpg` | 720×720 · 1:1 · JPEG · 100.715 | Dược liệu | Bản nguồn ngoài đường dẫn runtime | Nguồn vuông chủ đề linh thảo; lưu để đối chiếu ảnh ngang runtime. | KEEP · P3 · Thấp |
| `art-review/originals/luyen-dan-thanh-cong.jpg` | 330×866 · 165:433 · JPEG · 79.982 | Luyện đan | Bản nguồn ngoài đường dẫn runtime | Nguồn dọc của thẻ luyện đan thành công; giữ dấu mốc bố cục cũ. | KEEP · P3 · Thấp |
| `art-review/originals/luyen-dan-that-bai.jpg` | 320×852 · 80:213 · JPEG · 67.458 | Luyện đan | Bản nguồn ngoài đường dẫn runtime | Nguồn dọc của thẻ luyện đan thất bại; giữ để so sánh nhánh nổ. | KEEP · P3 · Thấp |
| `art-review/originals/thu-hoach-ky-ngo.jpg` | 322×556 · 161:278 · JPEG · 56.522 | Cơ duyên | Bản nguồn ngoài đường dẫn runtime | Nguồn dọc về kỳ ngộ, dùng để đối chiếu biến thể runtime. | KEEP · P3 · Thấp |

Thông tin nguồn hiện có nằm trong `GAME_ASSET_REGISTER.csv`. Tệp này ghi ba tài sản cảnh gieo có nguồn ImageGen tích hợp. Nguồn và quyền của phần lớn ảnh cần xác nhận qua hồ sơ dự án. Chất lượng thị giác và việc ảnh đã có trong kho không tự xác lập quyền sử dụng.

## Triển khai đã hoàn thành — 03/12/2026

Các bảng phía trên là mốc kiểm kê được duyệt. Bảng dưới ghi kết quả triển khai trên chính mốc đó. Giữ đủ **83 KEEP**, xử lý **11/11 IMPROVE**, thay cách dùng của **1/1 REPLACE** và đáp ứng **5/5 MISSING**. Mã băm SHA-256 của 87 tệp gốc trong `img/` xác nhận chỉ ba SVG thuộc nhóm IMPROVE được sửa trực tiếp. Các ảnh gốc và tám ảnh nguồn lưu đối chiếu vẫn còn trong kho.

### Giai đoạn 3 — Tạo và tối ưu tài sản

| Tài sản mới | Thông số | Nguồn và sử dụng |
|---|---|---|
| `img/linh-duoc/seedling.webp` | 240×240 · WebP alpha · 10.544 B | ImageGen tích hợp, ảnh gốc mới. Căn lại gốc cây và xuất WebP cho pha nảy mầm trong ô, hoạt cảnh dưỡng và ảnh kết quả. |
| `img/linh-duoc/garden-banner.webp` | 1008×336 · WebP · 98.824 B | Crop 3:1 từ `img/linh-duoc/garden.webp`. Dùng cho tiêu đề Linh Điền. Giảm 104.130 B, khoảng 51,3%, so với ảnh trước đó. |
| `img/mountain-retreat-profile.webp` | 288×320 · WebP · 18.926 B | Crop dọc có đình từ `img/mountain-retreat.webp`, dùng cho hồ sơ và ô lưu khi chưa chọn chân dung. |
| `img/bicanh-icon.png` | 32×32 · PNG · 3.307 B | Crop vuông cổng từ `img/bi-canh.jpg` cho favicon. |
| `img/bicanh-icon.webp` | 192×192 · WebP · 15.498 B | Cùng crop cổng cho icon trong manifest. Modal và OG vẫn dùng tranh ngang. |

Năm tệp mới có tổng dung lượng **147.099 B**. Chromium tải và decode thành công cả năm, xác nhận kênh alpha trong suốt ở góc sprite cây non và đúng đường dẫn icon trong manifest. Các bản crop kế thừa tình trạng quyền sử dụng của ảnh nguồn. Prompt ImageGen mô tả một cây non tiên hiệp nguyên gốc với ba lá non và hai lá mầm, màu rêu/ngọc trầm, nét cọ mực pha màu, ánh sáng khuếch tán từ trên trái, góc nhìn hơi từ trên và gốc cây có điểm neo rõ. Yêu cầu nền alpha, không có chậu, đất, rễ lộ, nền cảnh, chữ hoặc quầng sáng.

### Giai đoạn 4–5 — Hoạt cảnh và giao diện

| Phân loại theo kiểm kê | Hạng mục và thay đổi thực tế |
|---|---|
| IMPROVE 1–3 | `bi-canh.jpg` có hai crop nhận diện, `garden.webp` có banner nhẹ hơn, `mountain-retreat.webp` có crop dành riêng cho hồ sơ dọc. |
| IMPROVE 4–6 | `dao-si.jpg`, `nu-dao-si.jpg` có focal point riêng và mép mask được nới cho vùng mặt. `nhap-dao.jpg` có vị trí ảnh theo khung desktop/mobile. |
| IMPROVE 7–9 | `encounter.svg`, `treasure.svg`, `tribulation.svg` giảm sắc bão hòa, giữ hình và vai trò hiện có. |
| IMPROVE 10–11 | `cinema/gourd.webp` cố định tâm xoay tại miệng bình, giọt rơi về vị trí gốc và đất sẫm khi chạm. `mysterySeed.png` chỉ còn vai trò hạt của cơ duyên, còn hạt thường dùng sprite gieo sẵn có. |
| REPLACE 1 | Hàng Linh thảo chung dùng trực tiếp `IMG.itemHerb` như Hành trang và Túi trữ vật. `spirit-herb.webp` còn trong kho dự phòng. |
| MISSING 1 | Hạt, cây non và cây trưởng thành có hình riêng tại ngưỡng 25% và 55% hiện có. Hoạt cảnh dưỡng chuyển giao giữa hai ảnh tại cùng điểm neo. Cảnh thu thay đổi bóng gốc và thêm bụi đất khi nhấc cây. |
| MISSING 2 | Thu nhanh ven núi dùng một lớp tranh cây có sẵn với chuyển động camera và bụi cục bộ. Cây nằm trong cùng tranh với đất và sườn núi, bỏ lớp bình tưới và sprite nổi của cảnh cũ. |
| MISSING 3 | Phi Thăng dùng lại tranh đột phá thành công trong modal, giữ nút “Xem lại hành trình”. |
| MISSING 4 | Lôi kiếp dùng tranh pháp trận như lớp nền tan mép, căn tia sét về tâm cảnh, tắt Canvas dần rồi hiện thẻ thành/bại. |
| MISSING 5 | Tu luyện tay có nhịp báo tiến độ 2,1 giây trên vòng tu vi. Tranh Bế quan lên sáng nhẹ 2,2 giây trong chính modal đang có. |

Bảng kết quả gieo dùng ảnh hạt. Luyện đan giảm độ sáng vùng chân lò, hạ ánh than trước kết quả tắt lửa và thêm icon đan thật cho mẻ thành công. Toast Bế quan bỏ tiêu đề lặp và giữ các dòng chi tiết. Đường đi của nút Bỏ qua, Tiếp tục và Xem lại hành trình được giữ; các thay đổi thị giác dùng CSS, Canvas và Web Animations của trình duyệt. Không thay công thức, xác suất, tiến độ hay cấu trúc lưu.

### Giai đoạn 6 — Kiểm tra và ảnh đối chiếu

| Hạng mục | Trước | Sau |
|---|---|---|
| Gieo hạt, 390 px | Ảnh cây trong kết quả | Ảnh đúng giai đoạn hạt |
| Dưỡng, 390 px | Bình và cây | Giọt rơi về gốc, kết quả cây non |
| Thu nhanh, 390 px | Bình tưới trên nền núi | Cây trong cảnh ven núi |
| Luyện đan, 1440 px | Lò, kết quả | Lò, kết quả có icon đan |
| Chân dung, 390 px | Ảnh nữ | Focal point nữ, hồ sơ dự phòng có đình |
| Lôi kiếp, 1440 px | Canvas | Canvas và pháp trận, kết quả thất bại |
| Phi Thăng, 390 px | Nhánh `deathCard()` từng đặt ảnh rỗng | Modal có tranh và nút xem lại |
| Thông báo, 390 px | Tên hoạt động lặp | Một tên, giữ số liệu |

- Playwright/Chromium kiểm 1440×900, 768×1024, 390×844 và 375×812. Kiểm chéo Thanh Mặc/Huyền Mặc cho kết quả gieo, xác nhận nút và vùng chạm nằm trong viewport. Kiểm cả chờ hoạt cảnh kết thúc, bỏ qua, trả focus, tưới/thu theo đúng dữ liệu và lưu/tải vườn.
- Ba nhánh luyện đan, nhịp Tu luyện/Bế quan, hai kết quả lôi kiếp, đường giảm chuyển động, Phi Thăng và nút xem lại đều qua kiểm tra đích. Kiểm thêm Cửu Thiên Lôi Kiếp đủ 9 đạo, Phi Thăng qua đột phá thực tế và Đạo Duyên +43. Cửu Thiên Lôi Kiếp. Bản lưu mô phỏng dữ liệu cũ thiếu `gender`, `garden` và `herbGrades` vẫn tiếp tục được, với ảnh fallback mới. Dữ liệu QA được cô lập trong ngữ cảnh trình duyệt.
- Trong 70 ảnh sau triển khai, kiểm tra không ghi nhận ảnh DOM hỏng, tràn ngang cấp tài liệu, lỗi JavaScript hoặc phản hồi HTTP lỗi. Một số khung cinematic được chụp tại thời điểm cố định bằng Playwright. Các mốc ảnh trước lấy từ bản kiểm kê. Các nhánh thành/bại dùng fixture xác suất để tái lập. Chưa đo trên thiết bị thật, mạng chậm hoặc chạy toàn bộ QA-01–QA-09. Quyền ảnh gốc kế thừa hồ sơ hiện có.
- Kết quả Playwright và ảnh minh chứng nằm trong thư mục kiểm tra cục bộ `art-review/`.

Tệp mã và cấu hình thuộc lượt này gồm `css/effects.css`, `css/field-guide.css`, `css/garden.css`, `js/activity-cards.js`, `js/alchemy.js`, `js/fx.js`, `js/game.js`, `js/garden-ui.js`, `js/tribulation.js`, `index.html` và `manifest.webmanifest`. Ba SVG chỉnh màu, năm tệp ảnh mới và các bản ghi nguồn nằm trong [sổ tài sản](GAME_ASSET_REGISTER.csv).
