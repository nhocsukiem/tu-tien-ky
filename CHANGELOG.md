# Lịch sử cập nhật Thâm Uyên

## V2.8.0 · Khắc phục Game QC độc lập cho Staging — 28/12/2026

- Đồng bộ Đạo Cơ sau khi đóng cửa sổ, làm tròn số hiển thị, báo rõ các lượt Ngoại Du chưa thực hiện sau tải lại và sửa các nhãn, trạng thái Bế Quan, nhật ký, Đan Kiếp.
- Cải thiện tạo nhân vật ngang màn hình, bản đồ 320 px, Linh Điền, Changelog, cảnh báo thọ nguyên và thất bại đột phá, thẻ Đạo Đồ, Túi trữ vật và bảng Thuộc Tính.
- Giữ nguyên công thức, phần thưởng và chi phí gameplay. Tự tiếp tục Ngoại Du sau cơ duyên cần quyết định thiết kế riêng; không thay đổi cơ chế trong bản vá này.
- Candidate này dành cho Staging và vòng nghiệm thu độc lập tiếp theo. Báo cáo xác minh, giới hạn và manifest nằm trong gói bàn giao Game QC.

## V2.8.0 · Khắc phục QA cuối cho Staging — 25/12/2026

- Sửa dòng thọ nguyên tràn khỏi thẻ ở desktop và mobile; cân lại độ sáng ảnh Tu hành, độ rõ nút Đạo Nghiệp và địa điểm bị khóa trong giao diện Huyền Mặc.
- Giữ màn hình đầu khi mở lại trang có bản lưu: hỏi lựa chọn Google Analytics nếu chưa chọn, hiển thị Changelog chưa xem, rồi để người chơi tự bấm Tiếp tục tu hành.
- Sửa luồng Phi Thăng, xem lại hành trình và chuyển sinh; bản lưu Phi Thăng đã mắc kẹt mở lại được mà không cộng thưởng lần nữa.
- Sửa cảnh báo bản lưu trên mobile, ngưỡng dừng Bế Quan đột phá, kết quả luyện đan giảm hiệu ứng, tương phản tiêu đề luyện đan, xác thực danh xưng bản nhập, tiêu điểm Changelog và thông báo sao lưu khi nhập lần đầu.
- Làm rõ rằng pháp bảo thuộc từng kiếp; lịch sử pháp bảo được ghi lại khi chuyển sinh. Kết quả Đan Kiếp thất bại nêu rõ tổn thất.
- Cải thiện tab hành trang, vùng chạm, bố cục Changelog ngang, cỡ chữ thông tin và tương phản thế giới ở giao diện sáng.

## V2.8.0 · Đạo Nghiệp và thông báo cập nhật — 25/12/2026

- **Nội dung mới:** Đạo Nghiệp mở bốn Đạo Đồ và công pháp tương hợp; pháp bảo bản mệnh có luyện khí, ràng buộc, ôn dưỡng, tiến hóa, hư hại và tu phục. Kết Đan có ba pha Ngưng tụ Kim Đan, Tâm ma và Lôi kiếp, với phẩm Kim Đan được lưu trong hành trình.
- **Cải tiến:** Tab Đạo Nghiệp, vùng chạm và bố cục mobile rõ ràng hơn; dẫn đường theo cảnh giới và bản lưu, phản hồi thao tác và số liệu tổng kết Xuất quan dễ đọc hơn.
- **Cân bằng gameplay:** Phẩm chất, độ bền và tương hợp của pháp bảo/công pháp ảnh hưởng hiệu lực thực tế; lựa chọn Đan Kiếp dùng đúng điều kiện và tài nguyên.
- **Sửa lỗi RC2 remediation:** Màn tử vong không bị cửa sổ phụ che, chuyển sinh dọn giao diện cũ; sửa tương phản sáng/tối, ảnh Thể Tu, ảnh thiếu dưới CSP, ID Đạo Nghiệp không hợp lệ trong bản nhập và phản hồi thu hái còn sót từ nhân vật trước.
- **Thông báo cập nhật:** Tự hiện một lần cho mỗi phiên bản, ghi nhận đã xem độc lập với bản lưu, có thể mở lại từ Menu/Cài đặt và xem lịch sử phiên bản. Thông báo theo `APP_VERSION`; dữ liệu các phiên bản nằm tập trung trong `js/changelog.js`.
- Đây là ứng viên Staging để Claude nghiệm thu độc lập; kết quả QA và giới hạn được lưu trong gói handoff, chưa phải xác nhận phát hành Production.

## V2.8.0 RC2 · Khắc phục review độc lập — 23/12/2026

- Sửa công pháp khởi đầu theo linh căn thật của bản lưu cũ, lần thức tỉnh và luân hồi; bảo toàn lịch sử pháp bảo qua lần thức tỉnh mới.
- Chặn ID Đạo Nghiệp giả mạo trong bản nhập, giữ nguyên bản lưu khỏe; kiểm tra lại mục tiêu Bế quan và hiển thị mốc lĩnh ngộ, lịch sử pháp bảo.
- Chỉnh chiều cao tab Đạo Nghiệp trên mobile; giữ quy tắc đột phá 100% đã có của Thiên linh căn. Bộ test hành trình dùng 24 mốc bắt buộc, phân biệt dữ liệu tự nhiên với dữ liệu có kiểm soát.
- Gói nghiệm thu có script, fixture, hướng dẫn Playwright, mô phỏng cân bằng, ảnh viewport và manifest SHA-256. Kết luận kỹ thuật và giới hạn ở [báo cáo RC2](docs/releases/V2.8.0-RELEASE-CANDIDATE.md).

## V2.8.0 RC · Đạo Nghiệp — 23/12/2026

- Thêm cửa sổ phụ Đạo Nghiệp trên màn Tu hành hiện hữu: bốn Đạo Đồ, bốn công pháp, luyện khí và pháp bảo bản mệnh.
- Dùng chung thời gian, linh thảo, linh thạch, Bế Quan, Đạo Cơ, túi đồ, nhật ký và bản lưu. Lĩnh ngộ, ôn dưỡng, tiến hóa, hư hại và tu phục ảnh hưởng hiệu lực thực tế.
- Kết Đan tại Trúc Cơ bổ sung ba pha lựa chọn Ngưng tụ Kim Đan, Tâm ma và Lôi kiếp; giữ phân phẩm Kim Đan I–IX trong Đạo Cơ hiện có.
- Save schema 2 bổ sung trường Đạo Nghiệp, đọc được schema 1 và giữ Web Locks, revision, nhập/xuất cùng khôi phục bản sao lưu. 26 ảnh tối ưu được tích hợp; ảnh nguồn không vào payload web.
- Đây là release candidate cục bộ, chưa triển khai Production. [Báo cáo và giới hạn](docs/releases/V2.8.0-RELEASE-CANDIDATE.md).

## V2.7.2 · Bản vá QA, bảo mật và hoàn thiện chất lượng — 22/12/2026

- Hoàn thiện QA-080–083: thông báo nhập save Thiên Địa bằng tiếng Việt; tỉ lệ thành công/thất bại của cơ duyên dễ đọc trong Thanh Mặc; tốc độ Bế quan được chọn có trạng thái rõ; nút Start bị khóa hiển thị lý do ngay cạnh trên mobile.
- Sửa QA-060: kết quả phần thưởng cơ duyên chỉ ghi một dòng nhật ký, chỉ cộng chỉ số một lần. QA-065 và QA-074 tiếp tục được QA độc lập xác nhận đã sửa. [Ma trận QA-001–083](qa/V272-FINAL-QA-001-083.csv).
- Thanh Mặc: sửa chữ trạng thái thống kê khó đọc và nút bế quan bị khóa thiếu tương phản; chọn Đồng ý hoặc Tắt thống kê trong Cài đặt giờ đóng hộp sau khi lưu.
- Màn xin phép Analytics cho phép **Đồng ý** hoặc **Từ chối** bằng chuột và bàn phím; vẫn có thể đổi lựa chọn trong Cài đặt.
- Khôi phục thu hái trong Linh Điền; sửa chuẩn bị đột phá khi tu vi đầy và chặn đột phá thiếu đan.
- Làm rõ chất lượng căn cơ, số đan đã dùng, tiến độ và lỗi thời hạn bế quan; điều chỉnh giao diện sáng và bố cục mobile.
- Kiểm tra phiên bản và nội dung bản lưu nhập; lọc khóa nguy hiểm, hỗ trợ phục hồi bản sao lưu có xác thực; dọn cookie Analytics khi từ chối.
- [Báo cáo và giới hạn xác minh](docs/releases/V2.7.2-RELEASE-REPORT.md) · [Ma trận QA-001–083](qa/V272-FINAL-QA-001-083.csv).

## V2.7.1 · Khắc phục QA độc lập — 17/12/2026

- Làm rõ luồng đột phá: lối vào trực tiếp, điều kiện, thời gian chuẩn bị, phẩm đan, xác suất và hậu quả thất bại; giữ hai nút hành động trong khung mobile.
- Giữ lựa chọn tạm dừng của người chơi qua bế quan, xuất quan và tải lại; tạm dừng thời gian tự động khi đọc cửa sổ phụ hoặc kết quả; tránh click lặp gây thêm lượt Ngoại Du.
- Sửa nhãn tu vi, tốc độ, nhật ký và trạng thái; làm rõ kết quả cơ duyên, thao tác Linh Điền, thời hạn bế quan và lời cảnh báo khi đã đầy tu vi.
- Thêm xuất/nhập bản lưu, sao lưu trước khi thay thế, và khôi phục quyền tab; Analytics cần được đồng ý trước khi tải; bổ sung header bảo mật trên Vercel.
- [Báo cáo phát hành](docs/releases/V2.7.1-RELEASE-REPORT.md) · [Theo dõi QA](qa/V271-REMEDIATION-TRACKER.md).

## V2.7.0 · Mở rộng Bế quan — 17/12/2026

- Bốn phương thức Bế quan: Thường, Phục đan, Luyện hóa và Bế tử quan. Thêm thời hạn, điều kiện dừng, tốc độ hiển thị, lựa chọn sự kiện, chuẩn bị đột phá và tổng kết Xuất quan.
- Bế tử quan tiêu thêm sinh cơ, có rủi ro thương thế/Đạo Cơ và thưởng có trần cho lần đột phá đã chuẩn bị. Tin thế giới theo lịch bế quan được lưu để không lặp sau tải lại.
- Giữ nhật ký đúng kiếp hiện tại và lưu mục lịch sử vượt tuổi trong `historicalLog`; bản lưu cũ vẫn dùng khóa `tutien_save_v2`.
- Sửa hao sinh cơ Bế tử quan ở nhân vật mới/chuyển sinh. Sửa khôi phục cửa sổ Bế quan sau tải lại khi khóa ghi được cấp trước lúc script giao diện tải xong; giữ quyền ghi một tab và thử nhận lại khóa ngắn khi trang cũ vừa đóng.
- Sửa tiêu đề Nhật ký Bế quan trên mobile: mũi tên thu gọn không còn đè lên chữ; bổ sung hồi quy ở 320×568, 360×640 và 480 px.
- Kiểm tra 10.000 cặp kiếp so với V2.6.1, hồi quy tự động, Chromium/WebKit desktop/mobile và smoke Production; số liệu chi tiết nằm trong báo cáo phát hành.
- [Hướng dẫn](docs/gameplay/SECLUSION.md) · [Cân bằng](docs/releases/V2.7.0-BALANCE.md) · [Báo cáo phát hành](docs/releases/V2.7.0-RELEASE-REPORT.md).

## V2.6.1 · Tinh chỉnh giao diện tu hành — phát hành 15/12/2026

- Căn lại bố cục màn tu hành desktop, đưa “Gợi ý tu hành” về cuối bảng, cho Nhật ký cuộn riêng và xếp bốn phím tắt cửa sổ phụ trên cùng một hàng.
- Giữ lựa chọn chân dung Nam/Nữ của nhân vật mới qua lần tải lại trang và lần đổi build URL trên cùng origin, trong khi bản lưu đang tiếp tục vẫn được giữ nguyên. Bản lưu cũ thiếu dữ liệu giới tính tiếp tục dùng **Đổi chân dung** để khôi phục lựa chọn.
- Giữ nguyên phép tính gameplay và định dạng bản lưu chính.
- Nghiệm thu phát hành: hồi quy tích hợp **269/269 PASS**, gồm hai tệp QA bị Git ignore được chép vào worktree sạch; bộ test chỉ gồm tệp tracked **264/264 PASS**. Kiểm thử Production ở năm kích thước màn hình đạt trong phạm vi tạo nhân vật, khôi phục save, cửa sổ, bộ đếm và điều hướng.
- Giới hạn: Preview cần Vercel Authentication nên chưa có smoke ẩn danh; chưa kiểm thử lại thiết bị Android/iOS vật lý, đích chia sẻ gốc của hệ điều hành hoặc chuyển bản lưu giữa các origin. [Báo cáo phát hành](https://github.com/nhocsukiem/tu-tien-ky/blob/v2.6.1/V2.6-RELEASE-REPORT.md) · [Production](https://tham-uyen.vercel.app/).

## V2.6.0 · Tu hành và Bế quan — phát hành 15/12/2026

- Tích hợp giao diện V2.6, tiến trình tu luyện, bế quan để vượt bình cảnh và đột phá, các cửa sổ phụ, khám phá thế giới, qua đời, chuyển sinh và ảnh thành tích PNG.
- Sửa việc đột phá đã đủ thời gian bế quan trong bản lưu được xử lý đúng một lần sau khôi phục; sửa thao tác thứ ba ở Cốc Tụ Linh hiển thị tại 390×844 mà không tràn ngang.
- Hồi quy tuần tự **266/266 PASS**; smoke HTTPS Preview đạt trên Chromium desktop, Firefox desktop, Android Chromium giả lập và iOS WebKit giả lập. Production được kiểm tra riêng sau phát hành.
- Giới hạn: chưa kiểm thử trên thiết bị Android/iOS vật lý hoặc đích nhận chia sẻ gốc của hệ điều hành. [Báo cáo phát hành](V2.6-RELEASE-REPORT.md).

## V2.5.0 · World Foundation — được duyệt phát hành

- Thêm ba màn Khởi đầu, Tu hành và Thiên Địa trên cùng nhân vật, game state, timer, Event Engine và khóa save `tutien_save_v2`. Thiên Địa có breadcrumb, vị trí hiện tại và hai địa điểm mẫu; chuyển màn/chọn vị trí không tiêu thời gian hoặc tài nguyên.
- Thêm Screen Manager, Save Manager, Content Registry và World Engine với phân cấp World → Plane/Realm → Continent → Region → Location; `world.v=1` lưu tiến trình theo kiếp và đọc được save V2.4.2. Event Engine hỗ trợ world context tùy chọn mà không đổi catalog sự kiện cũ.
- P9 hoàn thiện Thiên Địa với bốn WebP ChatGPT ImageGen: bản đồ Đông Châu – Thanh Sơn, hero và thumbnail Cốc Tụ Linh/Sơn Môn. Marker và thumbnail lấy từ dữ liệu địa điểm; chữ, breadcrumb và nút vẫn là HTML/CSS. Chỉnh header, hai cột và lớp phủ ảnh cho desktop/mobile, Huyền Mặc/Thanh Mặc. Không thêm gameplay bí cảnh/chiến đấu. [Asset và screenshot](docs/releases/V2.5.0-ASSET-NEEDS.md) · [hợp đồng nội dung](docs/releases/V2.5.0-CONTENT-CONTRACT.md).
- Nhãn phiên bản trong game hiển thị `v2.5`; metadata, `APP_VERSION` và tag phát hành là `v2.5.0`. Chủ dự án phê duyệt quyền công khai cho bốn ảnh P9 và chấp nhận [Technical GO có giới hạn bằng chứng](docs/releases/V2.5.0-ACCEPTANCE.md). Full QA/Node P7 được giữ nguyên; các lỗi lịch sử được kiểm lại theo phạm vi, không coi đó là lượt full xanh mới.

## V2.4.2 · Gameplay Balance — phát hành

- Giới hạn mất tu vi từ ba sự kiện thông thường ở mức tối đa 120 năm tu luyện cơ bản tương đương; nhật ký ghi lượng mất thực tế. Cơ duyên rủi ro, đột phá thất bại và thiên kiếp giữ nguyên.
- Đạo Cơ cộng dồn giảm dần các bonus đã đạt: `min(10%, b1 + 0,5×b2 + 0,25×b3)`; bảng Đạo Cơ và lịch sử hiển thị từng mốc cùng tổng hiện tại.
- Từ Hợp Thể, thu nhanh có 25% cơ hội nhận thêm một gốc Hạ phẩm mỗi lượt; cây Linh Điền sinh trưởng nhanh hơn 25% ở mọi cảnh giới. Giá Phi Thăng Đan vẫn là 19 gốc; luật hạt, phẩm, luyện đan, độc và kháng giữ nguyên.
- So sánh với tag V2.4.1 bằng mô phỏng seeded tự nhiên và endgame. [Release notes](docs/releases/V2.4.2.md) · [Nghiệm thu](docs/releases/V2.4.2-ACCEPTANCE.md).

## V2.4.1 · Gameplay & UX Refinement — chốt local, chưa triển khai

- Ghi dấu mốc Phi Thăng theo từng kiếp, di trú bản lưu cũ mà không tạo lịch sử giả; khóa lô linh dược, chọn nguyên liệu và xác nhận lượng tiêu hao cho mọi kiểu luyện đan.
- Giảm thẻ kết quả ở thao tác thường, ổn định tự tu luyện qua các bảng và Ngoại du; giãn cơ duyên có lựa chọn đầu Luyện Khí tối thiểu 24 tháng và lưu cooldown sự kiện thụ động.
- Linh Điền tái tạo hạt ở mốc 500 năm, hiển thị cây chín và dự báo; làm rõ Đan Đạo, Đan Độc, Đạo Cơ và gợi ý hành động theo trạng thái.
- Chỉnh bố cục desktop/mobile, vùng chạm, vị trí tab, toast và đồng bộ nắp/thân lò luyện đan 2.5D. [Báo cáo nghiệm thu](docs/releases/V2.4.1-ACCEPTANCE.md).
- Nghiệm thu Technical GO, Public Release GO sau xác nhận quyền 108 ảnh của chủ dự án; các đề xuất cân bằng chuyển sang V2.4.2. [Release notes](docs/releases/V2.4.1.md) · [Hồ sơ quyền tài sản](docs/art/ASSET_RIGHTS_REPORT.md).

## V2.4.0 · Đạo Cơ — ứng viên, chưa phát hành

- Bổ sung chuẩn bị Đạo Cơ, phẩm Trúc Cơ, Kim Đan I–IX và Nguyên Anh, thưởng tu luyện theo phẩm cao nhất và hai cơ duyên Event Engine. Lưu cũ được di trú mà không cấp phẩm hồi tố.
- Tích hợp giao diện Đạo Cơ, dự báo phẩm tách khỏi xác suất đột phá, minh họa mốc/cơ duyên và phản hồi WebP động có bản tĩnh khi giảm hiệu ứng.
- Nghiệm thu kỹ thuật Phase 7: QA-01–09 đạt 219/219; kiểm thử mục tiêu và hành trình trình duyệt đạt. Quyền tái phân phối 97 tài sản chưa xác minh, nên chưa đủ điều kiện phát hành công khai. [Báo cáo nghiệm thu](docs/releases/V2.4.0-ACCEPTANCE.md).

## V2.3.1 · Ổn định nền tảng

- Khôi phục bộ kiểm thử Node và trình duyệt, đồng bộ các fixture lịch sử với quy tắc Linh Dược, tâm ma và Đan Đạo hiện hành.
- Chuẩn hóa kiểm tra điều kiện luyện đan, bổ sung lý do khóa khi nhân vật đã chết và xử lý công thức không hợp lệ.
- Kiểm chứng lưu/tải qua nhiều chu kỳ, tài sản runtime, hai chủ đề giao diện và bố cục desktop/mobile.
- Thống nhất cách gọi số lần luyện đan trên bộ chọn, bản xem trước và kết quả lô.
- Nâng cấp Đan Phòng với lò đan làm điểm nhấn, thẻ nguyên liệu và hoạt cảnh 2.5D có hỏa hầu, kết quả thành đan, thất bại và nổ lò theo trạng thái thật; sửa vòng sáng xanh xuất hiện sai trên thân lò.

## V2.3.0 · Đan Đạo

- Tra cứu công thức và dự báo mẻ luyện theo linh thảo, hỏa hầu và kinh nghiệm. Bổ sung Thanh Độc Đan, Tinh Nguyên Đan, kháng tính và hồi phục theo thời gian hoạt động.
- Thêm tranh riêng cho hai viên đan, cuộn đan phương và phù hiệu nghề. Hoạt cảnh có vòng linh khí ngưng tụ và tổng kết riêng cho lô hỗn hợp.
- Điều chỉnh tỉ lệ luyện đan đột phá từ Hợp Thể để giảm lượt hái thảo cuối game. Xem kết quả 120 kiếp trong báo cáo Đan Đạo.

## V2.2.1 · Phản hồi playtest Linh Dược

- Thu nhanh cung cấp nguyên liệu chung Hạ phẩm; dược lực của lô trồng góp vào xác suất thành công và phẩm đan.
- Thêm thám hiểm ×5/×10, dừng trước lựa chọn cơ duyên; mở rộng chế độ giảm hiệu ứng.
- Tách thất bại đột phá khỏi tâm ma, sửa tính thời gian hồi thương, bổ sung biên nhận bế quan, giới hạn nguồn gia thọ lặp và cho bỏ đan quá cảnh giới sau xác nhận.
- Cải thiện tương phản, bố cục Dưỡng linh, ổn định hộp Linh Điền và hiển thị phần thưởng thực nhận.

## V2.2.0 · Linh Dược · 02/12/2026

- Thêm Linh Điền với tám loài, hạt thường và hạt cổ, chăm cây bằng linh dịch và thu hoạch theo niên đại.
- Kho ghi nhận phẩm chất, biến dị và dược lực theo lô. Bản lưu cũ giữ số lượng và tổng điểm phẩm chất.
- Tích hợp hạt và linh dịch vào các cơ duyên sẵn có. Tám ảnh WebP trong suốt dùng chung ở ruộng, kho và danh sách hạt.

- Bảo vệ bản lưu chưa đọc được, tính phẩm chất nguyên liệu theo mẻ, sửa đường nhận hạt cổ Băng Tâm và chia kho lớn thành từng lượt 24 lô.

## V2.1.2 · Dưỡng linh và luyện đan

- Hai cảnh 2.5D dài bốn giây dùng bốn lớp WebP trong suốt nguyên bản tạo bằng ImageGen. Bình ngọc, linh thảo, thân lò và nắp lò chuyển động độc lập trên nền phong cảnh có sẵn.
- Mỗi lô phát một cảnh. Nút Bỏ qua hiệu ứng hoặc phím Esc chuyển tới kết quả thực nhận. Giảm hiệu ứng hiển thị kết quả ngay.

## Chưa phát hành · Ổn định P3

- Dừng tiến thời gian tự động khi tạm dừng hoặc chờ đột phá. Dừng lượt tu luyện tự động tại tháng đầu tiên chạm ngưỡng viên mãn.
- Thêm thúc linh thảo theo lô, chọn số mẻ luyện đan và kết quả tức thời khi bật Giảm hiệu ứng.
- Căn lại số tiếng Việt, ghi rõ phẩm trung bình, xử lý lời mở đầu lặp và sửa lời sự kiện vách đá.
- Thêm chỉ dẫn bổ sung tài nguyên khi đột phá, báo lý do khóa lựa chọn, đóng Cài đặt bằng Escape hoặc bấm ngoài, thanh đi nhanh trên mobile và chế độ mở rộng nhật ký.
- Thêm tổng kết Phi thăng với các kiếp đã ghi nhận và số liệu tích lũy. Giữ tương thích bản lưu cũ.

## v2.1.1 — Thanh Mặc & Huyền Mặc UI Update

Ngày 01/12/2026

- Màn nhập đạo có tranh sơn môn, thẻ chọn chân dung, bảng thức tỉnh, thẻ tiếp tục nhân vật và màn chuyển sinh.
- Hai giao diện Thanh Mặc và Huyền Mặc chia sẻ bố cục thích ứng, hình vật phẩm, khung dưỡng linh và các thao tác tu hành.
- Hồ sơ dùng chân dung hòa nền, huy hiệu cảnh giới và tầng, vòng tu vi màu ngọc cùng dải linh căn và thể chất.
- Nhật ký có 13 biểu tượng SVG theo nguồn sự kiện và kết quả. Loại biểu tượng được lưu cùng ghi chép mới. Ghi chép cũ được đối chiếu với nội dung sự kiện để khôi phục biểu tượng; ghi chép chưa nhận diện dùng cuộn thư. Các bộ lọc và vùng cuộn riêng được giữ lại.
- Khung đột phá hiển thị tranh trận pháp, điều kiện, tỉ lệ và các thẻ chuẩn bị. Năm nhóm thao tác bên phải chia phần chiều cao khả dụng trên PC.
