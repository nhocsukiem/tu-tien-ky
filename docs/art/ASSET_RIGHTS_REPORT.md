# V2.4.1 — Asset Rights Gate

**Kết luận cập nhật ngày 05/12/2026:** V2.4.1 giữ **Technical GO**. Sau xác nhận nguồn và quyền của chủ dự án, **Asset Rights Gate đạt GO; Public Release đạt GO theo các cổng kỹ thuật và quyền tài sản đã đánh giá**. Đây là đánh giá đủ điều kiện phát hành, không phải lệnh triển khai hoặc bảo đảm tuyệt đối về bản quyền. Không có tệp ảnh runtime nào bị xóa, thay thế hoặc chỉnh sửa.

[Sổ quyền theo từng tệp](ASSET_RIGHTS_REGISTER.csv) ghi đủ 108 ảnh trong `img/`, gồm 97 mục của cổng V2.4.0 và 11 mục liên quan. Mỗi dòng có đường dẫn, loại nguồn, công cụ được ghi nhận, ảnh cha, lời xác nhận của chủ dự án, cơ sở điều khoản, commit/ngày Git đưa tệp vào dự án, kích thước, dung lượng và SHA-256. Cột `legacy_gate_97=yes` lọc đúng 97 mục từng bị chặn. Commit Git chứng minh lịch sử tệp, không tự chứng minh ai tạo ảnh.

Cột `historical_rights_label` giữ nguyên nhãn của sổ cũ để truy vết; những chữ “Chưa xác minh” trong cột này phản ánh **trạng thái trước xác nhận ngày 05/12/2026**. Kết luận hiện hành nằm ở `owner_rights_attestation`, `input_rights`, `public_redistribution` và `verification_status`.

## Xác nhận trực tiếp của chủ dự án

Trong cuộc trò chuyện Codex ngày 05/12/2026, chủ dự án xác nhận: **“nguồn tạo tài sản hình ảnh của Tu Tiên Ký là ChatGPT và Codex.”** Khi được hỏi rõ phạm vi, chủ dự án xác nhận **toàn bộ ảnh gốc dùng trong 108 tài sản**, gồm ba PNG Đạo Cơ và hai GIF lò đan, được tạo từ prompt/input mà mình có quyền, **không lấy ảnh bên thứ ba**, và cho phép dự án **chỉnh sửa, tạo phái sinh, phân phối công khai và thương mại**. Chủ dự án xác nhận loại tài khoản/điều khoản tạo ảnh là **Business/Enterprise**. Đây là lời xác nhận nguồn và quyền ở cấp dự án áp dụng cho từng dòng sổ; nó không cho biết chính xác ChatGPT hay Codex đã tạo từng tệp nếu hồ sơ tạo riêng không còn.

## Kết quả đối chiếu

| Loại nguồn theo chứng cứ hiện có | Số tệp | Trong 97 | Kết luận |
| --- | ---: | ---: | --- |
| ChatGPT/ImageGen được ghi trong prompt/tài liệu dự án | 24 | 20 | Chủ dự án xác nhận quyền input và quyền phân phối; 20 tệp từng có nhãn nguồn cũ chưa rõ. |
| ChatGPT hoặc Codex theo chủ dự án; chưa có ánh xạ công cụ theo tệp | 64 | 64 | Nguồn OpenAI và quyền sử dụng được xác nhận; không gán công cụ cụ thể khi thiếu hồ sơ. |
| Crop từ ảnh repository đã được chủ dự án xác nhận | 4 | 4 | Sổ nối đúng đường dẫn ảnh cha. |
| Crop từ ba PNG Đạo Cơ đã được xác nhận | 9 | 9 | Sổ ghi tên từng PNG gốc và quyền tạo phái sinh. |
| Hoạt ảnh từ các PNG trên | 4 | 0 | Kế thừa quyền PNG gốc. |
| GIF gốc do người dùng cung cấp, nguồn OpenAI được xác nhận | 2 | 0 | Bản Downloads khớp SHA-256 với game. |
| Poster trích từ GIF | 1 | 0 | Kế thừa quyền GIF gốc. |
| Ảnh tham khảo hoặc ảnh bên thứ ba trong 108 tệp runtime | 0 theo xác nhận chủ dự án | 0 | Không tự gán giấy phép CC0/MIT. |

## Điều khoản được đối chiếu

[OpenAI Services Agreement, hiệu lực 01/01/2026](https://openai.com/policies/services-agreement/) áp dụng cho ChatGPT Business/Enterprise và quy định, giữa khách hàng và OpenAI, khách hàng sở hữu Output trong giới hạn pháp luật; khách hàng chịu trách nhiệm có quyền với Input và đánh giá việc dùng Output. [Service Terms, cập nhật 13/11/2026](https://openai.com/policies/service-terms/) lưu ý Output từ tính năng tạo mã như Codex có thể chịu giấy phép bên thứ ba. Xác nhận của chủ dự án rằng không dùng ảnh bên thứ ba và có quyền với mọi input giải quyết thiếu sót nguồn/input của lần audit trước; 27 SVG đã được parse và không chứa liên kết ảnh nhúng hay tham chiếu ngoài. Điều khoản không biến các ảnh thành CC0, MIT hoặc bảo đảm độc quyền. Nếu xuất hiện bằng chứng trái với xác nhận nguồn, kết luận GO phải được rà lại.

## Bằng chứng kỹ thuật và giới hạn

- 108 đường dẫn trong sổ cũ là duy nhất và khớp đúng 108 tệp đang có trong `img/`; không thiếu hoặc ngoài sổ. SHA-256 và dung lượng hiện tại được ghi ở sổ mới.
- Lịch sử `git log HEAD --diff-filter=A -- img` truy được commit và ngày đưa vào repository cho đủ 108 tệp; sổ mới ghi từng cặp commit/ngày. Lịch sử Git hỗ trợ đối chiếu bản phái sinh và mốc tạo dự án, không thay lời xác nhận của chủ quyền.
- 13 SVG `img/icons/journal/*.svg` dài hơn số byte trong sổ cũ đúng 1 byte mỗi tệp. Bản working tree có CRLF; blob `HEAD` của mẫu `adverse.svg` có 266 byte, working copy 267 byte, và Git không đánh dấu sửa tệp. Đây là sai khác byte của checkout, **không** phải bằng chứng quyền hay thay đổi mỹ thuật. Sổ mới giữ cả byte cũ lẫn byte hiện tại.
- Hai GIF gốc người dùng cung cấp khớp SHA-256 với `img/cinema/jade-cauldron-awakening.gif` (`bc1dd32204d57e03d83e0e7a6eb3e1241761bcdd470786f9257bd7c15a32c9c1`) và `img/cinema/jade-cauldron-explosion.gif` (`d346e1a0a5d86d5edec65442385d0ce9796d5af2ab778c43fdecf1a1d9064f569`). Đường dẫn máy cá nhân của bản gốc không thuộc hồ sơ phát hành. Hash xác nhận luồng chuyển tệp, còn quyền tạo/phân phối dựa trên xác nhận riêng của chủ dự án.
- Tài liệu có hồ sơ ImageGen cho 24 tệp: chín ảnh Linh Dược, ba tranh/nội dung P3, bốn tranh nhân vật/thẻ P3, bốn icon vật phẩm P3 và bốn ảnh cảnh gieo/cây non. Tên công cụ ở 64 tệp gốc còn lại được ghi **“ChatGPT hoặc Codex theo chủ dự án; chưa ánh xạ theo tệp”**; không suy chính xác công cụ từ tên file hoặc commit.
- Ba PNG gốc của bộ Đạo Cơ được nêu tên trong [audit trước](GAME_ASSET_AUDIT.md); lượt này không thấy chúng trong `img/` hoặc tại thư mục gốc `Downloads`. Quan hệ crop/hoạt ảnh được ghi theo hồ sơ dự án và quyền tạo phái sinh đã được chủ dự án xác nhận. Nếu lưu trữ dài hạn, nên bổ sung bản gốc và mã hash để kiểm lại pixel; việc thiếu bản gốc không tự phủ định lời xác nhận quyền.

## 97 tệp từng thuộc cổng V2.4.0

**Nhóm A — 84 tệp trước đây chỉ ghi “có trong repository”.** Chủ dự án hiện xác nhận tất cả do ChatGPT/Codex tạo và cho phép dùng công khai, thương mại, sửa đổi/phái sinh. Trong đó 20 tệp có hồ sơ ImageGen cụ thể hoặc theo bộ; 64 tệp chưa ánh xạ được công cụ chính xác. Danh sách được giữ để đối chiếu với cổng cũ.

- `img/alchemy-embers.webp`
- `img/be-quan-tu-luyen.jpg`
- `img/bi-canh.jpg`
- `img/chi-diem.jpg`
- `img/cinema/furnace.webp`
- `img/cinema/gourd.webp`
- `img/cinema/herb.webp`
- `img/cinema/lid.webp`
- `img/cultivator-portrait-female.webp`
- `img/cultivator-portrait.webp`
- `img/dan-thanh-cong.jpg`
- `img/dan-that-bai.jpg`
- `img/dao-si.jpg`
- `img/dot-pha-thanh-cong.jpg`
- `img/dot-pha-that-bai.jpg`
- `img/healing-pill.webp`
- `img/hidden-relic.webp`
- `img/icons/journal/adverse.svg`
- `img/icons/journal/alchemy.svg`
- `img/icons/journal/breakthrough.svg`
- `img/icons/journal/cultivation.svg`
- `img/icons/journal/drought.svg`
- `img/icons/journal/encounter.svg`
- `img/icons/journal/fortune.svg`
- `img/icons/journal/healing.svg`
- `img/icons/journal/herb.svg`
- `img/icons/journal/injury.svg`
- `img/icons/journal/ordinary.svg`
- `img/icons/journal/treasure.svg`
- `img/icons/journal/tribulation.svg`
- `img/jade/bag.jpg`
- `img/jade/bottle.jpg`
- `img/jade/break.jpg`
- `img/jade/cloud.svg`
- `img/jade/cult.jpg`
- `img/jade/detox.webp`
- `img/jade/essence.webp`
- `img/jade/formation.jpg`
- `img/jade/heal.jpg`
- `img/jade/herb.jpg`
- `img/jade/mark-bag.svg`
- `img/jade/mark-cauldron.svg`
- `img/jade/mark-flame.svg`
- `img/jade/mark-hourglass.svg`
- `img/jade/mark-leaf.svg`
- `img/jade/mark-lotus.svg`
- `img/jade/mark-mountain.svg`
- `img/jade/mark-scroll.svg`
- `img/jade/mark-spark.svg`
- `img/jade/mark-spiral.svg`
- `img/jade/mark-sprout.svg`
- `img/jade/mark-swords.svg`
- `img/jade/mark-yin.svg`
- `img/jade/moon.jpg`
- `img/jade/qi.jpg`
- `img/jade/rank.webp`
- `img/jade/recipe.webp`
- `img/jade/stone.jpg`
- `img/linh-duoc/bang-tam.webp`
- `img/linh-duoc/garden.webp`
- `img/linh-duoc/hoa-linh-chi.webp`
- `img/linh-duoc/huyen-tam.webp`
- `img/linh-duoc/kim-quang.webp`
- `img/linh-duoc/ngoc-sam.webp`
- `img/linh-duoc/thanh-nguyen.webp`
- `img/linh-duoc/thien-huong.webp`
- `img/linh-duoc/tu-linh.webp`
- `img/linh-thao-truong-thanh.jpg`
- `img/linh-thao.jpg`
- `img/luyen-dan-thanh-cong.jpg`
- `img/luyen-dan-that-bai.jpg`
- `img/mountain-retreat.webp`
- `img/mysterySeed.png`
- `img/nhap-dao.jpg`
- `img/nu-dao-si.jpg`
- `img/qi-pill.webp`
- `img/retreat-cave.webp`
- `img/scrollFragment.png`
- `img/spirit-gourd.webp`
- `img/spirit-herb.webp`
- `img/spirit-stone.webp`
- `img/tham-hiem-bi-canh.jpg`
- `img/thu-hoach-ky-ngo.jpg`
- `img/violetFlower.png`

**Nhóm B — 4 crop phụ thuộc ảnh ở Nhóm A.** Tệp cha trực tiếp được ghi bên cạnh; xác nhận quyền ảnh gốc và phái sinh của chủ dự án áp dụng cho cả bốn.

- `img/bicanh-icon.png` ← `img/bi-canh.jpg`
- `img/bicanh-icon.webp` ← `img/bi-canh.jpg`
- `img/mountain-retreat-profile.webp` ← `img/mountain-retreat.webp`
- `img/linh-duoc/garden-banner.webp` ← `img/linh-duoc/garden.webp`

**Nhóm C — 9 WebP Đạo Cơ từ ba PNG người dùng gửi.** Chủ dự án xác nhận cả ba PNG gốc được tạo bằng ChatGPT/Codex từ input có quyền, không lấy ảnh bên thứ ba, và cho phép crop/hoạt ảnh, phân phối công khai/thương mại. Chưa gán chính xác ChatGPT hay Codex cho từng PNG khi không có bản gốc hoặc hồ sơ phiên tạo.

- `img/dao-co/spring.webp` ← `Linh Tuyền Ngọc Bích Giữa Núi Mây-1.png`
- `img/dao-co/cave.webp` ← `Hành trình tu luyện giữa núi non huyền ảo-2.png`
- `img/dao-co/truc-co.webp` ← `Hành trình tu luyện giữa núi non huyền ảo-2.png`
- `img/dao-co/kim-dan.webp` ← `Hành trình tu luyện giữa núi non huyền ảo-2.png`
- `img/dao-co/nguyen-anh.webp` ← `Hành trình tu luyện giữa núi non huyền ảo-2.png`
- `img/dao-co/purity.webp` ← `Thiền Định Bên Liên Hoa Ngọc Bích-3.png`
- `img/dao-co/compression.webp` ← `Hành trình tu luyện giữa núi non huyền ảo-2.png`
- `img/dao-co/meridians.webp` ← `Hành trình tu luyện giữa núi non huyền ảo-2.png`
- `img/dao-co/stability.webp` ← `Hành trình tu luyện giữa núi non huyền ảo-2.png`

## Tệp phụ thuộc ngoài bộ lọc 97

- Bốn hoạt ảnh `img/dao-co/purity-motion.webp`, `compression-motion.webp`, `meridians-motion.webp`, `stability-motion.webp` kế thừa ba PNG ở Nhóm C; quyền phái sinh đã được chủ dự án xác nhận.
- Hai GIF `img/cinema/jade-cauldron-awakening.gif`, `img/cinema/jade-cauldron-explosion.gif` được chủ dự án xác nhận tạo từ ChatGPT/Codex, có quyền input và phân phối. `img/cinema/jade-cauldron-poster.webp` kế thừa GIF đầu. Công cụ chính xác cho từng GIF chưa được ghi lại.
- Bốn ảnh ImageGen đã ghi sổ cũ: `img/cinema/garden-bed-hole.webp`, `garden-bed.webp`, `spirit-seed.webp`, `img/linh-duoc/seedling.webp`; nay được đối chiếu thêm với xác nhận Business/Enterprise và quyền input của chủ dự án. Không gán giấy phép CC0 hoặc MIT.

## Quyết định và dấu vết cần giữ

Không còn tệp nào trong 108 cần hỏi thêm **về quyền sử dụng**, theo lời xác nhận hiện tại của chủ dự án. Asset Rights Gate chuyển sang **GO** và V2.4.1 đạt **Public Release GO** khi kết hợp với Technical GO đã nghiệm thu. Sổ không gán loại giấy phép mở cho người nhận tài sản; đây là quyền dự án sử dụng/phân phối được chủ dự án xác nhận, đặt trong điều khoản Output Business/Enterprise. Cần lưu cuộc trò chuyện xác nhận cùng hồ sơ phát hành. Mã phiên tạo, công cụ chính xác của 64 tệp và bản gốc ba PNG là thông tin truy vết còn thiếu, không bị điền suy đoán. Nếu có tranh chấp, bằng chứng về input bên thứ ba, hoặc điều khoản tổ chức riêng khác với điều khoản đã đối chiếu, rà lại từng dòng trước khi phát hành tiếp.

Lượt audit quyền không chạy full QA vì chỉ thêm hồ sơ và script kiểm kê, không đổi mã runtime hay tài sản game. Hồ sơ này được đưa vào tag release local; không push hoặc deploy.

## Bổ sung V2.5.0 · bốn asset Thiên Địa

Ngày 06/12/2026 trong cuộc trò chuyện Codex, chủ dự án xác nhận bốn ảnh nguồn do ChatGPT ImageGen tạo và **cho phép sử dụng, chỉnh sửa, tối ưu, phát hành công khai** bốn WebP dưới đây. Đây là xác nhận quyền sử dụng/phân phối cho dự án; không gán giấy phép CC0/MIT và không tuyên bố độc quyền tuyệt đối. PNG nguồn do người dùng gửi, nằm ngoài repository; ảnh mockup tham chiếu không phải asset runtime. Sổ chi tiết và SHA-256 ở [ASSET_RIGHTS_REGISTER.csv](ASSET_RIGHTS_REGISTER.csv) và [GAME_ASSET_REGISTER.csv](GAME_ASSET_REGISTER.csv).

| WebP runtime | PNG nguồn do người dùng cung cấp | Xử lý đã thực hiện |
| --- | --- | --- |
| `img/world/dong-chau-thanh-son.webp` | `Mystical Jade Mountain Sect Map-1.png` | Xuất WebP q0.88, giữ 1448×1086 (4:3), 462.562 byte. |
| `img/world/world-hero.webp` | `Jade Mountains and Golden Cloud Ribbons.png` | Resize đồng tỷ lệ 2172×724 → 1920×640 (3:1), WebP q0.88, 178.858 byte. |
| `img/world/coc-tu-linh.webp` | `Enchanted Teal Crystal Spring Grotto-1.png` | Resize đồng tỷ lệ 1448×1086 → 640×480 (4:3), WebP q0.82, 94.210 byte. |
| `img/world/son-mon.webp` | `Emerald Mist Cultivation Realms-2.png` | Crop ô phải dưới x1445 y362 480×360, bỏ đường chia/chữ; resize đồng tỷ lệ 640×480 (4:3), WebP q0.88, 57.564 byte. |

Các thao tác crop/chuyển WebP có thể tái tạo bằng `dev/optimize-world-map.cjs` và `dev/optimize-world-p9-assets.cjs` với PNG nguồn tương ứng. Không đưa PNG nguồn hoặc screenshot QA vào danh sách phát hành.
