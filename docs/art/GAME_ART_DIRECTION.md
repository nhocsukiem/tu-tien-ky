# Định hướng mỹ thuật — Tu Tiên Ký

## Đạo Cơ V2.4.0 · Phase 5

Đợt Đạo Cơ dùng cùng bảng màu ngọc, mực, vàng cổ và giấy ngà bên dưới. Bốn ảnh động chuẩn bị là crop từ tranh người dùng cung cấp, 540×324, 8 khung lặp 2 giây; ảnh tĩnh 360×215 dùng khi bật Giảm hiệu ứng hoặc hệ điều hành yêu cầu giảm chuyển động. Chuyển động chỉ là nhịp sáng cục bộ và phóng nhẹ, không diễn giải lại kết quả gameplay. Hai tranh cơ duyên là cảnh 720 px, ba tranh mốc là hình riêng. Văn bản và chỉ số luôn là DOM. Nguồn và kích thước cụ thể nằm trong [kiểm kê](GAME_ASSET_AUDIT.md).

Thẻ Đạo Cơ luôn hiện bốn thanh điểm, phẩm dự kiến và bốn thumbnail thao tác. Khung Đột phá nằm sau Luyện đan theo bố cục cũ. Giữ bố cục hai cột trên desktop, cuộn riêng Nhật ký và cuộn trang tự nhiên trên mobile. Không cắt nội dung bằng `overflow:hidden`; tranh Đột phá và kết quả dùng tỷ lệ khung phù hợp, thumbnail thao tác được crop có chủ đích.

Các quy tắc hình ảnh áp dụng khi chỉnh giao diện hoặc tài sản. Số đo và đề xuất từ lượt kiểm kê cũ nằm trong [kiểm kê mỹ thuật](GAME_ASSET_AUDIT.md); cần đối chiếu lại với mã hiện hành trước khi xem là việc đang mở.

Áp dụng cho nội dung mới và khi chỉnh một màn hình có sẵn. Đọc cùng [kiểm kê mỹ thuật](GAME_ASSET_AUDIT.md) để biết tài sản nào đã đạt chuẩn, tài sản nào cần chỉnh tích hợp và bề mặt nào còn thiếu. Tu Tiên Ký dùng mỹ thuật tiên hiệp bán hiện thực, vẽ tay, với cảnh núi mực, pháp khí ngọc và giao diện vàng cổ đã có trong game.

## Nền tảng hình ảnh

- **Thiên nhiên có chiều sâu.** Dùng sương nhạt và núi xa ít tương phản, giữ tiền cảnh rõ ở nơi người chơi nhìn hoặc thao tác. Ưu tiên chất liệu đá, gỗ, đất ẩm, vải dệt và kim loại đã lên patina.
- **Đạo cụ có trọng lượng.** Vật thể có mặt tựa, bóng tiếp xúc và tỷ lệ tương quan với kiến trúc, nhân vật, luống hoặc lò. Cây, pháp khí và đan dược cùng mức độ cách điệu với cảnh.
- **Linh khí dẫn mắt.** Một điểm sáng cho một hành động. Chữ, hình dạng và biểu tượng cùng truyền đạt trạng thái để người chơi vẫn đọc được trong hai chủ đề màu.

| Vai trò | Màu tham chiếu | Áp dụng |
|---|---|---|
| Ngọc bích | `#1D6C55`, `#75C19B` | Hành động chính, linh dịch, tiến độ tích cực |
| Vàng cổ | `#B28A46`, `#E0C077` | Viền, pháp trận, điểm nhấn cấp bậc |
| Giấy ngà | `#EFE7D4`, `#F7F1E2` | Mặt giấy Thanh Mặc, chữ trên nền mực |
| Mực đen | `#09231D`, `#17211C` | Nền Huyền Mặc, chữ trên giấy, bóng |
| Tự nhiên trầm | `#66523B`, `#819186`, `#A66B58` | Đất, sương núi, đất nung và nguy hiểm |

Đây là màu tham chiếu sản xuất. Khi tích hợp, dùng biến chủ đề đang có và kiểm tra tương phản tại điểm render. Giữ nhãn thành công, thất bại, cảnh báo và phẩm chất ổn định giữa Huyền Mặc và Thanh Mặc. Lấy tỷ lệ tương phản tối thiểu 4,5:1 cho chữ thường và 3:1 cho chữ lớn làm tiêu chí duyệt.

## Ánh sáng, phối cảnh và chất liệu

- Nguồn sáng chính theo từng cảnh, thường là sáng dịu từ trên trái. Ghi hướng sáng, màu sáng và hướng bóng trong brief. Lò dùng ánh cam từ dưới làm phản quang phụ. Bóng tiếp xúc ngắn, đậm sát đế hoặc rễ rồi mềm dần.
- Dùng góc ba phần tư hơi nhìn xuống cho luống và đạo cụ thao tác. Với cảnh núi và bí cảnh, đặt đường chân trời ở khoảng một phần ba trên hoặc theo điểm tụ. Với chân dung, dùng ngang mắt hoặc cao hơn nhẹ. Định vị điểm tiếp đất trên bản phác trước khi tách lớp.
- Giữ phần nét nhất cho mắt, hạt, rễ, nắp lò hoặc phần thưởng. Đá có cạnh vỡ và bề mặt phản xạ thấp. Đất ẩm có hạt nhỏ và tông nâu lạnh. Vải có nếp theo trọng lực. Vàng cổ có vết mòn và phản sáng cục bộ. Ngọc xuyên sáng nhẹ ở mép.
- Cảnh UI: chừa vùng chữ và gradient, đặt trọng tâm trong 60% chiều rộng và 65% chiều cao trung tâm hoặc ghi focal point riêng. Ảnh mang ý nghĩa kết quả dùng toàn khung, giữ mặt, tay, rễ, vũ khí và dấu hiệu thành/bại trong vùng an toàn.

## Cảnh, nhân vật và vật phẩm

| Nhóm | Quy cách |
|---|---|
| Tu luyện, bế quan | Giữ núi mực và hang đá đang dùng. Tấm bồ đoàn, vị trí ngồi và dòng linh khí xác lập không gian. Hình Tiểu cảnh Tu luyện có thể lấy bố cục gần từ tranh đang dùng trong nút. |
| Linh Điền | Ảnh vườn toàn cảnh dùng cho đầu panel. Cảnh cận dùng cặp luống có hốc và đã lấp, cùng khung máy. Mỗi giai đoạn từ hạt tới cây trưởng thành giữ màu, dáng lá, điểm gốc và hướng sáng tương ứng. |
| Ngoại du, cơ duyên | Giữ cổng bí cảnh và đường mòn làm mốc thị giác. Đặt dấu hiệu lựa chọn ở vị trí rõ. Cơ duyên thường dùng biểu tượng 24–48 px, cảnh lớn dành cho khoảnh khắc có lựa chọn hoặc hệ quả đáng kể. |
| Luyện đan, thiên kiếp | Dùng cùng tâm lò, mép nắp và mặt sàn giữa từng khung. Tiếp nối mây và màu sét từ cảnh kiếp tới kết quả. Ở cảnh kiếp, dành vùng tối đọc phụ đề và có dấu hiệu vị trí tu sĩ. |
| Nam, nữ | Giữ cặp đạo sĩ hiện hành làm tham chiếu cho ánh sáng, nét mặt, chất vải và tỷ lệ người trưởng thành khoảng 7–8 đầu khi vẽ toàn thân. Đặt mắt hai bản ở cùng cao độ, kiểm ở ảnh cắt 52 px và dải hồ sơ. Trang phục nhiều lớp, khác dáng tóc và phụ kiện theo nhân vật. |
| Hạt, linh dược, đan dược | Hạt chưa nảy mầm có vỏ và dáng riêng, cây có bộ phận nhận dạng như lá, rễ, hoa hoặc nấm. Viên đan phân biệt bằng hình dáng, màu nhấn và nhãn DOM. Các phẩm chất dùng chung ảnh có thể đổi viền hoặc ký hiệu. |
| Linh bảo, pháp khí, hành trang | Duy trì góc ba phần tư, căn vật thể theo cùng tâm quang học, lề 10–15%. Vật phẩm hình dài chừa đủ đầu mút. Kiểm dáng ở 24, 34 và 64 px. Icon chức năng dùng SVG phẳng cỡ nhỏ. Icon vật phẩm dùng tranh sơn cùng chất liệu ngọc và kim loại. |

## Hoạt cảnh và VFX

- Mốc tham chiếu **2–4 giây**. Nhịp thông thường gồm 0–25% định vị, 25–70% hành động và 70–100% phản hồi. Hiệu ứng lôi kiếp có thể dài hơn theo số đạo, vẫn cần phụ đề tiến trình, trạng thái giảm chuyển động và thời điểm kết thúc đọc được.
- Gieo hạt: rơi theo chiều sâu và bóng thu về tâm hốc → chạm đất và khuất một phần sau mép hốc → lớp đất phủ cùng phối cảnh → hơi ngọc nhỏ tắt tại vị trí hạt. Dưỡng cây: miệng bình dẫn quỹ đạo giọt tới gốc → đất đổi sắc → cây lớn theo tiến độ thật. Thu hoạch: nhấc từ gốc, tỷ lệ theo mặt phẳng, vài hạt đất rơi và giải phóng khung nhìn bàn giao cho kết quả.
- Luyện đan: nguyên liệu xuống lòng lò → nắp khớp mép → lửa phản lên kim loại và nền → mở nắp hoặc tắt lửa, phát nổ theo kết quả. Tu luyện: nhịp thở, sương và linh khí quay nhẹ quanh người. Thiên kiếp: tích mây → sét, phản sáng ngắn → tàn sét → kết quả.
- Dùng CSS transform/opacity cho đạo cụ; mặt nạ hoặc lớp môi trường cùng camera cho che khuất. Dùng Canvas cho sét sinh trong runtime. Ưu tiên chuyển động và bóng cục bộ. Kiểm ảnh chụp đầu, giữa và cuối, rồi xem ở tốc độ bình thường. Bỏ qua và giảm chuyển động phải đưa tới cùng nội dung kết quả.

## UI, kết quả và bố cục đáp ứng

- Giữ phân cấp chữ serif hiện hành cho tên cảnh và tiêu đề. Thân bài ưu tiên font có dấu tiếng Việt rõ, 14–16 px, line-height khoảng 1,45–1,65. Số liệu quan trọng dùng khoảng cách chữ số ổn định. Nhịp khoảng cách 4/8/12/16/24 px, viền 1 px và bo 6–12 px theo mẫu đang có.
- Nút chính dùng ngọc có chữ tương phản, các nút phụ cùng hệ viền. Trạng thái hover, focus và disabled nhận ra bằng nhiều dấu hiệu. Vùng chạm mục tiêu 44×44 CSS px, kể cả nút đóng, bỏ qua và chọn tab.
- Hành trang tóm tắt tên, số lượng và phẩm chất. Túi trữ vật dùng cùng icon, kích thước và thuật ngữ, mở chi tiết khi cần. Giữ thông báo ngắn cho thao tác thường và thông tin dài trong nhật ký hoặc bảng kết quả.
- Kết quả trình bày trạng thái bằng chữ, ảnh liên quan, chênh lệch thật và nút hành động rõ. Gieo có thể dùng hạt; thu hoạch dùng ảnh đúng loài; luyện đan ghi tên viên và phẩm chất; thất bại ghi nguyên nhân, chi phí và hậu quả. Sự kiện lớn giữ tranh riêng hoặc tranh tái sử dụng đúng ngữ cảnh. Ảnh mới chứa phần minh họa, chữ tiếng Việt đặt trong DOM.
- Desktop có thể chia tranh và nội dung hai cột. Mobile xếp một cột, vùng cuộn nằm trong panel, nút đóng và hành động chính dễ tiếp cận. Duyệt tối thiểu 1440×900, 768×1024, 390×844 và 375×812 ở hai chủ đề. Dùng `contain` cho vật phẩm, chân dung nguyên khung và tranh kết quả. Dùng `cover` với focal point xác định cho dải trang trí; ghi lại mọi crop có chủ đích.

## Quy cách xuất và ngân sách

| Sử dụng | Kích thước nguồn tham chiếu | Định dạng và mục tiêu dung lượng |
|---|---|---|
| Cảnh cận và nền cinematic | 1280×720, 16:9, cùng origin cho lớp ghép | WebP 75–85 chất lượng, khoảng 80–160 KiB mỗi nền |
| Cảnh kết quả | 960×640, 3:2, hoặc tỷ lệ thống nhất với cảnh gốc phù hợp | WebP khoảng 60–150 KiB, giữ JPEG hiện hành nếu biến đổi thiếu lợi ích |
| Banner | 1500×500, 3:1; thử vùng focal point ở viewport hẹp | WebP khoảng 80–160 KiB |
| Chân dung | 400×400 cho chọn nhân vật, 288×320 cho dải dọc | WebP khoảng 20–65 KiB |
| Vật phẩm, hạt, dược liệu | 128–256 px vuông; sprite alpha 320–480 px theo mức phóng | WebP alpha khoảng 5–35 KiB/icon, 10–85 KiB/sprite; PNG khi alpha cần chính xác |
| Biểu tượng và hiệu ứng | SVG viewBox 24×24; sprite theo frame 1×/2× | SVG đơn giản; CSS trước, sprite sheet hoặc WebP động 12–18 fps nếu cần biến dạng theo khung; mục tiêu 250 KiB toàn chuỗi |

Ngân sách là mục tiêu để cân chất lượng theo ngữ cảnh. Đo dung lượng nén và chi phí decode trên game thực, kể cả lần đầu mở modal. Khai báo tỷ lệ hoặc kích thước, tránh dồn ảnh ngoài màn hình vào tải đầu, tải trước lớp dùng ngay trước hoạt cảnh khi có ích. Không phóng icon cũ thành ảnh chính. Tệp mới dùng lowercase kebab-case, nhóm thư mục theo chức năng và giữ định danh tệp đang dùng. Dùng hậu tố có nghĩa như `garden-bed-hole`, `-success`, `-failure` cho biến thể.

## Mẫu prompt tái sử dụng

Dùng phần chung cùng mẫu bên dưới. Điền các biến và thông tin kỹ thuật theo bảng xuất. Giữ cùng bộ tham chiếu nội bộ cho các biến thể của một cảnh.

> Tranh tiên hiệp nguyên gốc, bán hiện thực vẽ tay. Bảng màu ngọc bích, vàng cổ, giấy ngà, mực đen và màu tự nhiên trầm. Nét cọ có chất liệu, một nguồn sáng chính [hướng/nhiệt độ], bóng tiếp xúc mềm, tiêu điểm [vị trí], góc máy [góc]. Không chữ, logo, watermark, HUD, nhân vật hoặc bố cục nhận diện từ game khác, glow phủ cảnh, nhựa bóng hay chi tiết thừa. Khung [tỷ lệ], vùng an toàn [vị trí].

| Nhóm | Phần bổ sung vào prompt |
|---|---|
| Nền | “[Địa điểm], [thời điểm]; tiền cảnh [vật liệu], trung cảnh [mốc], núi xa tan vào sương; vùng trống [tọa độ] cho [chữ/đạo cụ]. Xuất nền sạch, lock camera cho các biến thể.” |
| Nhân vật | “Tu sĩ [nam/nữ/đặc điểm] trong [phẩm phục] màu [màu], bán thân [tư thế], mắt ở [cao độ]. Vải [chất liệu], thần thái [mô tả]; giữ góc máy, khoảng vai và hướng sáng của cặp chân dung.” |
| Icon vật phẩm | “Một [vật phẩm/giai đoạn/phẩm chất], dáng nhận ra ở 24 px, ba phần tư hơi nhìn xuống, lề 12%, alpha sạch, không đế rời; xuất 256×256.” |
| Cảnh cinematic | “Tạo nền sạch và lớp [đạo cụ] cùng camera. Điểm neo [x%, y%], mặt phẳng [mô tả], bóng hướng [hướng]. Biến thể [trước/sau] khớp đường chân trời và hình học; phần che khuất xuất lớp riêng.” |
| Hoạt ảnh | “Storyboard [3–5 khung] cho [hành động]: [định vị], [tác động], [phản hồi]. Giữ điểm neo, tỷ lệ, phối cảnh và ánh sáng giữa các khung. Đánh dấu điểm tiếp xúc, thời gian, lớp che và khung nối tới kết quả.” |
| Tranh kết quả | “[Hành động và kết quả], một chủ thể [đan/cây/tu sĩ], cho thấy dấu hiệu [thành công/thất bại], chừa viền thoáng quanh chủ thể cho khung mobile. Họa tiết trạng thái tiết chế; văn bản do giao diện hiển thị.” |

## Duyệt và quyền sử dụng

Ghi tác giả hoặc công cụ, ngày, nguồn, quyền, prompt/tham chiếu được phép, chỉnh sửa và đường dẫn sử dụng. Ảnh/GIF tham chiếu của người dùng chỉ dùng làm hướng dẫn mỹ thuật. Kiểm quyền với từng tài sản chưa rõ nguồn. Dùng ảnh game hiện có nếu đã đạt chuẩn và có thể phục vụ đúng ngữ cảnh. Ưu tiên chỉnh crop, điểm neo và hiển thị trước khi duyệt nhu cầu ảnh mới. Bản bàn giao mỹ thuật gồm ảnh xem trong game ở desktop và mobile, trạng thái giảm chuyển động nếu liên quan và kết quả kiểm tra không gãy hình.

### Tham chiếu sản xuất đã lưu cho Linh Điền

- **Luống đất:** tranh bán hiện thực vẽ tay, một luống đất trống nhìn hơi từ trên xuống, bờ đá thấp, núi xa và đình nhỏ mờ, bình minh dịu từ trái, màu ngọc, đất sẫm, vàng cổ và sương ngà. Chừa vùng giữa cho hạt, xuất nền sạch không cây, chữ hay hiệu ứng vẽ sẵn.
- **Hạt:** một hạt dược thảo chưa nảy mầm màu vàng đất, góc nhìn ba phần tư từ trên, nét cọ cùng nguồn sáng, alpha thật, không lá, rễ, đất, vòng sáng, chữ hay vật thể khác.
- **Luống có hốc:** lấy cùng cảnh, phối cảnh và ánh sáng của luống đất; đặt hốc ở đúng điểm hạt tiếp đất. Đây là mô tả biến thể dựa trên tệp đang dùng. Sổ tài sản ghi nguồn ImageGen cho biến thể này. Prompt gốc của riêng biến thể chưa được xác minh trong lượt kiểm kê.
