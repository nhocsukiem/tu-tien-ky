# Đạo Cơ — đặc tả đã duyệt V2.4.0

## Bonus hiện hành V2.4.2

Các phẩm Đạo Cơ đã đạt đóng góp bonus Trúc Cơ tối đa 4%, Kim Đan IX 4,5% và Tử Phủ 8%. Sắp các bonus giảm dần thành `b1`, `b2`, `b3`, rồi dùng `min(10%, b1 + 0,5×b2 + 0,25×b3)` cho tốc độ tu luyện. Khi đạt cả ba phẩm cao nhất, tổng là 10%. Bảng chuẩn bị và lịch sử hiển thị bonus từng mốc cùng tổng hiện tại. Điều kiện phẩm, chi phí tháng, điểm, các mốc thành công và save schema không đổi. Các số liệu nghiệm thu V2.4.0 bên dưới là lịch sử của phiên bản đó.

**Phase 7 · Ứng viên nghiệm thu kỹ thuật.** Đặc tả Phase 0 đã được duyệt. Điểm chuẩn bị, bốn hành động, ba mốc phẩm, thưởng tu luyện và hai cơ duyên đã vào gameplay. QA-01–09 đạt 219/219; quyền phát hành công khai của một số tài sản chưa được xác minh. Luật nền và điểm tích hợp được đối chiếu tại [báo cáo Phase 0](../releases/V2.4.0.md) và [nghiệm thu cuối](../releases/V2.4.0-ACCEPTANCE.md).

## Vòng chơi

Tu sĩ tích lũy tu vi như trước, rồi dùng một phần thọ nguyên còn lại để tinh luyện linh lực, nén tu vi và cường hóa kinh mạch. Bảng Đột phá cho biết phẩm chất dự kiến nếu thành công, giúp người chơi quyết định thử ngay hay chuẩn bị thêm trước khi tuổi đời hoặc tài nguyên trở thành giới hạn.

Lát cắt đầu tiên là Luyện Khí → Trúc Cơ. Cả ba mốc Trúc Cơ, Kết Đan và Nguyên Anh dùng chung quy trình. Mọi phẩm đều có đường đạt bằng thao tác chuẩn bị, với cơ duyên giúp tiết kiệm thời gian.

## Chuẩn bị nền móng

Ba chỉ số nguyên từ 0 đến 100 là độ tinh thuần linh lực `P`, mức nén tu vi `C` và độ bền kinh mạch `M`. Độ bất ổn `U` dùng cùng thang đo. Khởi tạo mỗi đợt ở `P=40, C=0, M=35, U=0`. Chất lượng nền hiện tại được tính khi đọc:

`Q = clamp(floor((40P + 30C + 30M) / 100) − floor(U / 2), 0, 100)`

Từ `U ≥ 40`, hiện **Đạo Cơ bất ổn** và xếp phẩm ở bậc thấp nhất của mốc hiện tại nếu đột phá thành công. Khi `U < 40`, dùng ngưỡng thường. Chỉ số nén đo công đoạn chuẩn bị, tu vi hiện tại vẫn dùng `S.qi`.

| Hành động | Điều kiện riêng | Tháng | Thay đổi đề xuất |
| --- | --- | ---: | --- |
| Tinh luyện linh lực | `P < 100` | 3 | `P +15` |
| Nén tu vi | `C < 100`, `P ≥ 55` | 2 | `C +20, U +12` |
| Cường hóa kinh mạch | `M < 100` | 3 | `M +15, U −12` |
| Ổn định Đạo Cơ | `U > 0` | 2 | `U −24` |

- Thao tác chỉ mở ở cảnh giới nguồn 0–2, khi tu vi đạt ít nhất 75% của `need(S)`. Tính ngưỡng bằng số gốc. Sau thất bại, nếu tụt dưới 75% thì tu luyện lại để tiếp tục chuẩn bị. Đủ ba điều kiện Đạo Cơ và đầy tu vi là hai việc hiển thị riêng.
- Chặn thao tác khi đang nhập đạo, đã chết, đang xử lý lựa chọn sự kiện, lô, xác nhận hoặc hiệu ứng khác. Nút vẫn dùng được khi tự tu luyện đang tạm dừng hoặc tu vi viên mãn. Chặn nếu `S.m + chiPhíTháng ≥ S.life × 12`. Báo lý do cụ thể. Tất cả thay đổi chỉ số được chặn trong 0–100.
- Một lượt chủ động dùng `advance(tháng, true, 'meditate')`, rồi áp dụng Đạo Cơ, kết thúc bằng `finishActivity('quan')` và lưu qua luồng hiện tại. Do dùng thời gian thiền, hồi thương và hồi độc/kháng theo luật sẵn có. Lượt này không gọi `restTrack`, không sinh tu vi trực tiếp và không chạy nhịp thụ động. Xem trước, hủy, click lặp lúc bận và tải lại trang không trả hiệu ứng lần nữa.
- Phase 2 áp dụng điểm trước khi gọi `advance` trong cùng thao tác đồng bộ, sau khi đã kiểm tra đầy đủ điều kiện và chi phí. Cách này giữ điều kiện 75% và ranh giới thọ nguyên tại thời điểm bắt đầu lượt. Biên nhận và lưu thực hiện sau khi thời gian đã trôi. Không có cửa sổ xác nhận riêng cho bốn nút chuẩn bị.
- Thất bại đột phá giữ các điểm chuẩn bị đã tích lũy. Sau thành công vào Trúc Cơ hoặc Kết Đan, chốt phẩm mốc vừa qua và mở đợt chuẩn bị mới với mặc định. Sau khi vào Nguyên Anh, đóng thao tác chuẩn bị, giữ các phẩm đã đạt để xem. Chuyển kiếp khởi tạo bộ mới.

## Phẩm chất đột phá

Phân phẩm hoàn toàn xác định từ trạng thái ngay trước khi tiêu đan và trận. Hàm phân phẩm không rút RNG và chạy để chốt phẩm chỉ khi lần thử đã thành công. Xác suất thành công, tiêu đan/trận và toàn bộ hậu quả thất bại vẫn theo V2.3.1. Các ngưỡng dưới đây tính bao gồm điểm đúng bằng ngưỡng.

| Đột phá vào | Điểm xếp phẩm | Xếp phẩm từ cao xuống |
| --- | --- | --- |
| Trúc Cơ (chỉ số 1) | `Q` | **Thiên Đạo Trúc Cơ** khi ≥85, `P ≥ 85, C ≥ 80, M ≥ 80, U ≤ 12`. **Địa Đạo Trúc Cơ** khi ≥60, `M ≥ 50`. Còn lại **Phàm Đạo Trúc Cơ**. |
| Kết Đan (chỉ số 2) | `min(100, Q + thưởng Trúc Cơ)` với Thiên +4, Địa +2, còn lại +0 | **Kim Đan Cửu Phẩm**, IX cao nhất. IX/VIII/VII/VI/V/IV/III/II bắt đầu ở 94/87/80/73/66/59/52/45. Dưới 45 là I. |
| Nguyên Anh (chỉ số 3) | `min(100, Q + thưởng Kim Đan)` với VII–IX +4, IV–VI +2, còn lại +0 | **Tử Phủ Thần Anh** khi ≥90, `P ≥ 85, C ≥ 80, M ≥ 80, U ≤ 12`. **Chân Anh** khi ≥65, `M ≥ 50`. Còn lại **Ngụy Anh**. |

Khi bất ổn, ưu tiên quy tắc bậc thấp nhất trước bảng. Khi hụt điều kiện cứng của phẩm cao, xét tiếp phẩm dưới. Ví dụ `P=85, C=80, M=80, U=0` cho `Q=82`, đủ Địa Đạo nhưng chưa đủ Thiên Đạo. Cách gọi I–IX tăng dần là lựa chọn cần duyệt.

**Lợi ích đề xuất trong kiếp hiện tại.** Tu luyện chủ động, tự động và bế quan nhận phần thưởng của phẩm cao nhất theo hệ số dưới đây. Dùng giá trị lớn nhất giữa ba mốc, áp dụng một lần trên kết quả `cultivationGain` hiện hành, sau khi tính linh căn, thương thế, đan độc và trạng thái sự kiện. Phép xem trước số tháng viên mãn dùng cùng phép tính.

Phase 3 đã thực thi phép tính phẩm, thưởng cao nhất và hiển thị phẩm dự kiến riêng với tỉ lệ thành công. Phẩm được ghi khi đột phá thành công; thất bại giữ nguyên điểm chuẩn bị. Các phẩm đã nhận được hiển thị trong khung Đột phá.

| Mốc | Thưởng tu vi theo tháng |
| --- | --- |
| Trúc Cơ | Phàm 0%, Địa +2%, Thiên +4% |
| Kim Đan | `0,75 × (phẩm − 1)%`, tối đa +6% |
| Nguyên Anh | Ngụy 0%, Chân +4%, Tử Phủ +8% |

Đan tăng tu vi và phần thưởng sự kiện giữ đường tính hiện hành. Chỉ số chuẩn bị, bất ổn và phẩm chưa phân loại cho 0% thưởng. Đan phẩm thuộc Đan Đạo, vẫn góp xác suất qua `DanDao.breakthroughChance` và giữ cách lấy liều cũ. Linh căn và thể chất ảnh hưởng thời gian qua tốc độ hiện có, không đặt điều kiện trực tiếp cho phẩm. Giữ ưu thế chắc chắn thành công của Thiên linh căn ở lần thử từ Trúc Cơ.

## Cơ duyên Đạo Cơ

Hai sự kiện đề xuất dùng ID mới và nhóm riêng trên Event Engine. Dùng hoạt động `explore` hoặc `quan`, trọng số khởi điểm 1 và mức ưu tiên thông thường của engine. Mỗi sự kiện xuất hiện tối đa một lần mỗi kiếp sau khi xử lý lựa chọn. Giới hạn cảnh giới 0–2, đang có đợt chuẩn bị, tu vi ≥75% tại lúc chọn sự kiện, còn chỗ nhận thưởng và có ít nhất một lựa chọn hợp lệ. Khi khôi phục sự kiện đã mở, giữ lựa chọn rời đi nếu điều kiện nhận thưởng không còn. Chi phí thời gian của hoạt động gọi sự kiện vẫn áp dụng.

| Cơ duyên | Nguồn | Lựa chọn nhận thưởng | Lựa chọn rời đi |
| --- | --- | --- | --- |
| Linh tuyền tẩy mạch | Ngoại du | Tinh lọc bên suối, `P +15` | Rời linh tuyền |
| Thạch thất dưỡng mạch | Bế quan | Vận khí theo vết khắc, `M +15, U −12` nếu `M < 100` hoặc `U > 0` | Khép cửa đá |

Thêm hiệu ứng có kiểu và giới hạn giá trị qua trình áp dụng hiện tại. Nhật ký ghi mức thực nhận sau giới hạn. Không sửa ID, lựa chọn, hồi chiêu hay phần thưởng sự kiện V2.3.1. Không thêm vật phẩm, công thức, ví tài nguyên hoặc bộ chọn ngẫu nhiên riêng.

Phase 4 dùng ID `ee_dao_co_spring` và `ee_dao_co_cave`, nhóm `dao_co`, trọng số 1 và `maxPerLife:1`. Điều kiện nhận thưởng được kiểm tra lại khi chọn. Nếu save đang chờ mà tu vi hoặc chỉ số đã đổi, người chơi vẫn chọn được nhánh rời đi, còn lựa chọn nhận thưởng bị khóa. Hiệu ứng `daoCo` có kiểu `spring/cave` trong Event Engine; biên nhận ghi điểm thực sau khi giới hạn 0–100. Thời gian của hoạt động gọi sự kiện đi theo luồng cũ; lựa chọn này không cộng tháng riêng.

## Bản lưu và tích hợp

- Giữ `tutien_save_v2`. Đề xuất thêm duy nhất `S.daoCo` với `v:1`, đợt chuẩn bị `{realm,purity,compression,meridians,instability}` hoặc `null`, và tối đa ba phẩm mốc `trucCo`, `kimDan`, `nguyenAnh`. Ba họ phẩm có bộ giá trị riêng. Thiếu phẩm đã qua hiển thị **Chưa phân phẩm**; phẩm mốc chưa tới không hiển thị. Không lưu `Q`, hệ số hoặc nhãn đã dịch.
- Phase 1 đã triển khai khóa `preparation` cho đợt chuẩn bị và `quality` cho phẩm. Giá trị nội bộ hợp lệ lần lượt là `pham/dia/thien`, số nguyên `1…9`, và `nguy/chan/tuPhu`. Mốc chưa được phân phẩm vắng mặt trong `quality`. Chưa có đường chơi ghi phẩm mới.
- Save thiếu nhánh: mở đợt mặc định nếu cảnh giới 0–2, để `null` nếu từ Nguyên Anh. Không suy phẩm cũ theo linh căn, tu vi hoặc đan. Phẩm cũ chưa phân vẫn cho phép dự mốc tiếp theo và nhận phẩm mới. Giữ các số liệu V2.3.1 sau chuẩn hóa sẵn có, kể cả sự kiện chờ, kiếp đã chết và bảng hành trình.
- Restore theo thứ tự hiện hành của `load()`, trước khi Event Engine khôi phục sự kiện mới cần đọc Đạo Cơ. Nhánh `v:1` sai loại hoặc đợt không khớp cảnh giới: thay riêng đợt bằng mặc định theo cảnh giới, hoặc `null` từ Nguyên Anh. Điểm hữu hạn được làm tròn xuống và giới hạn trong thang, trường thiếu/sai loại dùng mặc định cá thể. Giữ phẩm hợp lệ của mốc đã qua, bỏ mục sai loại hoặc thuộc mốc chưa tới. Giá trị phiên bản ghi rõ nhưng khác `1`, JSON/lõi hỏng đi qua ô không đọc được hiện có; giữ dữ liệu gốc và chặn ghi đè tự động. Giữ trường không nhận diện của trạng thái gốc theo luồng load hiện tại.
- `newLife()` và `reborn()` là điểm tạo mới. Đạo duyên, thọ nguyên, lịch sử và tổng số thất bại giữ dữ liệu cũ và cách tính cũ. Không trao phẩm hoặc thưởng từ reload, render, chuyển cảnh hiệu ứng hay hồi tố sau khi di trú.
- Một mô-đun nhỏ về Đạo Cơ có thể dùng mẫu của `DanDao` để gom mặc định, chuẩn hóa, xem trước, phân phẩm và giới hạn điểm. Nạp trước `game.js` và các định nghĩa sự kiện cần đến nó. `game.js` vẫn điều phối hành động và commit kết quả. Xem trước dùng dữ liệu đọc thuần. Kết quả và phẩm được lưu cùng một lần qua `tribulation.resolve`, trước khi đưa thẻ kết quả. Giữ thời điểm giải quyết của hoạt cảnh hiện tại; reload trước khi giải quyết vẫn là hành vi nền. Kiểm tra trạng thái khi thực thi và dùng khóa UI hiện có chống thực thi lặp. Khi `save()` thất bại, không báo đã lưu, không cấp lại phần thưởng khi thử lưu lại.

## Giao diện và kiểm thử thiết kế

**Tích hợp Phase 5.** Thẻ Đạo Cơ luôn hiển thị bốn thang 0–100, phẩm dự kiến, cảnh báo bất ổn và bốn thao tác có thumbnail, chi phí tháng, biến động điểm thực cùng lý do khóa. Theo yêu cầu chỉnh lại bố cục, khung Đột phá nằm sau Ngoại du, Dưỡng linh và Luyện đan trong cột phải. `trialPercent` vẫn chỉ là xác suất thành công; `trialQuality` và thẻ Đạo Cơ chỉ là phẩm *nếu thành công*. Phẩm đã đạt xuất hiện ở lịch sử và thẻ kết quả sau khi mốc thành công. Hai cơ duyên dùng tranh riêng trong cửa sổ Event Engine. Ba mốc dùng tranh riêng cho phần xem trước và kết quả. Phản hồi thao tác dùng WebP động ngắn, poster tĩnh khi Giảm hiệu ứng hoặc hệ điều hành yêu cầu giảm chuyển động. Nhật ký cuộn nội bộ trên desktop; mobile cuộn trang tự nhiên. Không có điểm, RNG hoặc save mới từ phần hiển thị. [Quy cách tranh](../art/GAME_ART_DIRECTION.md) và [nguồn ảnh](../art/GAME_ASSET_AUDIT.md).

| Trạng thái | Nội dung cần hiện |
| --- | --- |
| Chưa đạt 75% | Chỉ số ban đầu, điều kiện mở thao tác và tiến độ tu vi hiện tại. |
| Đang chuẩn bị | Bốn chỉ số, trạng thái bất ổn, số tháng và mức thay đổi thực của từng hành động, lý do khóa khi hết chỉ số hoặc thọ nguyên. |
| Đã viên mãn | Hiện xác suất đột phá hiện hành và **Phẩm dự kiến nếu thành công** riêng, cùng ngưỡng kế tiếp hoặc điều kiện điểm chưa đủ. Phẩm thấp vẫn dùng được nút Đột phá khi điều kiện cũ thỏa. |
| Đang giải quyết hoặc có sự kiện | Vô hiệu hóa thao tác đang bận, dùng khóa và focus của hộp hiện có. |
| Kết quả | Thành công ghi một phẩm mốc và thưởng hiện hành. Thất bại dùng thẻ, nhật ký và hậu quả cũ. |
| Kiếp cũ, đã chết hoặc từ Nguyên Anh | Hiện phẩm đã biết hoặc **Chưa phân phẩm**, đóng thao tác theo điều kiện. Chuyển sinh đi qua nút hiện có. |

Dùng khung Hồ sơ, Tu hành, Đột phá, nhật ký và hộp xác nhận sẵn có. Đọc được bằng bàn phím và văn bản, giữ thứ tự focus, hỗ trợ hai chủ đề, màn hẹp và Giảm hiệu ứng. Mục tiêu playtest là quyết định chuẩn bị trong một lượt chơi 5–10 phút ở lát cắt đầu, cần người chơi xác nhận.

Mặc định cho `Q=26`. Ở `P=100, C=100, M=100, U=0` đạt `Q=100`. Thử từng ngưỡng điểm ±1, từng điều kiện cứng ±1, `U=39/40`, giới hạn 0/100, cửa sổ 75% và mốc hết thọ. Từ mặc định, 3 tinh luyện + 4 nén + 3 cường hóa tạo `85/80/80/12` sau 26 tháng, `Q=76`. Tiếp theo, lần lượt tinh luyện, ổn định, rồi cường hóa để đạt `100/80/95/0` sau 34 tháng, `Q=92`, đủ Thiên Đạo hoặc Tử Phủ khi dùng tại mốc tương ứng. Để đạt Kim Đan IX kể cả khi chưa có thưởng mốc trước, thêm một lần nén và một lần ổn định, cho `100/100/95/0` sau 38 tháng và `Q=98`.

**Phase 6 · cân bằng đã đo.** Mô phỏng seeded 10.080 kiếp dùng hàm production qua harness, so sánh đi nhanh, chuẩn bị cân bằng, tối đa, hai cơ duyên bảo đảm và hai đối chứng Legacy. Cả hai Legacy khớp đi nhanh 1.680/1.680 cặp seed mỗi nhánh. Trong mẫu phân tầng, 75,8–75,9% tới Nguyên Anh; chuẩn bị tối đa dùng trung bình 83,23 tháng chuẩn bị, giảm 88,66 tháng tu luyện so với đi nhanh và không vượt thưởng +8%. Ngụy linh căn `legacy=0` không tới Nguyên Anh trong 210 ca, nhưng `legacy=20` tới 152/210; cần người chơi thật xác nhận cảm giác công bằng của vòng chuyển kiếp. Hai cơ duyên không bắt buộc để đạt phẩm cao. Mẫu 1.000 kiếp với đồng hồ sự kiện thật và 20 Ngoại du + 20 hoạt động thiền gặp Linh tuyền 374 kiếp, Thạch thất 51 kiếp, cả hai 17 kiếp; nhánh bảo đảm hai cơ duyên chỉ là trần lợi ích. Luật đã duyệt giữ nguyên. Chi tiết phương pháp, số liệu, seed và giới hạn nằm trong [báo cáo Phase 6](../../dev/PHASE6-BALANCE.md).
