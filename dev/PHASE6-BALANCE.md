# Phase 6 — Cân bằng và mô phỏng Đạo Cơ

Ngày 04/12/2026. Chỉ phân tích và sửa một lỗi tràn ngang ở breakpoint Dưỡng linh. Không đổi công thức, ngưỡng, RNG, save hoặc bố cục Đạo Cơ/Đột phá đã duyệt. Đặc tả gameplay: [DAO-CO.md](../docs/gameplay/DAO-CO.md).

## Cách tái hiện

Trong gốc repository, dùng Node.js v22.21.1 và Python 3.14 có sẵn, không cài thêm gói:

```powershell
node dev/phase6-sim.cjs
python dev/phase6-analyze.py
node dev/phase6-opportunities.cjs
node dev/phase6-encounters.cjs
node dev/phase6-natural-encounters.cjs
node dev/phase6-targeted.cjs
node dev/phase5-targeted.cjs
python dev/phase6-asset-audit.py
```

Mô phỏng chính: seed nền `0xDA0C0` (893120), **10.080 kiếp** = 6 chính sách × 4 nhóm linh căn × 2 mức thọ × 210 seed. Mỗi ô có 105 kiếp mới (`legacy=0, gen=1`) và 105 kiếp đã tích lũy đạo duyên (`legacy=20, gen=5`). Cùng seed được ghép cặp giữa chính sách. `dev/phase6-sim.cjs` nạp đúng các script production theo `index.html` qua `dev/harness.js`; dùng trực tiếp `newLife`, `load`, `cult`, `cultivationGain`, `DaoCo.quote/apply/predict`, `advance`, `alchemyOnce`, `useStone`, `breakthrough`, `EventEngine.choose`. Không sao chép công thức gameplay. Kiếp còn sống khi tới Nguyên Anh được khép bằng `advance` đến hết thọ; “chết sớm” dưới đây nghĩa là chết *trước* Nguyên Anh.

**Giới hạn fixture.** Bốn linh căn được chia đều để so sánh, không theo tỉ lệ sinh tự nhiên 60/33/5/2. Mọi nhân vật là Phàm thể, có 90 linh thảo và 50 linh thạch đầu kiếp; tiêu nguyên liệu, thời gian luyện đan và pháp trận vẫn theo hàm production. Tu luyện dùng bế quan một năm mỗi lượt. Thọ khởi đầu 120 năm hoặc biên căng thẳng 80 năm; tăng thọ sau đột phá theo game. Nhánh `legacy-save` xóa trường `daoCo`, nạp lại bằng `load()` rồi chơi tiếp; nhánh `legacy-no-bonus` bỏ chuẩn bị nhưng vẫn dùng quy trình gameplay mới. Chính sách cơ duyên bảo đảm hai sự kiện đủ điều kiện trong kiếp để đo *trần lợi ích*, không đại diện cho tần suất gặp tự nhiên. Mô phỏng chỉ theo ba mốc phẩm, không đo tiến độ Hóa Thần–Phi Thăng hoặc chi phí tìm linh thạch ngoài fixture.

Chạy lại một ca bằng seed, không ghi đè kết quả tổng:

```powershell
$env:PHASE6_CASE='maximum,bien-di,true,918124,0'
$env:PHASE6_OUTPUT='dev/results/local/phase6-case-918124.json'
node dev/phase6-sim.cjs
Remove-Item Env:PHASE6_CASE,Env:PHASE6_OUTPUT
```

Tệp dữ liệu: `dev/results/local/phase6-simulation.json` (từng kiếp, seed và biên nhận), `phase6-summary.json` (phân tầng), `phase6-natural-encounters.json`, `phase6-encounters.json`, `phase6-opportunities.json`, `phase6-targeted.tap` và ảnh `phase6-zoom-*.png`. Các tệp nằm trong vùng kết quả cục bộ được Git bỏ qua; mã tái hiện được đưa vào Git diff.

## Kết quả 10.080 kiếp

Mỗi dòng có 1.680 kiếp. Tuổi là trung bình của những người đã đạt mốc tương ứng; tháng chuẩn bị và tu luyện là trung bình trên toàn dòng. Tỉ lệ thành công là số lần đột phá thành công / tất cả lần thử, gồm cả ba mốc.

| Chính sách | Trúc Cơ | Kim Đan | Nguyên Anh | Chết trước NA | Tuổi TC / KD / NA | Tháng chuẩn bị | Tháng tu luyện | Đột phá thành / thử | Thưởng tu vi cuối kiếp TB |
| --- | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Đi nhanh, không chuẩn bị | 1.474 | 1.376 | 1.275 | 405 | 47,98 / 108,25 / 231,50 | 0 | 2.408,82 | 4.125 / 5.398 | 0% |
| Chuẩn bị cân bằng | 1.471 | 1.373 | 1.273 | 407 | 49,50 / 110,38 / 231,81 | 49,91 | 2.357,82 | 4.117 / 5.386 | 3,3% |
| Chuẩn bị tối đa | 1.464 | 1.366 | 1.274 | 406 | 50,35 / 111,35 / 233,74 | 83,23 | 2.320,16 | 4.104 / 5.364 | 6,5% |
| Có hai cơ duyên bảo đảm | 1.473 | 1.375 | 1.275 | 405 | 49,29 / 110,16 / 231,66 | 47,08 | 2.361,01 | 4.123 / 5.395 | 3,3% |
| Save cũ sau migration | 1.474 | 1.376 | 1.275 | 405 | 47,98 / 108,25 / 231,50 | 0 | 2.408,82 | 4.125 / 5.398 | 0% |
| Luồng cũ không thưởng Đạo Cơ | 1.474 | 1.376 | 1.275 | 405 | 47,98 / 108,25 / 231,50 | 0 | 2.408,82 | 4.125 / 5.398 | 0% |

Hai đối chứng Legacy khớp nhánh đi nhanh ở **toàn bộ 1.680 cặp seed mỗi nhánh**, gồm tuổi, cảnh giới, lần thử, nguyên liệu và phẩm tối thiểu. Không có dấu hiệu di trú tự cấp thưởng hoặc thêm lượt RNG trong fixture này. Các nhánh đạt Nguyên Anh trong khoảng 75,8–75,9%; khác biệt sống còn nhỏ trên mẫu phân tầng này. Ở các cặp cùng tới Nguyên Anh, thời gian đạt mốc của chuẩn bị cân bằng chậm hơn trung bình 0,26 năm và tối đa chậm hơn 0,87 năm so với đi nhanh. Thời gian tu luyện giảm tương ứng 53,86 và 85,56 tháng, trong khi chuẩn bị tiêu 49,91 và 83,23 tháng trên toàn mẫu. Đây là đánh đổi có ý nghĩa, chưa thấy tăng tốc vô hạn tới Nguyên Anh; thưởng thực tế vẫn bị chặn ở +8% và dùng giá trị cao nhất.

### Phân bố phẩm

| Chính sách | Trúc Cơ | Kim Đan | Nguyên Anh |
| --- | --- | --- | --- |
| Đi nhanh và hai Legacy | Phàm 1.474/dòng | I 1.376/dòng | Ngụy 1.275/dòng |
| Cân bằng | Địa 1.471 | V 1.373 | Chân 1.273 |
| Tối đa | Thiên 1.464 | IX 1.366 | Tử Phủ 1.274 |
| Hai cơ duyên bảo đảm | Địa 1.473 | V 1.375 | Chân 1.275 |

Các phẩm chưa đạt mốc không được tính vào cột phẩm. Kim Đan II–IV và VI–VIII có **0 lượt trong sáu chính sách cố ý nhắm I, V hoặc IX**; số 0 không có nghĩa phẩm ấy bất khả thi. Test production `dao-co-quality.test.js` xác nhận đủ Phàm/Địa/Thiên, I–IX và Ngụy/Chân/Tử Phủ trên các trạng thái chuẩn bị đạt được, bao gồm đường tới phẩm tối đa không cần cơ duyên tương lai.

### Tư chất, luân hồi và thọ

Trong nhóm Ngụy linh căn, `legacy=0`: 67/210 tới Trúc Cơ và 0/210 tới Nguyên Anh; riêng thọ 120 năm là 67/105 tới Trúc Cơ, thọ 80 năm là 0/105. Khi bắt đầu với `legacy=20`, nhánh đi nhanh đạt Trúc Cơ 198/210 và Nguyên Anh 152/210; ở thọ 120 năm, Nguyên Anh là 85/105, ở thọ 80 năm là 67/105. Luật cũ vốn thưởng tốc độ theo đạo duyên, nên đây là rào cản kiếp đầu chứ không phải một điều kiện cấm phẩm Đạo Cơ theo linh căn. Tuy vậy, trải nghiệm người chơi tư chất thấp cần playtest người thật trước khi kết luận công bằng. Trường hợp thọ 80 năm là áp lực nhân tạo, không phải mức khởi đầu mặc định.

Ở Biến dị linh căn thọ 80 năm, chuẩn bị tối đa làm số kiếp tới Nguyên Anh giảm từ 180/210 (đi nhanh) còn 170/210. Ca seed **918124**: đi nhanh tới Nguyên Anh, chuẩn bị tối đa chết trước Trúc Cơ sau 31 tháng chuẩn bị. Đây là rủi ro hữu hình của theo đuổi phẩm cao sát biên thọ, không phải lỗi mất save. Seed **903170** (Chân linh căn, thọ thường, legacy 0) là ví dụ ngược: cân bằng tới Nguyên Anh trong khi đi nhanh dừng ở Kết Đan. Chưa có cơ sở sửa ngưỡng đã duyệt từ các ca này.

### Đan Đạo và cơ duyên

| Chính sách | Linh thảo tiêu / kiếp TB | Linh thạch tiêu / kiếp TB | Mẻ luyện / kiếp TB | Đan đột phá tiêu / kiếp TB |
| --- | ---: | ---: | ---: | ---: |
| Đi nhanh | 37,83 | 10,41 | 7,66 | 3,50 |
| Cân bằng | 37,79 | 10,38 | 7,65 | 3,50 |
| Tối đa | 37,79 | 10,35 | 7,65 | 3,48 |
| Hai cơ duyên bảo đảm | 37,82 | 10,40 | 7,66 | 3,50 |

Đan và trận dùng cùng đường tiêu thụ của game; chênh lệch nhỏ do số kiếp tới mốc và RNG khác nhau sau những hành động chuẩn bị. Fixture cấp sẵn tài nguyên, nên bảng này đo **mức tiêu** chứ không đo độ khó kiếm tài nguyên.

Đo tần suất cơ duyên bằng ba lớp, tránh nhầm trần cơ duyên với trải nghiệm thường:

| Điều kiện đo | Linh tuyền | Thạch thất | Cả hai | Lặp quá một lần |
| --- | ---: | ---: | ---: | ---: |
| 20.000 lượt chọn có điều kiện / hoạt động, lịch sử rỗng | 772/20.000 Ngoại du (3,86%) | 1.069/20.000 Bế quan (5,35%) | không áp dụng | không áp dụng |
| 1.000 kiếp × 40 lần **ép** Event Engine rút, luân phiên hoạt động | 702/1.000 kiếp | 835/1.000 | 586/1.000 | 0 |
| 1.000 kiếp × 20 `explore()` + 20 hoạt động thiền, **đồng hồ sự kiện thật** | 374/1.000 kiếp | 51/1.000 | 17/1.000 | 0 |

Mẫu tự nhiên bắt đầu ở 80% tu vi, thọ 5.000 năm để cô lập tần suất, 40 hoạt động trong 10 năm; vì vậy không suy trực tiếp thành tần suất suốt một kiếp bình thường. Cơ duyên Thạch thất hiếm trong lịch hoạt động này. Nhánh cơ duyên bảo đảm của bảng 10.080 kiếp là trường hợp thuận lợi, chỉ tiết kiệm trung bình 2,83 tháng chuẩn bị so với cân bằng; **không** phải dự báo người chơi thường nhận cả hai.

## Kiểm thử và rủi ro

- Mô phỏng 10.080 kiếp chạy PASS, 96 kiếp chạy lặp hai lần cho **dữ liệu từng kiếp giống hệt**; seed và lệnh ca riêng được ghi trong JSON. Bộ phân tích xác minh các bộ đếm không âm, phẩm thuộc enum, thưởng tối đa +8%, số lần thử bằng số lần thành công cộng thất bại và tuổi các mốc tăng đúng thứ tự. Test mục tiêu Phase 1–5 bảo vệ giới hạn điểm, save, chống lặp thưởng và hành động.
- Test Node mục tiêu Phase 1–5: **147/147 PASS**. Chín lỗi fixture lịch sử Phase 5 được rà: bảy ca Vườn/Đan Đạo nạp dependency theo `index.html` và kiểm đúng giá trị `DanDao.quote`/`LinhDuoc.planIngredients`; hai ca danh mục giữ đối chiếu chính xác 72 ID/159 lựa chọn đóng băng, thêm đúng hai ID/bốn lựa chọn Phase 4. Hai suite đạt **17/17 trong ba lượt liên tiếp**, không skip, retry hay nới assertion. TAP giữ tên ca, stack và lệnh tái hiện.
- Playwright Phase 5 sau sửa CSS: **11/11 PASS**. Kiểm viewport hiệu dụng tương đương zoom trình duyệt 200% tại 1920×1080, 1366×768 và 1024×812: **1/1 PASS**, không tràn ngang, bốn nút Đạo Cơ và khung Đột phá đọc được. Đã sửa tràn ngang 109 px của hai nút Dưỡng linh tại bề rộng CSS 683 px bằng cách xuống hàng; không dùng `overflow:hidden`. Chromium headless không đổi được mức zoom toolbar qua phím tắt, nên phép này dùng nửa CSS viewport + DPR 2; **cần kiểm zoom toolbar thật thủ công tại cổng phát hành**.
- Audit: 13/13 asset Đạo Cơ có tệp và byte khớp sổ; 97/108 mục trong sổ ghi rõ quyền chưa xác minh. 13 asset Đạo Cơ kế thừa PNG do người dùng cung cấp; quyền dùng trong dự án được suy từ yêu cầu, quyền tái phân phối bên ngoài **chưa chứng minh**. Đây là cổng chặn phát hành công khai, không chặn chạy Phase 7 QA.

**Rủi ro còn lại.** Mô phỏng giả định tài nguyên ban đầu rộng rãi, không đại diện kinh tế nhặt linh thạch; chỉ đo tới Nguyên Anh; chưa có playtest người thật về cảm giác công bằng của Ngụy linh căn. Cơ duyên Thạch thất xuất hiện 5,1% trong mẫu 40 hoạt động với đồng hồ thật. Nếu mục tiêu thiết kế là phần lớn người chơi gặp cả hai trong một kiếp, đề xuất tăng cơ hội hoạt động thiền hoặc trọng số Thạch thất sau khi đo thêm mẫu chơi thật; **không đổi trọng số trong Phase 6**. Nếu mục tiêu là phẩm cao mang tính hiếm, giữ nguyên và nêu cơ duyên là tùy chọn. Phải xác minh quyền nguồn ảnh trước khi phân phối ngoài dự án.

**Khuyến nghị: GO cho Phase 7 kiểm thử nghiệm thu, NO-GO cho phát hành công khai ở thời điểm này.** Cổng Phase 7 vẫn cần QA-01–QA-09 đầy đủ, zoom toolbar thật và quyết định quyền asset; không có đề xuất sửa công thức/ ngưỡng trước khi được duyệt.
