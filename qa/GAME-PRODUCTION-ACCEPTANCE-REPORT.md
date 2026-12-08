# Tu Tiên Ký — Production acceptance checkpoint

**Ngày:** 2026-12-07, Asia/Bangkok. **Quyết định:** **NO-GO** cho Public Production Release. Đây là nghiệm thu cây local tại branch `dev/v2.5.1-world-exploration`, HEAD ban đầu `7ac24d6`, có thay đổi chưa commit. Không có preview build tương ứng được kiểm. Không commit, tag hoặc deploy.

## Executive summary

P4.2 đưa CTA vào vùng riêng, cân hai bên và không che thiên phú tại mọi vị trí cuộn đã đo. P5.2 phóng ảnh Ngoại du và giữ nguyên asset. P6.1 Chromium/Chrome/Edge trên HTTP local PASS; Firefox/WebKit và thiết bị thật còn BLOCKED. P7.1 accelerated soak 60 chu kỳ/480 thao tác và phục hồi offline PASS. P8.1 mô phỏng 4.800 kiếp tái lập được nhưng chưa có baseline balance được duyệt. P9.1 sửa đường xuất evidence, test browser HTTP và hai fixture/expectation test cũ; full Node cuối **210/210 PASS**, Phase 0 **219/219 PASS**, gồm mutation **8/8**. Golden strict còn 27 fingerprint, 132 exact và 79 statistical delta. Release production vẫn **NO-GO**; xem phần P4.2–P9.2 cuối báo cáo cho kết quả mới nhất.

## Release candidate, môi trường và công cụ

Static HTML/CSS/JS, `localStorage`, Node v26.13.1, Windows, Chromium headless qua Playwright đã cài, HTTP local `127.0.0.1:8765`. Đã dùng `ui-ux-pro-max` để so layout/touch/accessibility; đọc Graphify skill và chọn targeted source lookup vì không có `graphify-out/graph.json`; PowerShell, Node và Playwright. Chrome và Edge headless được kiểm ở P6.1; Firefox, WebKit, thiết bị vật lý và screen reader chưa kiểm. Runtime metadata và badge hiện là V2.5.1; cây Git chưa đóng băng. Những thư mục `.agents/`, `.claude/`, file debug chưa tracked đã có trước lượt sửa và không được đưa vào bản phát hành.

## P4.1 — Final layout & spacing

| Viewport | Selector | Trước | Sau | Root cause / player impact / acceptance |
|---|---|---:|---:|---|
| 320×568 | `#roll .entry-talents`, `#rGo` | Talent y=389, h=291; CTA y=510, che 46 px | Talent tự cuộn lên trên CTA; overlap 0 px | CTA `position:fixed` phủ bảng thiên phú khi roll. Người chơi không đọc được đủ thông số ngay. Acceptance: đọc hết bảng và CTA vẫn bấm được. |
| 360×640 | cùng selector | Talent y=389, h=270; CTA y=582, che 46 px | overlap 0 px | Cùng root cause. |
| 390×844, 768×1024, 1440×900 | cùng selector | overlap 0 px | overlap 0 px | Không phát hiện lỗi này. |
| 844×390 landscape | `#roll #rGo` | Click trong luồng test không vào game, `#roll.scrollTop=0`, nội dung cao 745 px | CTA được neo trong viewport, luồng test vào game | Entry hai cột cao hơn viewport nhưng không đưa CTA vào vùng thao tác. |

Thay đổi: `js/game.js` cuộn `#roll` sau khi thức tỉnh theo `getBoundingClientRect()`; guard `requestAnimationFrame` cho Node harness. `css/field-guide.css` đưa CTA về flow khi ô tên focus, thêm bố cục màn thấp và nâng nút utility lên 44 px. Khả năng hoạt động với bàn phím ảo thiết bị thật vẫn chưa được xác minh. Ảnh [trước 320×568](evidence/production-acceptance/ui-before/entry-rolled-320x568.png) và [sau cùng seed/viewport](evidence/production-acceptance/ui-final/entry-rolled-320x568.png); vùng cần xem là hàng `Thể chất` dưới CTA trong ảnh trước. [DOM metrics trước](evidence/production-acceptance/ui-before/metrics.json), [sau](evidence/production-acceptance/ui-final/metrics.json).

## P5.1 — Visual composition and assets

Review runtime có thể tiếp cận: entry trước/sau roll, Tu hành, Linh Điền, Đan Đạo, bản đồ và Cốc Tụ Linh ở 320, 360, 390, 768, 1440 px. Desktop 1440×900 dùng hai cột, panel nhân vật/trang bị/nhật ký bên trái và hoạt động bên phải; ảnh hành động, CTA có hierarchy rõ. Mobile xếp một cột, hồ sơ ở trên, hành động sau đó, bottom navigation hiện tại vẫn truy cập được. Ảnh [desktop](evidence/production-acceptance/ui-final/cultivation-1440x900.png), [mobile](evidence/production-acceptance/ui-final/cultivation-390x844.png), [bản đồ](evidence/production-acceptance/ui-final/world-map-390x844.png), [địa điểm](evidence/production-acceptance/ui-final/world-place-390x844.png). Không chèn wireframe vào game.

| Screen / action | Asset path | Original | Rendered 390 px | Container / ratio / fit | Finding, recommendation, priority |
|---|---|---:|---:|---|---|
| Tu hành / hồ sơ | `img/mountain-retreat-profile.webp` | 288×320 | 125×186 | Khung hero, `cover` | KEEP; chủ thể còn rõ; kiểm crop trên thiết bị thật P2 |
| Ngoại du | `img/tham-hiem-bi-canh.jpg` | 960×717 | 198×62 | Banner cắt ngang, `cover` | IMPROVE nếu ảnh hoạt động phải nổi bật hơn; P2 |
| Thiên Địa / bản đồ | `img/world/dong-chau-thanh-son.webp` | 1448×1086 | 340×255 | 4:3, `cover` | KEEP; không méo; P3 |
| Cốc Tụ Linh | `img/world/coc-tu-linh.webp` | 640×480 | 368×208 | Hero ~16:9, `cover` | KEEP; chủ thể/CTA đọc được ở mobile; P3 |
| Nhập đạo | `img/nhap-dao.jpg` | Chưa đo trong probe | cover banner | `.entry-cover` | KEEP; header tự cuộn sau roll để ưu tiên bảng thiên phú; P2 |

Nguồn kích thước render và trạng thái loaded trong [audit DOM](evidence/production-acceptance/responsive/mobile-after.json). Đây là audit những ảnh xuất hiện trong các màn đã mở; chưa phải bảng mọi action/GIF/late-game. Không tạo asset mới. [Danh sách asset đề xuất đã có](../docs/releases/V2.5.1-ASSET-NEEDS.md) vẫn là đề xuất, không phải điều kiện tự động thay ảnh.

## P6 — Responsive, browser và accessibility

Playwright đo 1920×1080, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812, 360×640, 320×568 và landscape 844×390. 11 portrait × ba màn Tu hành/bản đồ/địa điểm không có horizontal overflow trong lượt audit; landscape sau sửa cũng không tràn. Lượt đầu landscape bị timeout và ảnh/lý do được giữ ở [landscape trước](evidence/production-acceptance/responsive/error-844x390.png). Trong năm mobile × ba màn, sau sửa không control hiện nào dưới 44×44 px. Trước sửa ở Thiên Địa: `#worldThemeChoice`/`#worldBack` h42; địa điểm `#worldBack` h38, `.world-map-back` h35. Sau sửa tối thiểu 44. [Audit trước](evidence/production-acceptance/responsive/audit.json), [audit mobile sau](evidence/production-acceptance/responsive/mobile-after.json), [landscape sau](evidence/production-acceptance/responsive/landscape.json).

CSS selector sửa ở `css/world.css`: `.world-screen :is(.world-top-actions button,.world-theme-label select,.world-map-back)` và các override địa điểm. Chưa chạy Firefox/WebKit/Safari thực tế, zoom 125/150/200%, screen reader, kiểm tương phản toàn màn, bàn phím ảo thiết bị thật hoặc orientation change trên thiết bị. Các ca focus/Escape cũ và Phase 0 browser UI PASS nhưng không tương đương chứng nhận WCAG.

## P7 — Performance, stability and recovery

Ba context Chromium cold trên local HTTP 390×844: ready sau Web Lock **384/397/366 ms**, chuyển sang Thiên Địa **130/113/104 ms**, 77 request, 2,384,041 byte body mỗi lượt, 0 page error. Đây là phép đo máy local không throttling, không có target performance được duyệt. [Dữ liệu gốc](evidence/production-acceptance/performance/sample.json). Web Locks single-writer mới chạy lại PASS desktop 1280 và mobile 390: concurrent write trả một `ok`, một `SAVE_LOCKED`, chuyển quyền và reload khôi phục tiến trình; thiếu Web Locks chặn ghi. Bằng chứng lịch sử từ P5 vẫn nằm trong `evidence/hardening-p5/single-writer.json`.

Không có phiên chơi tự nhiên 60 phút, accelerated soak riêng, CPU/memory trend nhiều điểm, throttling/offline, lỗi storage/script hay browser crash recovery toàn diện. P7 chỉ **PARTIAL**.

## P8 — Gameplay balance and progression

Seed `0xDA0C0` (893120), `PHASE6_REPS=3`: 144 kiếp = sáu policy × 24. Đạt Nguyên Anh: fast 19/24, balanced 20/24, maximum 20/24, opportunity 20/24, hai legacy 19/24 mỗi nhóm. Fixture cấp 50 linh thạch, 90 linh thảo, chia nhóm linh căn đều và theo script policy; đây không phải natural gameplay. Mẫu quá nhỏ để kết luận chênh lệch 1 kiếp có ý nghĩa. [Rows/seed/assumptions](evidence/production-acceptance/balance/seeded-144-lives.json). Baseline 10.080 kiếp và giới hạn của nó ở [báo cáo cũ](../dev/PHASE6-BALANCE.md). Không sửa luật/công thức/RNG. Late-game Phi Thăng và mục tiêu balance Product Owner vẫn **BLOCKED**.

## P9 — Regression, golden và release acceptance

| Check | Kết quả | Evidence / lý do |
|---|---|---|
| Phase 0 full sau thay đổi cuối | **219/219 PASS** | [summary](evidence/production-acceptance/regression/phase0-final/summary.json), gồm browser UI và 8/8 mutation |
| Full Node trực tiếp 32 file, tuần tự | **197/210 PASS; 13 FAIL** lượt đầu | [TAP đầy đủ](evidence/production-acceptance/regression/full-node.tap). 8 `EPERM` vì test ghi đè screenshot cũ trong `dev/results/local`, 3 `file://` không vào game vì Web Locks fail-closed, 2 `requestAnimationFrame` thiếu trong Node harness. |
| Save targeted sau guard | **23/23 PASS** | `node --test dev/save.test.js`; hai ca lỗi guard đã PASS. Full suite chưa chạy lại sau sửa cuối. |
| Golden exact/strict source | **FAIL** | [log](evidence/production-acceptance/regression/golden/01-snapshot.txt): 27 file fingerprint, 132 exact difference, 79 beyond 5 sigma. Chưa phân loại từng delta; không regenerate. |
| Multi-tab | **PASS 3 case** | Hai viewport và không Web Locks; xem P7. |
| Asset rights register | **112/112 path và SHA-256 khớp** | [Sổ quyền](../docs/art/ASSET_RIGHTS_REGISTER.csv) có xác nhận chủ dự án theo từng asset; không suy từ hash ra quyền. |

**Root cause phần còn mở:** Golden cũ không đại diện cho cây V2.5.1 hiện hành; cần review từng delta. Browser test dùng `file://` trái với điều kiện Web Locks secure context, nên test harness cần chuyển sang HTTP mà vẫn giữ assertion. Một số test luôn xuất vào tên PNG cũ và bị workspace chặn ghi đè; cần output path mới, không xóa ảnh cũ. Runtime metadata V2.5.0, dirty tree, preview chưa có và coverage thiết bị/late-game còn thiếu.

## Product quality score (nội bộ)

Chấm tạm **52/75 điểm đã đánh giá**, **25 điểm chưa chấm**; không suy ra điểm tổng /100 hoặc release PASS. Functional Gameplay 11/15 (Phase 0 và gameplay early), Save & State 12/15 (multi-tab targeted), UI/UX 7/10, Spacing 7/10, Visual 6/10, Mobile 7/10, Accessibility 2/5. Performance 0/10 **chưa chấm** vì thiếu soak/throttling, Balance 0/10 **chưa chấm** vì mẫu nhỏ/late-game, Security & Release 0/5 **chưa chấm** vì thiếu preview và candidate sạch. Điểm là đánh giá nội bộ có giới hạn coverage, không chứng nhận tiêu chuẩn.

## Release decisions

| Gate | Quyết định |
|---|---|
| Functional, save, state/timer | BLOCKED — targeted PASS, full regression chưa xanh |
| UI/UX, spacing, visual composition | BLOCKED — các màn chính cải thiện, toàn bộ trạng thái chưa audit |
| Mobile, cross-browser, accessibility | BLOCKED — Chromium viewport PASS; thiết bị/engine khác chưa kiểm |
| Performance, balance | BLOCKED — thiếu soak và target/natural late-game |
| Image/GIF/animation | BLOCKED — ảnh chính đã kiểm, action/cinematic toàn bộ chưa kiểm |
| Asset rights | GO theo owner attestation và register 112/112; quyền input không thể độc lập xác minh |
| Technical release, Public Production Release | **NO-GO** — golden, full regression, release identity và preview còn mở |

## Next actions and evidence index

1. Đổi output path QA cũ sang thư mục nghiệm thu mới, chuyển browser tests `file://` sang HTTP secure origin, giữ assertions; chạy lại full Node và toàn Phase 0 sau thay đổi cuối.
2. Review từng nhóm golden delta, version/branch và candidate sạch; dựng preview đúng commit rồi kiểm save, assets, browser và rollback trên preview.
3. Bổ sung Firefox/WebKit, thiết bị thật, bàn phím ảo, zoom, screen reader, 60 phút natural play, throttling/recovery, late-game/ascension trước quyết định GO.

Ảnh before/after và metrics: `evidence/production-acceptance/ui-before/`, `ui-after/`, `ui-final/`. Responsive `responsive/`, performance `performance/`, balance `balance/`, regression `regression/`. Các ảnh là screenshot runtime Playwright, không phải mockup AI. Các test FAIL được giữ nguyên trong TAP và golden log.

## Final continuation P4.2 → P9.2 — supersedes earlier checkpoint results

### P4.2 — Layout, scroll range và CTA

Root cause của lỗi Product Owner chỉ ra: `#rGo` từng được đặt `position:fixed` trên nội dung `.entry-talents`, sau đó bản P4.1 chỉ cuộn nội dung lên khi roll. Bố cục hiện tại dùng `.roll-card` grid, `.entry-page` là vùng cuộn riêng và `.entry-primary-action` là footer riêng; `#rGo` rộng bằng vùng footer trừ padding và cao 48 px. Mobile `320×568`, `360×640`, `390×844`, landscape `844×390`, desktop `1440×900` được đo tại đầu, giữa và cuối vùng cuộn. **15/15 trạng thái overlap 0 px**, nút trong card, hit test đúng `#rGo`, click vào game thành công. Ở 320×568, footer x=15–305, nút x=31–289, y=493–541; panel thiên phú cuộn độc lập phía trên. Layout landscape giữ ô tên và nút có thể thao tác. [Raw DOM metrics](evidence/production-acceptance/p42-scroll-final/metrics.json), [ảnh trước 320](evidence/production-acceptance/ui-before/entry-rolled-320x568.png), [ảnh sau 320 đầu cuộn](evidence/production-acceptance/p42-scroll-final/entry-top-320x568.png), [ảnh sau 320 cuối cuộn](evidence/production-acceptance/p42-scroll-final/entry-end-320x568.png), [ảnh sau desktop](evidence/production-acceptance/p42-scroll-final/entry-end-1440x900.png). Ảnh Product Owner là wireframe tham khảo, không dùng làm asset.

### P5.2 — Hình ảnh và visual composition

`.scenic-frame` của Ngoại du được tăng chiều cao, và ở mobile ảnh xếp trên nút hành động. Ảnh runtime 390 px từ **198×62** thành **328×138**; desktop 1440 px từ khoảng **438×59** thành **438×94**. Giữ `img/tham-hiem-bi-canh.jpg` 960×717, `object-fit:cover`, không thêm ảnh và không sửa gameplay. [Ảnh trước](evidence/production-acceptance/p91-regression/phase5-ui/phase5-after-mobile-light.png), [ảnh sau mobile](evidence/production-acceptance/p52-visual/expedition-390x844.png), [ảnh sau desktop](evidence/production-acceptance/p52-visual/expedition-1440x900.png), [kích thước DOM](evidence/production-acceptance/p52-visual/metrics.json). Các màn Tu hành, Túi đồ, Linh Điền, Đan Đạo, Thiên Địa/địa điểm và Đạo Cơ có ảnh/chụp trong P5.1 và regression browser; Đột phá, thiên kiếp, luân hồi, phi thăng và toàn bộ GIF/cinematic chưa được xác minh bằng natural late-game, nên visual gate vẫn **PARTIAL**.

### P6.1 — Browser, save và accessibility

Playwright trên HTTP local, Chromium, Chrome và Edge headless đều **PASS** ở 320×568 và 390×844: CTA có accessible name, cao 48 px, trong card; Web Locks tồn tại, reduced motion không gây lỗi, vào Thiên Địa không tràn ngang, không page error. [Kết quả theo browser/viewport](evidence/production-acceptance/p61-browser/results.json). Kiểm single-writer/multi-tab và thiếu Web Locks từ [evidence P1.1](evidence/hardening-p5/single-writer.json); không có fallback ghi save khi thiếu Web Locks. Firefox và WebKit **BLOCKED** do binary Playwright chưa cài; không tự cài dependency. Thiết bị thật, HTTPS remote, multi-window độc lập, bàn phím ảo, screen reader, tương phản toàn giao diện và zoom trên toàn màn **chưa đạt coverage**. Browser regression focus/keyboard, viewport và zoom chạy trong suite; đó không thay thế xác nhận thiết bị thật.

### P7.1 — Stability và recovery

Accelerated UI soak **PASS**: 60 chu kỳ, 480 thao tác điều hướng/modal, 24,205 ms, 0 page error; cold/warm load 324/193 ms. DOM sau khởi động ổn định 781–782 node, listener add 27 không tăng, timer active 0 sau pause auto, save 3→69; heap 3.78→4.36 MB trong một lượt, **không đủ để kết luận leak**. [Time series và raw counters](evidence/production-acceptance/p71-soak/result.json). Offline save/reload **PASS**: tháng 192→193, khí 0→1.2 khi offline và khôi phục online; [raw result](evidence/production-acceptance/p71-recovery/offline-save.json). Phiên chơi tự nhiên 60 phút, CPU/network throttling định lượng, background/foreground trên thiết bị thật và crash recovery còn **BLOCKED/PARTIAL**.

### P8.1 — Progression và balance

Mô phỏng deterministic 100 seed × bốn linh căn × sáu policy × hai kiếp = **4.800 kiếp** từ Luyện Khí đến tử vong hoặc Phi Thăng; toàn bộ rows/summary trùng byte với audit V2.5.1 cũ trong repo. Tỷ lệ phi thăng theo policy (800 kiếp mỗi nhóm): retreat 87 (10.9%), explore 98 (12.2%), dao 111 (13.9%), garden 89 (11.1%), alchemy 103 (12.9%), mixed 151 (18.9%). Median tuổi theo policy lần lượt 1259, 1469, 1548, 1331, 1295, 993; p90 lần lượt 7943, 8374, 8445, 7948, 8190, 3035. [Raw simulation, seed và policy](evidence/production-acceptance/p81-balance/paired-4800-lives.json). Đây là simulation có policy/script, tài nguyên và event assumptions riêng; audit cũ **không phải baseline balance Product Owner duyệt**. Chưa chứng minh natural player journey, late-game UI, exploit economy hay target success rate; **Balance BLOCKED**. Không thay công thức/xác suất.

### P9.1 — Regression và golden

Tám ca `EPERM` được giải quyết bằng `QA_EVIDENCE_DIR` riêng, giữ evidence cũ; ba browser test chạy HTTP local qua `QA_BASE_URL`. Assertions gameplay giữ nguyên. Run đầu sau sửa test harness đạt **210/210 PASS**, [TAP](evidence/production-acceptance/regression/full-node-p91.tap). Sau đồng bộ release identity, test nhãn V2.5.0 cũ được cập nhật. Một lượt full Node đồng thời với Phase 0 phát hiện test injury clock không cố định thể chất; với “Tự Trị Chi Thể”, hồi thương tăng gấp đôi. Fixture được cố định là “Phàm thể” theo kỳ vọng test, không sửa gameplay. Full Node cuối **210/210 PASS**, [TAP cuối](evidence/production-acceptance/regression/full-node-p92-verified.tap). Phase 0 cuối **219/219 PASS**, gồm browser UI 7/7 và mutation 8/8, [summary](evidence/production-acceptance/regression/phase0-p92/summary.json). Mọi lượt FAIL trước được giữ trong evidence.

[Raw golden differences](evidence/production-acceptance/p91-golden/differences.json) xác nhận **27 file fingerprint, 132 exact, 79 statistical** trên candidate hiện tại. Phân loại: thay metadata V2.5.1, layout/asset fingerprint trong phạm vi UI là **intentional candidate change**; `explore.choiceShare` đo `S.ev` legacy trong khi Event Engine mới lưu pending riêng là **test defect/metric obsolete** đối với hành vi V2.5.1 (không tự sửa golden); 12 `protectedSource` hash và các nhóm breakthrough 40 exact/26 statistical, timers 12, repetition 11, event data 14 và event distribution còn **unverified against historical baseline**, không thể mặc nhiên coi là intended. Không phát hiện regression mới từ full Node, nhưng strict golden vẫn **FAIL**. Không regenerate baseline.

### P9.2 — Candidate và quyết định nghiệm thu

`index.html` application-name và `js/game.js` badge đồng bộ **V2.5.1 · World Exploration**. App dùng static HTML/CSS/JS, localStorage, không có backend/dependency lockfile; `git -c core.whitespace=cr-at-eol diff --check` không có whitespace error (repo có file CRLF). Runtime entry, CSS, JS, event engine đã tracked; QA/evidence mới còn untracked và candidate chưa đóng băng. Sổ quyền asset [ASSET_RIGHTS_REGISTER.csv](../docs/art/ASSET_RIGHTS_REGISTER.csv) có **112/112** path/SHA-256 khớp và owner attestation, không chứng minh độc lập giấy phép nguồn. Kiểm source runtime không thấy hardcoded API key/token/password; chuỗi `secret_seed` là tên event gameplay. Save migration/rollback giữ bằng chứng P1/P2 và Phase 0 fixtures; rollback production cần backup save thực và thử trên preview. HTTP local `127.0.0.1:8765` là thử build tĩnh tương đương về asset và navigation, **không phải preview theo commit/release identity**.

| Gate | Final decision | Lý do còn mở |
|---|---|---|
| Functional | **PASS có giới hạn** | Full Node/Phase 0 sau đổi identity; natural late-game chưa đủ |
| Save Integrity | **PASS có giới hạn** | Multi-tab Chromium, Web Locks fail-closed và offline/reload PASS; engine khác chưa kiểm |
| UI/UX | **PARTIAL** | CTA overlap đã đóng, ảnh Ngoại du cải thiện; toàn bộ cinematic/late-game chưa đủ |
| Mobile | **PARTIAL** | Viewport giả lập PASS, thiết bị thật/keyboard ảo chưa kiểm |
| Performance | **PARTIAL** | Accelerated soak PASS; natural 60 phút và throttling thiếu |
| Balance | **BLOCKED** | Chưa có target/baseline được duyệt và natural journey |
| Accessibility | **PARTIAL** | Accessible name, touch/focus/reduced motion targeted; screen reader/contrast/zoom tổng thể thiếu |
| Asset Rights | **PASS theo owner attestation** | 112/112 register hash khớp; nguồn quyền cần owner chịu trách nhiệm |
| Technical Release | **BLOCKED** | Golden strict FAIL, dirty candidate, preview/rollback chưa xác minh |
| Public Production | **NO-GO** | Chưa đạt technical release và các gate còn mở |

Để tạo preview có thể duyệt: đóng băng một commit sau khi Product Owner phê duyệt phạm vi file, publish đúng static root qua HTTPS staging với cache policy rõ, lưu URL và commit SHA, kiểm version badge, đường asset/case, tải save cũ trên bản sao dữ liệu, rollback và smoke desktop/mobile trên chính URL đó. Không commit, push, tag hoặc deploy trong lượt nghiệm thu này.

## RC1 → RC3 — 2026-12-08, WIP checkpoint

Các kết quả dưới đây bổ sung cho checkpoint P9.2. Không mở lại phase đã PASS; thay đổi runtime trong RC chỉ xử lý bố cục và thứ tự bàn phím. Product Owner đã cho phép **commit/push WIP để tiếp tục ngày mai**; không tag hoặc deploy. RC4 staging và RC5 production acceptance chưa bắt đầu.

**Handoff 2026-12-08:** Product Owner yêu cầu lưu WIP lên Git và tiếp tục ngày mai. Lượt natural-play đầu dừng ở phút 43 do lỗi script sau chuyển sinh; lượt đã sửa được dừng theo yêu cầu ở khoảng phút 5, cả hai **không đạt natural gameplay 60 phút**. Raw evidence vẫn ở `rc2-natural-play-final/` và `rc2-natural-play-verified/` trên máy local. Không được xem RC2/RC3 là PASS hoặc freeze. Ngày mai cần chạy lại `qa/automation/rc2-natural-play.cjs` đủ 60 phút trên local HTTP, xác nhận có `result.json`, kiểm `recovery.saveSame`, cập nhật báo cáo, rà diff/status rồi mới đề xuất PO Approval cho golden và phạm vi candidate. Evidence lớn chưa nằm trong commit WIP.

Lệnh tiếp tục từ thư mục repo bằng **hai cửa sổ PowerShell**:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory .
```

```powershell
$env:QA_PLAY_DIR='../evidence/production-acceptance/rc2-natural-play-60min-resume'
node qa/automation/rc2-natural-play.cjs
```

Sau khoảng 60 phút, đọc `qa/evidence/production-acceptance/rc2-natural-play-60min-resume/result.json` và kiểm `durationMs >= 3600000`, `errors.length === 0`, `recovery.saveSame === true`, action sau chuyển sinh vẫn tiếp tục. Sau đó cập nhật báo cáo và chỉ đề xuất Product Owner duyệt RC1–RC3; chưa dựng staging trước phê duyệt.

### RC1 — Đề xuất xử lý golden lịch sử

Golden `dev/golden/legacy-snapshot.json` và file MD5 được thêm tại commit **`b4e6f20` (V2.3.1)**. Candidate hiện ở HEAD `7ac24d6` cùng thay đổi local; từ HEAD đến cây hiện tại, `js/game.js` chỉ đổi `APP_VERSION`, các file cơ chế `character/events/tribulation/event-engine/events-v2/world-*` không có diff runtime. Vì vậy RC này không đưa thay đổi công thức, xác suất hay catalog ngoài phạm vi được duyệt. So sánh trên candidate mới vẫn là **27 file fingerprint, 132 exact và 79 statistical** (seed 12345/777, ngưỡng 5σ). [Raw differences](evidence/production-acceptance/rc1-golden/differences.json), [bảng phân loại đủ 238 dòng](evidence/production-acceptance/rc1-golden/classification.csv), [bản JSON kèm Git origin](evidence/production-acceptance/rc1-golden/classification.json).

| Nhóm | Intentional Change | Obsolete Test / Metric | Confirmed Regression | Unverified Difference | Căn cứ chính |
|---|---:|---:|---:|---:|---|
| 27 fingerprint | 18 | 0 | 0 | 9 | Git last-change từng file, bản quyền asset, phạm vi UI/World/Dao Co |
| 132 exact | 17 | 44 | 0 | 71 | V2.4.2 ordinary Qi loss cap, legacy-vs-Engine metric, source hash và breakthrough |
| 79 statistical | 8 | 14 | 0 | 57 | Pool/cooldown, RNG stream của snapshot và outcome chưa được chuẩn hóa |

**Nhóm quan trọng:** `explore.choiceShare` và `repetition` dựa vào `S.ev`/`raiseEvent` legacy nên không đại diện pending/history của Event Engine V2.5.1. `timers.realm0.choiceTicks` phản ánh `nextEv` floor 6→24 tháng trong lịch sử; các timer khác dùng công thức không đổi nhưng snapshot chia sẻ luồng RNG với các phép lấy mẫu trước đó. `EVENTS[2]`, `EVENTS[8]`, `PASS[1]` có trần phạt tu vi 120 năm đã duyệt tại [V2.4.2 Balance Decisions](../docs/releases/V2.4.2-BALANCE-DECISIONS.md). Hash `breakthrough` thay do tích hợp phẩm Đạo Cơ và mốc hành trình trong V2.4; `tribulation` thay trình bày/cảnh báo stale session. Các hash cơ chế còn lại, 14 event-data exact và phân phối/success-rate breakthrough vẫn **Unverified Difference** nếu so với V2.3.1; hash hoặc 5σ một mình không chứng minh hồi quy hay tính đúng. [Mô phỏng 4.800 kiếp](evidence/production-acceptance/p81-balance/paired-4800-lives.json) trùng audit V2.5.1 trước RC, nhưng audit đó chưa phải balance baseline được Product Owner duyệt.

**Đề xuất phê duyệt baseline:** (1) giữ nguyên golden V2.3.1 làm hồ sơ lịch sử; (2) Product Owner xác nhận phạm vi intentional/obsolete theo CSV; (3) review riêng 9 fingerprint và 128 value còn unverified, đặc biệt breakthrough/event-data/protected-source; (4) sau khi có target gameplay và kết quả kiểm độc lập, tạo **baseline mới có version riêng** và test metric Event Engine mới. RC này **không regenerate/overwrite** golden và strict golden vẫn FAIL. Không có Confirmed Regression mới từ các phép thử hiện có; đó không phải kết luận rằng 128 khác biệt chưa xác minh đều an toàn.

### RC2 — Finding bố cục Ngoại du và kiểm tra toàn màn

Ảnh Product Owner là vùng cắt có khung đỏ đánh dấu khoảng trống. DOM runtime tại 320/390 px cho thấy `#explorePanel` cách `#nurturePanel` **9 px**, không tái hiện một khoảng trống 215 px ngay sau Ngoại du. Audit rộng hơn phát hiện nguyên nhân giãn rỗng thực ở desktop: `.layout-grid` dùng hàng `auto 1fr`, `.journal #log` dùng `flex:1`/`height:0`, còn lưới cột phải tại màn ≥1600 px dùng hàng cuối `minmax(min-content,1fr)`. Khi nội dung hai cột lệch nhau hoặc panel ẩn, các track/panel nhận chiều cao dư. `index.html` và `css/field-guide.css` hiện đặt Nhật ký trong cột trái trên desktop với chiều cao theo nội dung, hàng cột phải dùng `auto`/`align-content:start`, Đạo Cơ không bị kéo giãn theo Ngoại du. `js/layout.js` chuyển Nhật ký ra cuối DOM khi ≤859 px để thứ tự Tab theo màn mobile và đưa về cột trái khi desktop.

Ở **1440×900**, Nhật ký từ **454 px → 153 px**; ở **1024×768**, **506 px → 188 px**; ở **1920×900**, Đạo Cơ từ **152 px → 69 px** trong hàng cùng Ngoại du. Mobile 320/390 giữ khoảng cách giữa Ngoại du và Dưỡng linh 9 px, không có tràn ngang; các panel không bị kéo giãn để lấp diện tích. Trạng thái giả lập ascension 1920 px cho thấy 3 hàng grid trống **0 px** khi các activity panel ẩn. [Ảnh desktop trước](evidence/production-acceptance/rc2-layout-before-complete/1440x900.png), [sau](evidence/production-acceptance/rc2-layout-after-keyboard/1440x900.png), [mobile trước](evidence/production-acceptance/rc2-layout-before-complete/390x844.png), [mobile sau](evidence/production-acceptance/rc2-layout-after-keyboard/390x844.png), [metrics trước](evidence/production-acceptance/rc2-layout-before-complete/metrics.json), [metrics sau](evidence/production-acceptance/rc2-layout-after-keyboard/metrics.json), [hidden-state metrics](evidence/production-acceptance/rc2-hidden-layout/results.json). Ở desktop trung bình, cột phải vẫn dài hơn cột trái do số module thật; phần nền ngoài panel còn lại là độ lệch chiều cao cột, không thêm filler.

### RC2 — Browser, performance, late-game và accessibility

Product Owner cho phép cài hai **Playwright browser binaries** Firefox/WebKit vào cache máy; không thêm package vào repo. Lần cài trong sandbox bị `EPERM` tại `ms-playwright/__dirlock`; sau khi được cấp quyền ghi cache, Firefox 153.0 và WebKit 26.5 cài thành công. Firefox headless trong sandbox không tạo được tab subprocess nên ma trận chạy với quyền thực thi browser ngoài sandbox. [Ma trận RC3 sau thay đổi cuối](evidence/production-acceptance/rc3-freeze-browser/results.json) **10/10 PASS** dùng Chromium, Firefox, WebKit, Chrome và Edge ở 390×844/1280×800; mỗi lượt kiểm secure HTTP context, Web Locks, BroadcastChannel, tab/popup không thể ghi khi không có quyền, save offline và reload. Nhánh không có Web Locks giả lập riêng trên cả năm browser: [5/5 PASS, save giữ nguyên và thông báo rõ](evidence/production-acceptance/rc2-no-locks/results.json). Đây là headless automation, không đại diện iOS Safari hoặc Android Chrome vật lý.

[Throttling](evidence/production-acceptance/rc2-throttle/results.json) trên Chromium local: ready 308 ms bình thường, 1.497 ms ở CPU 4×, 14.569 ms ở giả lập mạng chậm; 72 resource requests/lượt, 0 page error và 0 tràn ngang. [Accelerated soak RC2](evidence/production-acceptance/rc2-accelerated-soak/result.json) **PASS** 60 chu kỳ/480 thao tác trong 25,8 giây, save 3→69, DOM ổn định khoảng 782 node sau khởi động, listener add giữ 28, heap 3,81→4,35 MB; một lượt ngắn không chứng minh không có leak. Soak này giữ riêng khỏi phiên chơi tự nhiên 60 phút RC2. Ba engine headless đều báo `document.hidden=false` cho cả hai tab khi đổi `bringToFront()`; [raw visibility probe](evidence/production-acceptance/rc2-visibility/results.json) chứng minh môi trường **không tạo background/foreground thật**, nên gate đó vẫn BLOCKED cho manual device test.

**Natural-play harness finding:** [lượt đầu, giữ nguyên evidence](evidence/production-acceptance/rc2-natural-play-final/progress.json) đi qua một vòng đời trong 37 phút nhưng script không nhận diện màn Nhập đạo sau chuyển sinh; từ đó các click vào Tu luyện không thực thi. Lượt này **không đạt** yêu cầu 60 phút chơi thật dù không có page error. Script nay kiểm `#roll`, thức tỉnh linh căn rồi bắt đầu kiếp mới, và chỉ ghi action khi click thành công; nhánh này đã được thử riêng trên browser. [Lượt đã sửa](evidence/production-acceptance/rc2-natural-play-verified/progress.json) được dừng theo yêu cầu Product Owner ở khoảng phút 5 để lưu WIP lên Git, nên cũng **chưa đạt** gate 60 phút. Cần chạy một lượt đầy đủ từ đầu vào ngày mai.

[Mười fixture visual](evidence/production-acceptance/rc2-late-fixtures-final2/results.json) tại 390×844 và 1440×900 bao phủ Đạo Cơ, điều kiện Đột phá, Thiên kiếp (reduced motion), Luân hồi và Phi Thăng; 0 page error, 0 tràn ngang. Đây là state fixtures, không phải hành trình người chơi tự nhiên hoặc xác nhận xác suất. [Accessibility probe cuối](evidence/production-acceptance/rc2-accessibility-keyboard/results.json) trên dark/light và 390/640/1280 px: 0 control visible thiếu accessible name sau khi tính `<label>`, focus `#saveNow` có outline 2 px, reduced motion nhận đúng, 0 tràn ngang. Mẫu contrast tiêu đề Ngoại du/nền panel đạt **10,83:1 dark, 5,90:1 light**. Mẫu này không thay thế audit tương phản toàn diện hay screen reader. Test zoom 200% effective viewport trong Full Node; headless không điều khiển zoom toolbar thật.

**Checklist thiết bị thật trước RC5:** Android Chrome và iOS Safari qua HTTPS staging; kiểm viewport dọc/ngang/safe area, bàn phím ảo tại ô nhập tên, nút CTA và cuộn toàn trang, Tab/focus hoặc bàn phím ngoài, zoom và cỡ chữ hệ thống, VoiceOver/TalkBack, chuyển app/background/foreground, hai tab và hai cửa sổ, offline/reconnect, save cũ trên bản sao dữ liệu, ảnh/GIF/cinematic và hồi phục sau kill/relaunch. Chỉ ghi PASS cho từng mục sau khi đo trên thiết bị thực; hiện **physical device và screen reader BLOCKED**.

### RC3 — Candidate freeze preparation, chưa commit

Git tree còn dirty. Asset runtime không có diff trong `img/`; badge hiển thị, `title`, `aria-label`, application-name đều là **V2.5.1 / World Exploration**. [Asset path + case audit](evidence/production-acceptance/rc3-assets/results.json) kiểm 135 reference tĩnh: **135 PASS, 0 missing, 0 case mismatch**. Scan runtime `index.html/js/css/manifest` không thấy mẫu API key, client secret, password hoặc bearer token; `git -c core.whitespace=cr-at-eol diff --check` không có lỗi whitespace. [Full Node](evidence/production-acceptance/regression/full-node-rc3-freeze.tap) **210/210 PASS**, [Phase 0 sau thay đổi cuối](evidence/production-acceptance/rc3-freeze-phase0/summary.json) **219/219 PASS**, [single-writer cuối](evidence/production-acceptance/rc3-freeze-single-writer/single-writer.json) **3/3 PASS**. App không có backend, package manifest hay Vercel config; bản hiện tại là static root với localStorage key cũ. Phase 0 fixtures và browser save/reload là bằng chứng migration trong phạm vi test; rollback trên HTTPS preview chưa kiểm.

**Danh sách file đề xuất đưa vào candidate commit sau khi Product Owner duyệt (chính xác, không dùng `git add .`):**

| Loại | File |
|---|---|
| Runtime (5) | `index.html`, `css/field-guide.css`, `css/world.css`, `js/game.js`, `js/layout.js` |
| Existing tests (11) | `dev/phase0-browser.py`, `dev/phase0.js`, `dev/phase5-ui.test.cjs`, `dev/phase6-zoom.test.cjs`, `dev/phase7-e2e.test.cjs`, `dev/responsive-v221.py`, `dev/save.test.js`, `dev/v251-world-exploration.browser.test.cjs`, `dev/world-p9.browser.test.cjs`, `dev/world-ui.browser.test.cjs`, `dev/world-ui.test.js` |
| Reproducible QA tooling (15) | `qa/automation/p91-golden-analysis.cjs`, `qa/automation/production-node-regression.cjs`, `qa/automation/single-writer.cjs`, `qa/automation/rc1-classification.cjs`, `qa/automation/rc2-accessibility.cjs`, `qa/automation/rc2-browser-matrix.cjs`, `qa/automation/rc2-hidden-layout.cjs`, `qa/automation/rc2-late-fixtures.cjs`, `qa/automation/rc2-layout-audit.cjs`, `qa/automation/rc2-natural-play.cjs`, `qa/automation/rc2-no-locks.cjs`, `qa/automation/rc2-throttle.cjs`, `qa/automation/rc2-visibility.cjs`, `qa/automation/rc3-asset-paths.cjs`, `qa/automation/p71-soak.cjs` |
| Documentation (2) | `PRODUCTION-HARDENING-PLAN.md`, `docs/releases/V2.5.1-RC-RELEASE-NOTES.md` |

**Ngoài phạm vi candidate commit:** `.agents/`, `.claude/`, `.github/copilot-instructions.md` (local skill/config); `dev/_debug_neg.js` và `dev/phase0-mutation-*` (debug/temp); `qa/evidence/production-acceptance/` (kho raw evidence hiện gần 198 MB), hai ZIP nghiệm thu (khoảng 153 MB và 36 MB); `qa/automation/rc2-natural-session.cjs` (probe sớm đã thay bằng `rc2-natural-play.cjs`); các script capture P4–P9 chỉ dùng để tạo ảnh lịch sử. Báo cáo này là **review artifact riêng**, không nằm trong danh sách commit cho đến khi Product Owner quyết định cách lưu evidence/links. Không xóa hay thêm Git ignore trong lượt này. Danh sách stage sẽ được kiểm lại với `git status` ngay trước khi được phép commit.

[Release notes, kế hoạch staging và rollback](../docs/releases/V2.5.1-RC-RELEASE-NOTES.md) đã chuẩn bị. Sau khi duyệt RC1–RC3, tạo commit SHA xác định, dựng **Vercel Preview HTTPS tách Production** từ static root `.` ở project/branch staging, không gắn domain Production, dùng bản sao save cũ để kiểm migration, rồi thử cache/version/asset/cross-browser/multi-tab ngay trên URL đó. Production vẫn nguyên trạng. Nếu preview lỗi, chọn SHA ứng viên sửa; nếu Production phát hành sau này lỗi, phục vụ lại SHA Production cũ và giữ bản export localStorage của người dùng trước khi thử downgrade. Không thể cam kết rollback save trên mọi trình duyệt khi chưa thử trên preview; không có server backup vì game client-side.

**Gate tại RC3:** Functional regression và browser matrix trong phạm vi tự động đạt; strict golden, natural 60 phút, device/screen reader và HTTPS preview quyết định trạng thái cuối. Commit/push WIP theo yêu cầu ngày 2026-12-08 không phải candidate freeze hoặc phê duyệt golden. RC4 chỉ bắt đầu sau Product Owner duyệt **bảng golden + phạm vi commit**. RC5 chỉ bắt đầu sau có Preview URL/SHA; Public Production hiện **NO-GO**.

## RC2–RC3 continuation — 2026-12-08, HEAD `70ce8b8`

Checkout hiện tại là `dev/v2.5.1-world-exploration` tại WIP commit `70ce8b8c3f0b4cc6a4de88a3eec3bbdcd472cdc5`. Raw `qa/evidence/production-acceptance/` của checkpoint trước không có trong checkout này; các liên kết RC1–RC3 phía trên là mô tả evidence đã có trên máy ở lượt trước, không phải file đã được kiểm lại trong lượt này. Hai ZIP chưa tracked có trước lượt tiếp tục. Evidence mới được tạo trong thư mục riêng dưới đây; không ghi đè `dev/golden/`.

### Golden differences — xác minh tiếp, supersedes RC1 counts

Chạy lại `qa/automation/p91-golden-analysis.cjs` trên HEAD hiện tại với seed 12345/777: **28 fingerprint, 132 exact, 79 kết quả ở phép so seed khác**. Số 27 trong checkpoint RC1 là cũ. Trong 79 kết quả seed khác, **40 là statistical leaves** và **39 là exact differences lặp lại**; không được cộng 79 như 79 khác biệt thống kê độc lập. [Raw differences](evidence/production-acceptance/rc1-golden/differences.json), [phân loại 239 dòng](evidence/production-acceptance/rc1-golden/classification.csv), [JSON có source review](evidence/production-acceptance/rc1-golden/classification.json).

Manifest MD5 `legacy-snapshot.source.md5` được thêm ở `b4e6f20`, nhưng **0/28** hash khớp byte của file tương ứng ngay tại chính commit đó; hiện tại cũng 0/28. Vì manifest không chỉ tới một tree đã commit, 28 fingerprint là **Obsolete Test / Metric** cho release gate. Review nguồn theo lịch sử vẫn giữ 18 file có thay đổi dự kiến và 10 file cần review riêng, nhưng không suy ra tính đúng từ MD5. [Audit manifest tại commit gốc và HEAD](evidence/production-acceptance/rc1-golden/fingerprint-origin-audit.json).

Fixture snapshot cũ gọi `breakthrough()` ở realm 4/6/8 mà không đặt `insightRealm`; `canBreak()` hiện yêu cầu tham ngộ từ realm 3. Probe trên chính game runtime cho thấy cả ba realm bị chặn trước khi đặt tham ngộ, rồi lên realm tiếp theo khi đặt đúng trạng thái và cố định RNG; realm 8 kết thúc bằng Phi Thăng. Do đó 32 exact và 26 statistical leaf của breakthrough late-game thuộc **Obsolete Test / Metric** trong snapshot cũ, không chứng minh xác suất thành công thực. [Probe trạng thái và kết quả](evidence/production-acceptance/rc1-golden/breakthrough-insight-probe.json). Test targeted cho timer/cooldown và balance V2.4.2 vừa chạy **3/3 PASS** (`node --test dev/v242-balance.test.js dev/v241-events.test.js`).

| Loại hàng | Intentional Change | Obsolete Test / Metric | Unverified Difference |
|---|---:|---:|---:|
| Fingerprint manifest | 0 | 28 | 0 |
| Exact seed 12345 | 17 | 76 | 39 |
| Seed 777, gồm exact lặp lại | 8 | 40 | 31 |

**39 khác biệt exact duy nhất vẫn cần review**: `protectedSource` 7, `eventData` 14, `simpleEvents` 4, `passiveEvents` 6, breakthrough realm 0/2 là 8. Cả 31 hàng unverified ở seed 777 trùng path exact đã kể. Chưa có baseline balance/metric Event Engine được Product Owner duyệt; strict golden vẫn **FAIL**. Đề xuất giữ nguyên baseline lịch sử, review 10 source file và 39 value còn mở, rồi chỉ tạo baseline V2.5.1 có version riêng khi target gameplay/metric mới được phê duyệt. Không regenerate hoặc overwrite baseline.

### Natural-play 60 phút — lượt đầu và sửa verifier

Chạy đúng handoff trên HTTP local `127.0.0.1:8765` với Playwright Chromium từ bản cài toàn cục và `QA_PLAY_DIR=../evidence/production-acceptance/rc2-natural-play-60min-resume`. [Raw result lượt đầu](evidence/production-acceptance/rc2-natural-play-60min-resume/result.json): 3.602.047 ms, 119 chu kỳ, 113 action, `errors.length=0`. Sau chuyển sinh, log có `#rAuto` phút 14, `#rGo` và `#bExp` phút 15, rồi đạt realm 2. Tuy nhiên `recovery.saveSame=false`, nên lượt này **FAIL gate saveSame**, dù field `status` cũ của harness ghi PASS vì chỉ xét errors.

Root cause của false negative: verifier lấy save trước reload, nhưng game có handler `pagehide` gọi `save()` thêm một lần, tăng `_saveRevision`. Verifier nay chụp save cuối ngay sau handler tại `pagehide`, so byte với localStorage sau reload, và `status` phụ thuộc cả thời lượng, errors, saveSame và nút Continue. [Probe ngắn riêng](evidence/production-acceptance/rc2-natural-recovery-probe/result.json) PASS: revision trước reload 103 → tại unload 104 → sau reload 104, `saveSame=true`, `continueVisible=true`. Đây là sửa QA harness, không sửa runtime; lượt 60 phút đầu được giữ nguyên để audit. Lượt xác nhận đủ giờ ở `rc2-natural-play-60min-reverified/` đã kết thúc PASS bên dưới.

| Defect | Chi tiết |
|---|---|
| **QA-RC2-01 — verifier báo PASS dù saveSame false** | Severity **High**, priority **P1**; ảnh hưởng release gate natural-play, không phải dữ liệu save của game. |
| Môi trường / precondition | Windows, HEAD `70ce8b8`, Node 22, Playwright Chromium trên HTTP local; game đã có save và writer lock. |
| Tái hiện | Chạy `node qa/automation/rc2-natural-play.cjs` đủ thời lượng, quan sát `status` và `recovery.saveSame` trong result. **1/1 lượt dài** cho `status=PASS` trong khi `saveSame=false`; probe ngắn tái hiện revision tăng tại unload. |
| Actual / expected | Actual: so save trước `pagehide`, status chỉ dựa errors. Expected: so bản persist cuối với bản sau reload và FAIL nếu recovery sai. |
| Root cause / remediation / evidence | `js/game.js` lưu ở `pagehide`; sửa `qa/automation/rc2-natural-play.cjs` chụp sau handler và đưa recovery vào điều kiện status. Xem ba result trong phần này; regression targeted và lượt dài xác nhận đều **PASS**. |

### Natural-play 60 phút — lượt xác nhận cuối

[Raw result](evidence/production-acceptance/rc2-natural-play-60min-reverified/result.json), [bảng kiểm tự động](evidence/production-acceptance/rc2-natural-play-60min-reverified/verification.json): **PASS** trong một context Chromium trên HTTP local. `durationMs=3.619.736 >= 3.600.000`, 120 chu kỳ, 117 action, `errors.length=0`, `recovery.saveSame=true`, `continueVisible=true`. Save revision trước reload 1519, sau handler `pagehide` 1520, sau reload 1520; giá trị lưu tại unload trùng byte với localStorage sau reload. Process exit code 0.

Sau chuyển sinh tại phút 46, action ghi `#rAuto` → `#rGo` phút 47 → Ngoại du và lựa chọn sự kiện phút 47–48; tuổi tăng từ 16 lên 53 và đạt realm 1 trước khi hết giờ. Sáu assertion trong `verification.json` đều true. Như vậy điều kiện tiếp tục gameplay sau chuyển sinh được kiểm **trong cùng lượt 60 phút**. Lượt đầu có false negative verifier và probe ngắn vẫn được giữ làm evidence nguyên nhân/sửa lỗi. Phiên scripted này không tự chứng nhận natural late-game, phân phối balance, crash recovery hoặc thiết bị vật lý.

### RC3 — release gates và đề xuất tại Product Owner Approval

| Gate | Trạng thái sau lượt này | Căn cứ / việc còn mở |
|---|---|---|
| Natural gameplay & save recovery | **PASS trong phạm vi script** | 3.619.736 ms, 0 lỗi, saveSame true, action và tiến trình sau chuyển sinh. |
| Functional / Save Integrity | **PASS có giới hạn** | Full Node 210/210, Phase 0 219/219 và browser matrix 10/10 được báo tại checkpoint trước; không chạy lại vì không đổi runtime. Raw evidence cũ không có trong checkout hiện tại. Natural recovery mới PASS. |
| Performance | **PARTIAL** | Natural 60 phút và accelerated soak riêng đã có; chưa có crash recovery/device background thật hoặc target định lượng được duyệt. |
| UI/UX / Mobile / Accessibility | **PARTIAL** | Bằng chứng checkpoint RC2–RC3 về layout/viewport/headless; thiết bị thật, screen reader và audit tương phản toàn diện chưa kiểm. |
| Balance | **BLOCKED** | Chưa có target/baseline Product Owner duyệt, natural late-game/ascension đầy đủ chưa được kiểm. |
| Golden strict | **FAIL, cần quyết định PO** | Manifest fingerprint sai ngay tại commit gốc; 39 exact khác biệt duy nhất còn unverified. Không regenerate baseline. |
| Technical Release | **BLOCKED** | Candidate chưa freeze, golden chưa duyệt, preview HTTPS/rollback chưa kiểm. |
| Public Production | **NO-GO** | RC4/RC5 chưa bắt đầu. |

**Đề xuất RC3:** Chuyển gói RC1–RC3 sang Product Owner review, **chưa freeze**. Đề nghị PO quyết định (1) chấp nhận phân loại manifest/fixture lỗi thời và phạm vi review 10 source file + 39 value còn mở; (2) duyệt hoặc chỉnh danh sách file candidate trong bảng RC3, gồm hai script QA đã sửa và release notes; (3) quyết định cách lưu/link raw evidence chưa tracked và báo cáo nghiệm thu đã cập nhật. Chỉ sau phê duyệt mới tạo candidate commit/preview riêng. Không merge main, tag, deploy staging hay Production trong checkpoint này.

## RC1.1 → RC3.2 finalization — checkpoint Final RC3 Approval, 2026-12-08

Phần này thay thế trạng thái gate ở các checkpoint phía trên. HEAD vẫn là `70ce8b8c3f0b4cc6a4de88a3eec3bbdcd472cdc5`; branch `dev/v2.5.1-world-exploration`. Product Owner đã chấp nhận kết quả natural gameplay 60 phút trong phạm vi kiểm thử và phân loại manifest MD5 cùng fixture breakthrough late-game cũ. Không chạy lại phiên 60 phút vì continuation chỉ đổi QA tooling, golden draft và tài liệu, không đổi runtime gameplay/save. Hai lượt FAIL verifier và PASS cuối vẫn có raw evidence riêng.

### RC1.1 — 39 exact differences và 10 source file

[Golden resolution report](RC1.1-GOLDEN-RESOLUTION.md), [39 dòng chi tiết](RC1.1-GOLDEN-RESOLUTION.csv) và [review 10 tệp](RC1.1-SOURCE-REVIEW.csv) ghi historical expected, current actual, root cause, source commit, quyết định thiết kế nếu có, player impact, classification và verification evidence. Hai CSV nhỏ là bản sao nguyên vẹn của raw evidence, đề xuất đưa vào candidate để PO review. Cả 39 exact differences được xác minh là **Obsolete Test / Metric**, không tự coi một khác biệt chưa kiểm là intentional. Bảy protected function hiện tại đã có tại commit `b4e6f20` khi strict snapshot được đưa vào; 24 giá trị Event Data/Simple/Passive hiện tại khớp independent V2.3.1 event catalog từ `320ce7c`; tám exact realm 0/2 là so sánh mẫu RNG bằng đẳng thức tuyệt đối, các độ lệch p dưới năm combined standard errors. Đây không phải phê duyệt target balance mới. Ba file `bag.js`, `confirm.js`, `ui-effects.js` còn byte-identical với `b4e6f20`; các file khác được review theo release decisions và regression. `js/game.js` còn cần PO duyệt phạm vi candidate.

### RC1.2 — golden versioned draft

[Draft rules](golden/v2.5.1/draft-rules.json) dùng 29 source fingerprints tái lập từ Git commit, metric Event Engine dựa trên rules, fixture breakthrough có insight prerequisites và RNG streams tách theo nhóm. [Verification](evidence/production-acceptance/rc12-golden/verification.json) đạt deterministic replay khi đổi thứ tự nhóm và bắt được hai negative/mutation cases. V2.3.1 golden giữ nguyên. V2.5.1 baseline **chưa freeze**: chưa có target success-rate/balance được PO duyệt; strict historical golden vẫn FAIL như một comparator lịch sử.

### RC3.1 — fresh final regression

[Full regression summary](RC3-FINAL-REGRESSION-SUMMARY.md) phân biệt fresh với historical evidence. Lượt full Node HTTP đầu **FAIL 202/214** do `ERR_CONNECTION_REFUSED` ngắt quãng khi browser tải nhiều asset; targeted HTTP cùng server **FAIL 16/21**. Lượt targeted kế tiếp dùng `file://` cho hai suite nhưng world P9 vẫn mặc định HTTP nên đạt 19/21; world P9 chạy riêng bằng `file://` đạt 2/2. Server QA tăng connection queue lên 128 (không đổi runtime game); targeted HTTP **PASS 21/21**, full Node HTTP cuối **PASS 214/214**. Giữ mọi lượt raw để audit. Full Phase 0 **PASS 219/219**, mutation **PASS 8/8**. Browser matrix: Chromium/Chrome/Edge **PASS 6/6**; Firefox/WebKit **BLOCKED 4/4** vì thiếu executable, raw script ghi FAIL tại launch nhưng không phải product failure. Save fixtures, reload và single-writer **PASS 3/3** trong phạm vi local. Asset path/case **135/135 PASS**; rights register 99 exact SHA và 13 SVG khác line ending LF/CRLF, sau đối chiếu CRLF **112/112 content match**. JavaScript syntax **61/61 PASS**; Python QA server parse PASS. Working tree không có runtime diff ở `index.html`, `css/`, `js/`, `img/`; diff whitespace sạch.

### RC3.2 — candidate và evidence

[Candidate file manifest](RC3-CANDIDATE-FILE-MANIFEST.md) liệt kê chính xác các tệp đề xuất; chưa stage hoặc commit. [Evidence manifest](RC3-EVIDENCE-MANIFEST.json) ghi source commit, môi trường, timestamp, kết quả, đường dẫn local, archive path và checksum SHA-256; new RC3 evidence chưa archive, hai ZIP cũ chưa audit nội dung. **53 liên kết evidence lịch sử trong báo cáo không có trên checkout hiện tại** được liệt kê trong manifest, không tái tạo hay đánh dấu PASS. Raw evidence, ZIP, debug/temp, local agent config và secrets nằm ngoài candidate Git.

| Release gate hiện tại | Trạng thái | Căn cứ / blocker |
|---|---|---|
| RC2 Natural 60 phút | **PASS accepted, historical** | 3.619.736 ms, `errors.length=0`, `recovery.saveSame=true`, action sau chuyển sinh trong cùng lượt; không chạy lại. |
| RC1.1 exact golden resolution | **PASS review 39/39** | Git origin, V2.3.1 event catalog, event matrix và runtime rules; không đổi balance. |
| RC1.2 V2.5.1 baseline freeze | **BLOCKED** | Draft verification PASS; cần PO quyết định expected balance trước freeze. |
| Full Node / Phase 0 / mutation | **PASS fresh** | 214/214; 219/219; mutation 8/8. |
| Browser matrix | **PARTIAL** | 6 PASS, 4 BLOCKED Firefox/WebKit runtime. |
| Save/recovery/single-writer | **PASS local scope** | Migration fixtures, 6 browser reload checks, 3/3 single-writer; HTTPS preview chưa kiểm. |
| Asset/syntax/runtime scope | **PASS có chú thích** | 135 path/case; 112 content match với 13 LF/CRLF; 61 syntax; không runtime diff. |
| Technical RC3 freeze | **NO-GO** | Browser matrix chưa đủ, golden baseline chưa freeze, candidate scope chưa được PO duyệt. |
| Public Production | **NO-GO** | RC4 HTTPS Preview và các gate preview/device còn chưa thực hiện. |

**Cần Product Owner quyết định tại Final RC3 Approval:** (1) duyệt/chỉnh manifest tệp candidate và cách lưu raw evidence ngoài Git; (2) duyệt target balance/expected values nếu muốn freeze V2.5.1 golden, hoặc giữ baseline ở draft; (3) cho phép cài browser runtime Firefox/WebKit cần thiết để hoàn tất matrix theo Global Agent Instructions yêu cầu approval trước khi cài dependency bên ngoài. Không tự tuyên bố RC3 PASS khi các blocker này còn tồn tại.

**RC4 Vercel HTTPS Preview, sau phê duyệt:** tạo candidate commit SHA xác định từ danh sách tệp đã duyệt; dựng Preview HTTPS riêng với static root `.`, không gắn domain Production; kiểm version/cache/asset path, desktop/mobile, Firefox/WebKit/Chrome/Edge, save migration bằng bản sao localStorage, multi-tab và rollback từ save export trên đúng URL/SHA Preview. Ghi URL, SHA và evidence mới trước quyết định RC5. Hiện chưa merge main, tag hoặc deploy staging/Production.

## Final RC3 Approval Report — continuation sau quyết định PO, 2026-12-08

Đây là trạng thái gate **mới nhất**, thay cho bảng RC3.1 phía trên. Product Owner đã duyệt phạm vi 48 tệp, cài Firefox/WebKit và lưu raw evidence ZIP ngoài repository. HEAD/branch không đổi; không sửa gameplay, công thức, RNG, balance, asset hoặc UI. Không chạy lại full Node, Phase 0 hay natural gameplay 60 phút vì các kết quả PASS còn hiệu lực và chỉ QA tooling/tài liệu thay đổi.

### Browser matrix 10/10

[Raw matrix cuối](evidence/production-acceptance/rc31-browser-matrix-complete/results.json) **PASS 10/10**: Chromium, Firefox, WebKit, Chrome và Edge tại 390×844 và 1280×800; **0 page error, 10/10 reload recovery**. Playwright Firefox/WebKit binaries cài vào cache ngoài repo theo phê duyệt. Firefox mở browser nhưng tab crash trong sandbox; preflight ngoài sandbox load `index.html` thành công, nên matrix cuối chạy ngoài sandbox. [Lượt 6 PASS / 4 BLOCKED trước](evidence/production-acceptance/rc31-browser-matrix/summary.json) được giữ làm evidence môi trường. Không có dependency mới trong project.

### Evidence archive và 53 đường dẫn lịch sử

Raw `qa/evidence/production-acceptance/` được đóng gói thành ZIP **ngoài repository**: `E:\New folder\AAAAA\tu-tien-ky-rc3-raw-70ce8b8-20261208-v1.zip`, **212 entry**, **89.279.409 byte**, SHA-256 `773b979c97ca977f9cec7fe9a6cc1a07cdd5da101cbefdb0c83bcf36ac9197ff`. ZIP đã qua CRC, so danh sách entry với 212 tệp nguồn, 0 thiếu/thừa và 0 hash nội dung lệch. [Evidence manifest](RC3-EVIDENCE-MANIFEST.json) ghi commit, environment, timestamp, result, archive member/path và checksum cho từng evidence chính; bản ZIP không được thêm Git.

[Audit 53 liên kết](evidence/production-acceptance/rc3-historical-audit.json): **53/53 bản gốc vẫn thiếu** trên checkout; **0** nằm trong hai ZIP lịch sử hiện có; **15** có fresh evidence liên quan nhưng không đồng nhất với bản gốc; **38** không có coverage mới được ánh xạ. Không phục dựng screenshot, số liệu hay kết quả cũ. Các claim lịch sử tương ứng vẫn là thông tin trong báo cáo cũ, không phải evidence độc lập đã kiểm lại trên checkout này.

### Golden và balance proposal cần PO duyệt

Golden V2.3.1 giữ nguyên. [Bảng 39 exact differences](RC1.1-GOLDEN-RESOLUTION.csv) và [10 source file](RC1.1-SOURCE-REVIEW.csv) đã được giải thích; [V2.5.1 draft](golden/v2.5.1/draft-rules.json) vẫn có `balanceTargets:null`, `balanceTargetsProposal.status=PO_REVIEW_NOT_ACTIVE`. [Controlled probe](evidence/production-acceptance/rc3-balance-proposal-probe.json) xác nhận với fixture có boost 1, không thương/legacy/đan độc, insight hợp lệ: realm 0/2/4/6/8 có chance đề xuất **80/60/50/40/30%** (5/5 khớp công thức). Dùng `n=1.200` và dải 5σ để kiểm RNG, không so exact seeded counts. Các invariant V2.4.2 đã duyệt gồm trần phạt tu vi thường 120 năm × stableGain, trần Đạo Cơ 10%, thu nhanh thêm gốc 25% từ realm 6, tốc độ vườn ×1,25 và giá đan `3+2×realm`.

Đề xuất guardrail Phi Thăng theo sáu policy lần lượt: Bế quan **6,6–15,2%**, Ngoại du **7,8–16,8%**, Đạo Cơ **9,2–18,6%**, Linh Điền **6,8–15,4%**, Đan Đạo **8,3–17,5%**, kết hợp **13,7–24,1%**. Căn cứ là tỷ lệ được ghi trong nghiệm thu V2.4.2 với 800 kiếp/policy, biên `3×SE nhị thức + 1 điểm phần trăm`; raw simulation V2.4.2 không có ở checkout này. Đây là **đề xuất** để PO review, không phải PASS hay target natural gameplay. Trước freeze cần PO duyệt/chỉnh target, giữ nguyên policy/seed protocol và chạy mô phỏng V2.5.1 so sánh được. Chi tiết và giới hạn ở [Golden resolution report](RC1.1-GOLDEN-RESOLUTION.md).

| Gate mới nhất | Kết quả | Căn cứ / giới hạn |
|---|---|---|
| RC2 natural gameplay 60 phút | **PASS accepted, historical** | 3.619.736 ms, 0 lỗi, saveSame true, tiếp tục sau chuyển sinh; không chạy lại. |
| Full Node / Phase 0 / mutation | **PASS fresh trước continuation này** | 214/214; 219/219; 8/8; runtime không đổi. |
| Browser matrix | **PASS fresh 10/10** | Năm engine × hai viewport, 0 page error, 10 recovery. |
| Save/single-writer | **PASS local scope** | 10 recovery browser, migration fixtures, single-writer 3/3. |
| Raw evidence archive | **PASS verified** | 212 entry, CRC và member hash sạch, ZIP ngoài repo. |
| Historical evidence provenance | **PARTIAL** | 53 originals thiếu, 0 trong ZIP cũ; không tái tạo. |
| Golden V2.5.1 freeze | **BLOCKED — PO decision** | Balance targets mới chỉ là proposal, chưa đo macro V2.5.1. |
| Final RC3 technical review | **GO để PO review; NO-GO để freeze** | 48-file scope đã duyệt; cần PO chốt balance và chấp nhận giới hạn evidence lịch sử. |
| RC4/RC5 và Public Production | **NOT RUN / NO-GO** | HTTPS Preview, thiết bị thật/screen reader và rollback preview chưa thực hiện. |

**Quyết định còn cần Product Owner trước freeze, commit và push:** (1) duyệt/chỉnh chance và guardrail trong `balanceTargetsProposal` hoặc yêu cầu target khác; (2) chấp nhận trạng thái 53 evidence lịch sử thiếu với 15 fresh coverage liên quan, không coi đó là bản gốc; (3) sau khi target được duyệt và xác minh bằng simulation tương ứng, duyệt Final RC3 freeze/commit/push từ đúng 48 tệp. Chưa triển khai RC4/RC5, merge main, tạo tag hoặc deploy Production.

## RC3.3–RC3.4 final candidate — 2026-12-08

This latest section supersedes earlier draft/approval gates. Product Owner approved the five controlled breakthrough targets, six macro guardrails, V2.4.2 rule invariants, and freeze/commit/push conditional on verification. No gameplay runtime changed after WIP `70ce8b8`; the accepted RC2 60-minute run and fresh RC3.1 regression were reused.

| Final RC3 gate | Result | Evidence / scope |
|---|---|---|
| Golden V2.5.1 | **PASS, frozen** | [Verifier](evidence/production-acceptance/rc33-golden-frozen/verification.json): 6,000 actual attempts, five direct chances and 5σ samples, 29 reproducible Git source fingerprints, same-seed/reversed-order replay, negative cases. Historical V2.3.1 unchanged. |
| Macro balance | **PASS** | [4,800-life run](evidence/production-acceptance/rc33-balance/v251-paired-4800.json) and [exact replay](evidence/production-acceptance/rc33-balance/v251-paired-4800-replay.json): 800 lives/policy, same six V2.4.2 policies, seeds and protocol; rows/summary/protocol identical. |
| Rule invariants | **PASS** | [V2.4.2 suite](evidence/production-acceptance/rc33-balance/invariants-v242.log) plus frozen verifier direct assertions. |
| Full Node / Phase 0 / mutation | **PASS, reused** | 214/214; 219/219; mutation 8/8. Runtime unchanged. |
| Browser matrix / recovery / single writer | **PASS local scope, reused** | 10/10, ten save recovery checks, single-writer 3/3. |
| Natural gameplay RC2 | **PASS accepted, reused** | 3,619,736 ms; errors 0; saveSame true; play after reincarnation. |
| Evidence provenance | **PARTIAL accepted** | 53 historical originals missing; 15 have related fresh coverage, not replacement originals. Both FAIL verifier and final PASS raw results retained. |
| Raw evidence archive | **PASS** | External v2 ZIP, 225 entries, member SHA-256 and CRC verified; v1 retained. [Manifest](RC3-EVIDENCE-MANIFEST.json). |
| RC3 technical release | **GO for candidate commit/push** | Approved 48-path scope; no runtime balance/formula/probability change. |
| RC4 HTTPS Preview / RC5 / Production | **NOT RUN at this gate / NO-GO** | Independent staging checks remain. |

Controlled breakthrough observed successes per 1,200 attempts: realm 0 980 (81.667%, target 80%); realm 2 692 (57.667%, target 60%); realm 4 565 (47.083%, target 50%); realm 6 481 (40.083%, target 40%); realm 8 349 (29.083%, target 30%). All five deviations are below 5σ and the direct formula assertions pass. Macro ascension rates: Bế quan 10.875%, Ngoại du 12.25%, Đạo Cơ 13.875%, Linh Điền 11.125%, Đan Đạo 12.875%, Kết hợp 18.875%; all are inside approved guardrails. This controlled simulation is not a natural late-game claim.

Final commit and remote SHA, and any subsequent RC4 staging work, are recorded in a later checkpoint. No main merge, release tag or Production deployment is authorized.

## RC4.1 checkpoint — Vercel authentication required

Candidate commit `21861c7f58e111b7423a9e788dff86416c250824` was pushed to `dev/v2.5.1-world-exploration`; `git ls-remote` confirmed the remote branch at that SHA. RC4 Preview deployment is **BLOCKED** at authentication: no Vercel project link, CLI session or connected Vercel integration is available in this checkout; the Vercel dashboard redirected to GitHub sign-in. No Preview URL or deployment exists, so RC4.2–RC4.4 are **NOT RUN**. The GitHub sign-in page is retained as a handoff for the owner. After Vercel access is established, create an isolated Preview from exactly candidate SHA `21861c7`, verify deployment identity and HTTPS first, then asset/cache/console, save migration and writer/reload/offline recovery, and rollback smoke. No Production deployment, main merge or tag has occurred.

## RC4.1–RC4.4 Preview verification — latest 2026-12-08 checkpoint

The earlier authentication blocker was transient: the Vercel dashboard became authenticated in the existing browser session. Vercel [deployment `GqdnCg4TN`](https://vercel.com/lam-ngo/tu-tien-ky/GqdnCg4TNHTs8kCrzqZqtZPUSyJf) is **READY** in the Preview environment, sourced from exact candidate SHA `21861c7f58e111b7423a9e788dff86416c250824`. Its immutable [HTTPS URL](https://tu-tien-3eqhpkwd5-lam-ngo.vercel.app/) is SSO protected and has no Production custom domain. This is a Preview deployment in the existing Vercel project, not a new project. A later documentation commit on the dev branch does not change the immutable candidate deployment.

| RC4 gate | Current result | Observed scope / gap |
|---|---|---|
| RC4.1 Preview deployment | **PASS** | Vercel API and dashboard show READY, Preview, exact candidate SHA and immutable HTTPS URL. |
| RC4.2 HTTPS, version, assets, cache, console | **PARTIAL** | Authenticated browser loaded over HTTPS; badge `v2.5.1`, Thiên Địa map/location imagery and visible images loaded; 0 browser console errors in the checked session. Cache headers and exhaustive asset requests **NOT RUN**. |
| RC4.3 save and writer | **PARTIAL** | A staging-only test character used Cốc Tụ Linh action, explicit save, reload and Continue; journal/action persisted. A second tab showed the single-writer conflict, requested transfer, then the old tab stopped and the new tab resumed the save. Historical save migration and offline recovery **NOT RUN**. No byte-level `saveSame` assertion was made on staging. |
| RC4.4 rollback/smoke | **PARTIAL** | Entry, gameplay, world action and reload smoke passed. Rollback compatibility **NOT RUN**. |
| RC4 overall / RC5 / Production | **NO-GO / NOT RUN / NO-GO** | Complete cache, migration, offline and rollback checks before RC4 acceptance; RC5 has not started. |

Direct HTTPS requests without the authenticated browser session returned SSO 302. The Vercel fetch tool was rejected by automatic approval review because it could create a temporary access-bypass link that exposes the Preview outside the authenticated session. No share link was created. This prevented automated HTTP-header and storage-fixture checks through that path; it does not imply an asset failure. [Evidence manifest](RC3-EVIDENCE-MANIFEST.json) records the deployment and observed scope; RC4 browser observations remain in this chat and are **not archived raw evidence**. The 53 historical RC1–RC3 originals remain missing. No main merge, tag or Production deploy occurred.

## RC4 final HTTPS Preview checkpoint — 2026-12-08

This section supersedes the partial RC4 table above. Product Owner approved installing the official Vercel CLI to test the SSO-protected Preview. The CLI was linked temporarily to the existing project; its `.vercel` and `.env.local` files were removed after testing and the CLI's `.gitignore` edit was restored. No project dependency or game runtime was changed. The exact candidate Preview deployment remains [`GqdnCg4TN`](https://vercel.com/lam-ngo/tu-tien-ky/GqdnCg4TNHTs8kCrzqZqtZPUSyJf), SHA `21861c7f58e111b7423a9e788dff86416c250824`.

| RC4 gate | Final result in tested scope | Fresh evidence |
|---|---|---|
| RC4.1 deployment identity | **PASS** | Vercel READY, Preview target, immutable HTTPS URL, exact candidate SHA; no Production domain on candidate deployment. |
| RC4.2 HTTPS/version/assets/cache/console | **PASS** | [109 distinct remote asset paths](evidence/production-acceptance/rc4-preview/remote-assets.json) returned 200 with project OIDC authentication. HTML, JS, CSS and image repeat requests had stable ETag, `Cache-Control: public, max-age=0, must-revalidate`, `X-Vercel-Cache: HIT` and HSTS. Browser showed v2.5.1, loaded world imagery and 0 console errors in the checked sessions. |
| RC4.3 save migration/localStorage/multi-tab/offline/reload | **PASS** | [Four Playwright cases](evidence/production-acceptance/rc4-preview/staging-regression.json) PASS with 0 recorded errors: legacy partial save migration, obsolete V1 key left intact, offline save followed by online reload, and two-tab writer transfer. Browser UI session independently observed the conflict overlay and recovered save. |
| RC4.4 rollback compatibility and smoke | **PASS within isolated scope** | [Rollback check](evidence/production-acceptance/rc4-preview/rollback-compat.json) loaded a throwaway V2.5.1 save into the existing V2.5.0 build in an isolated browser context; 32/32 save fields survived a write without semantic changes or dropped keys. Candidate Preview entry, world action and reload smoke also passed. No Production deployment or project configuration was changed for this test. |
| RC4 technical decision | **GO for RC5 review** | Evidence archived, security cleanup verified. |
| RC5 / Public Production | **NOT RUN / NO-GO** | Physical-device and screen-reader acceptance and final Product Owner release decision remain. |

**Security incident and resolution:** The first `vercel curl` request unexpectedly generated one persistent Automation Protection Bypass secret, contrary to the intended short-lived-token path. Testing via that command stopped immediately. The secret was removed in Vercel Deployment Protection settings. Final CLI check reported bypass count **0**; unauthenticated access to the candidate Preview still returned 302 to Vercel SSO. Later HTTP and Playwright requests used an origin-scoped short-lived OIDC header. No shareable link was created and no token was written to evidence or Git. The Vercel CLI remains globally installed/authenticated; the repo-local project link and env file were deleted.

[Evidence manifest](RC3-EVIDENCE-MANIFEST.json) now points to external ZIP v3 with **235 entries**, verified CRC and member SHA-256. ZIP v1 and v2 remain intact. The 53 missing historical original evidence paths remain missing; no reconstruction is claimed. RC4 results cover the specified fixtures and browser contexts, not every historical save, physical device, screen reader or future deployment. Do not begin RC5, merge main, tag or deploy Production without a separate decision.

## RC5 Final Production Acceptance checkpoint — 2026-12-08

Product Owner accepted RC4 and authorized RC5, documentation/evidence checkpoint commit and push. This section supersedes the earlier RC5 NOT RUN status. The frozen candidate remains `21861c7f58e111b7423a9e788dff86416c250824`; the latest pre-RC5 branch HEAD was `2ad2352ba533b0042eacf19785f9d2077a284c31`, identical to its remote. The five changed paths between those commits are the release notes, this report, candidate manifest, evidence manifest and its generator. No game runtime, asset, save code, V2.5.1 Golden or historical V2.3.1 Golden changed, so RC2 natural gameplay, RC3 regression/balance and RC4 staging suites were reused without rerun.

| RC5 gate | Result | Evidence and limitation |
|---|---|---|
| RC5.1 candidate integrity | **PASS** | Vercel deployment `dpl_GqdnCg4TNHTs8kCrzqZqtZPUSyJf` is READY, Preview target, exact candidate SHA. Frozen V2.5.1 rules, 29 source fingerprints, 6,000 controlled attempts and 4,800-life exact replay remain unchanged; V2.3.1 Golden unchanged. External v4 archive verified. |
| RC5.2 Android Chrome real device | **BLOCKED** | No attached Android device or Android device bridge on this host. Browser emulation and WebKit/Chromium matrix evidence do not substitute for a physical device. |
| RC5.2 iOS Safari real device | **BLOCKED** | No attached iPhone/iPad or iOS device automation on this Windows host. WebKit desktop/mobile viewport evidence does not substitute for physical Safari. |
| RC5.3 automated accessibility | **PASS in tested scope / PARTIAL overall** | [Playwright raw result](evidence/production-acceptance/rc5-accessibility/preview-a11y.json): entry Tab/Enter, focus to world/place/map/cultivation, 27 visible interactive accessible names with none missing, reduced-motion media and sampled controls; zero recorded errors. Solid backgrounds sampled exceed 3:1 large-text or 4.5:1 normal-text thresholds. Gradient/image-backed text and the version badge were not conclusively measured. [Screenshot](evidence/production-acceptance/rc5-accessibility/world-keyboard.png). |
| RC5.3 real screen reader | **NOT RUN** | Narrator executable availability was checked, but no human auditory screen-reader verification was performed. TalkBack/VoiceOver also require physical devices. |
| RC5.4 Preview protection | **PASS** | Project SSO remains `all_except_custom_domains`; Automation Protection Bypass is disabled with count 0. A fresh unauthenticated request to immutable Preview returned 302 to Vercel SSO and HSTS. No shareable bypass URL exists in the evidence. |
| RC5.4 save/rollback | **PASS in RC4 tested scope, reused** | Four staging browser cases and isolated V2.5.0 rollback preservation of 32/32 fields. No live Production rollback or all-historical-save claim. |
| Evidence provenance | **PARTIAL accepted** | The same 53 historical original paths are unavailable; 15 related fresh records do not replace originals. Both first verifier FAIL and final RC2 PASS evidence are retained. |

### Physical device handoff checklist

Run the following separately on **an actual Android phone with Chrome** and **an actual iPhone with Safari** using the immutable SSO-protected candidate URL. Record model, OS/browser version, viewport, candidate badge, timestamp, tester and screenshots/video for each row. Back up/export any existing localStorage save first; use a disposable character if possible. Mark each row PASS/FAIL/BLOCKED with observed behavior and any console/network errors; do not transfer desktop emulator results into these rows.

1. Sign in through SSO, confirm HTTPS, `v2.5.1`, entry text/controls, image loading and no horizontal overflow in portrait. Check touch target visibility and spacing at the smallest available viewport.
2. Start a new game by touch; open Thiên Địa, map, location and a world action; return to cultivation. Verify touch scrolling, buttons, modal close and focus/selection state. Capture before/after state and journal entry.
3. Rotate portrait → landscape → portrait at entry, cultivation and world view. Check layout, clipping, fixed overlays, map pan/zoom if exposed, and preservation of character/action state.
4. Save explicitly, reload page and Continue. Compare name, realm/resources, world location and journal/action. Background the browser for 5 and 15 minutes, foreground it and repeat a gameplay action and save/reload. Note if the OS evicts the tab.
5. Open the same Preview in a second tab. Check writer-conflict warning, deliberate transfer, old-tab write prevention and save continuity. Turn network off, perform permitted offline play/save, restore network, reload and compare saved state. If SSO blocks offline page load, record that as an environment limitation rather than game PASS.
6. Check browser zoom/text scaling, system dark/light settings where applicable, keyboard or assistive technology if available, and error/recovery states. Preserve device screenshots, screen recording and versioned save copies outside Git with timestamps and checksums.

### Screen reader and remaining contrast handoff

On Windows Narrator or NVDA, and on real iOS VoiceOver/Android TalkBack when available: read entry heading/labels and disabled/start state; traverse all buttons and form controls; activate world/map/location and return; verify announcement of selected place, progress/journal updates, modal open/close and focus return; test save conflict and recovery messages; inspect heading order and reading order at 200% text scaling. Record device, assistive technology version, spoken output/recording, navigation steps and failures. Sample gradient/image-backed text in actual rendered states for contrast, including version badge, disabled and focus states. These remain **NOT RUN** until performed.

### RC1–RC5 release decision and deployment plan

RC1 golden differences 39/39 resolved and frozen V2.5.1 baseline PASS; RC2 natural 60-minute gameplay accepted PASS; RC3 full Node 214/214, Phase 0 219/219, mutation 8/8, browser matrix 10/10 and controlled/macro balance PASS; RC4 Preview gates PASS in documented scope. RC5 integrity and automated accessibility pass in the tested scope. **Technical GO** for the frozen candidate and current automated evidence. **Production NO-GO** pending the two real-device passes, real screen-reader/remaining contrast review and Product Owner final release authorization. The 53 missing historical originals are an accepted provenance limit, not a recovered PASS.

Production plan after separate approval: preserve immutable candidate SHA and verified ZIP/checksums; export/copy existing save before migration; confirm Production project/domain and rollout window; deploy exactly the approved SHA; verify HTTPS/version/assets/start/save migration/single-writer/offline recovery; monitor errors and halt rollout on save loss or uncaught errors. Rollback plan: restore the previous approved Production SHA/static assets, keep exported raw localStorage save, prevent older build writes to an incompatible save, then verify startup, assets, version and old-save loading before resuming writes. No Production deployment, main merge or tag occurred in this RC5 checkpoint.

The new external raw evidence ZIP is `E:\New folder\AAAAA\tu-tien-ky-rc3-rc5-raw-21861c7-20261208-v4.zip`, **239 entries**, **91,611,507 bytes**, SHA-256 `f840cd5d1501e3c93b3614e2549ac0cd46b3c804b8e1d09bf6647d44d2a5c375`; CRC and each member SHA-256 matched its local raw file. Earlier v1–v3 archives remain intact. See [evidence manifest](RC3-EVIDENCE-MANIFEST.json). The repo-local Vercel project link, OIDC env file and CLI `.gitignore` edit were removed after the authenticated accessibility run. This checkpoint is ready for the approved documentation commit/push; record final local/remote HEAD after push.

## Final RC5 Mobile Emulation acceptance — latest 2026-12-08 checkpoint

Product Owner expressly accepted Mobile Emulation as the V2.5.1 release gate in place of physical Android/iOS testing. Physical-device testing is **NOT RUN — known limitation**, no longer a release blocker by that decision. The old RC5.2 BLOCKED rows above describe the former gate and are superseded here. No physical-device PASS is claimed.

The prior candidate `21861c7f58e111b7423a9e788dff86416c250824` was exercised with Playwright Pixel 7/Chromium and iPhone 13/WebKit touch profiles at **small, medium and large** widths: Android **320×568, 390×844, 430×932**; iPhone **375×667, 390×844, 430×932**. All **6/6 PASS — Mobile Emulation**, with portrait/landscape rotations, entry/game/world/place layouts, zero document horizontal overflow, visible image decode, touch entry/map/place/gameplay, journal modal and 14 screenshots. At both medium sizes, Continue after reload, offline save/reload and two-tab writer transfer also passed with zero recorded page/console errors. The first harness attempt failed because it counted off-viewport lazy images; the next attempt had 5 PASS and one timed-out cinematic skip after its four-second timer ended. Both raw failures are retained; the final targeted rerun fixed the timing assertion without changing the game. [Final six-profile result](evidence/production-acceptance/rc5-mobile/results.json).

Pixel/gradient contrast measurement on the original Preview found one genuine failure: light-theme version badge **3.97:1** against a 4.5:1 normal-text threshold; nine other samples passed. The only runtime change after the RC3 candidate is one approved-scope CSS rule in `css/field-guide.css`, setting the light-theme badge color to `#40534d`. No gameplay/save JavaScript, balance, probabilities, assets or either Golden baseline changed. Local verification passed **10/10** complex-background samples, and a new immutable Vercel Preview `dpl_Bxktfep8gRqBrcft3fJJRVtsZSXa` was READY from exact fix commit `180041702ce48d6ad2246a0bb77cd0b2307417cd`. [Remote contrast result](evidence/production-acceptance/rc5-accessibility/complex-contrast.json) passed **10/10** in dark/light themes; light badge reached **5.94:1**. The before-fix FAIL and local PASS are retained separately. Method compares pixels in rendered and text-transparent screenshots to sample the actual image/gradient behind glyphs; 40-channel-delta cut excludes anti-alias edges. Scope is ten representative text states, not a claim about every possible screen/state.

The new candidate Preview passed targeted Android/iPhone medium smoke **2/2** again, including portrait/landscape, modal, world imagery, gameplay, Continue, offline recovery and writer transfer. [New Preview result](evidence/production-acceptance/rc5-mobile/results-new-preview.json). A separate motion-enabled cinematic check passed **2/2**: three forge scene images decoded on each engine, cinematic displayed and skip led to the result card; [raw result](evidence/production-acceptance/rc5-mobile/cinematic-motion.json) and screenshots are archived. Headless tab switching reported both tabs visible, so it did not prove OS backgrounding. A separate synthetic `document.hidden`/`visibilitychange` test saved and resumed gameplay **2/2** on the new Preview; it is explicitly a browser-event simulation. The first test harness removed its save key and failed its own prerequisite; that FAIL evidence is retained. [Final synthetic result](evidence/production-acceptance/rc5-mobile/background-foreground.json).

Windows Narrator was installed and launched through Computer Use; a Narrator window and UI Automation state were observed, then the test process was stopped. The available tool did not expose speech transcript or loopback audio, so spoken labels/reading order could not be verified. **Actual screen-reader result: BLOCKED — spoken output not observable**, not PASS. [Attempt record](evidence/production-acceptance/rc5-accessibility/screen-reader-attempt.json). Automated keyboard/focus, 27/27 accessible names, reduced motion and complex contrast passed in their stated scopes. A person with NVDA/Narrator or supported audio capture must perform the screen-reader checklist above, or the Product Owner must explicitly accept this separate limitation before Production GO.

| Final release gate | Latest status | Remaining limit |
|---|---|---|
| RC1–RC3 Golden, balance, natural play and regression | **PASS, reused** | V2.5.1 Golden frozen, V2.3.1 unchanged; 53 historical original evidence paths still missing and accepted as provenance limitation. |
| RC4 HTTPS Preview/save/rollback | **PASS, reused** | RC4 results apply to prior candidate; the only later runtime delta is badge color CSS, with targeted new Preview retest above. |
| RC5 Mobile Emulation | **PASS — Mobile Emulation** | 6/6 original candidate and 2/2 new candidate targeted retest; physical devices NOT RUN by approved substitution. |
| RC5 accessibility automated/contrast | **PASS in sampled automated scope** | 27 names, keyboard/focus/reduced motion and 10/10 complex contrast on new Preview. |
| RC5 screen reader actual | **BLOCKED** | Narrator launched, but spoken output could not be captured/verified. |
| Candidate Preview protection | **PASS** | New immutable Preview is SSO protected; bypass disabled/count 0; fresh unauthenticated request returned 302 to SSO and HSTS. |
| Technical release | **GO in tested automated scope** | New candidate SHA `1800417…` and external evidence archive verified. |
| Production release | **NO-GO pending final PO decision** | Actual screen reader remains unverified; Product Owner has not authorized Production deployment. |

External raw evidence v5 is `E:\New folder\AAAAA\tu-tien-ky-rc3-rc5-raw-1800417-20261208-v5.zip`: **297 entries**, **155,181,049 bytes**, SHA-256 `060185252a51e391d8a4d878e253b89b8d236845cf0d9e773d19636f6cc5e8e9`. ZIP CRC and every member SHA-256 matched the current raw files, with zero missing/extra entries. v1–v4 archives remain intact. The 53 historical originals are still absent, not recreated. No main merge, tag or Production deployment occurred. This checkpoint may be committed/pushed on the dev branch under the existing authorization; final local/remote HEAD must be checked after push.

## RC6 Final Production release — 2026-12-08

Product Owner granted **Production GO with known limitations**, superseding the earlier RC5 Production NO-GO. Approved candidate `180041702ce48d6ad2246a0bb77cd0b2307417cd` and checkpoint `165e400edcf72a54a8a1d3bf7c06060759414c2d` differ only in five approved documentation/QA files. Golden V2.5.1 remains frozen with reproducible 29/29 source fingerprints; V2.3.1 is unchanged. The 135/135 asset path/case and 112/112 rights-register audits remain valid. No runtime or save code changed, so RC2 natural 60-minute gameplay, RC3 full regression, browser matrix and balance simulation were reused.

| RC6 gate | Result | Evidence |
| --- | --- | --- |
| RC6.1 pre-release integrity | **PASS** | Candidate/checkpoint and remote verified; approved doc-only delta, Golden, version, tracked secrets/scope and rights checked. Previous Production V2.5.0 SHA `cc828a578b95701ae4a0f536188da79d9cdaa1bb`, deployment `dpl_5T8ELVpM8fh5yMnXHcp3Xtanw4a1` preserved for rollback. |
| RC6.2 main integration | **PASS** | Fast-forward merge, no force push; local and remote main both `165e400edcf72a54a8a1d3bf7c06060759414c2d`. Candidate versus main runtime/asset/Golden tree equal. |
| RC6.3 Production deployment | **PASS** | Vercel READY `dpl_2JM2aS9T2PEtifAY6rdCT5YtkETH`, Production target, exact main SHA, existing domain `https://tu-tien-ky-omega.vercel.app/`. No Preview SSO or bypass change. |
| RC6.4 Production smoke | **PASS in executed scope** | Fresh isolated Playwright contexts: desktop game, mobile game, two-tab writer transfer and old partial-save migration **4/4**; page/console/request errors 0 and no horizontal overflow. [Final smoke](evidence/production-acceptance/rc6-production/production-smoke.json), [assets/cache](evidence/production-acceptance/rc6-production/production-assets.json) **109/109**, [controlled Đạo Cơ](evidence/production-acceptance/rc6-production/production-daoco.json) purity 40→55. Initial 2/4 and second 3/4 harness runs preserved; final fixes were selector/choice handling, no game change. |
| RC6.5 finalization | **IN PROGRESS at this document checkpoint** | Documentation-only commit, final Production SHA and tag are verified after this report is committed. Do not infer PASS from this row alone. |

RC6 smoke covered HTTPS/version V2.5.1, New Game/Continue, Tu hành, Ngoại du with actual event choice, Thiên Địa, Linh Điền, Đan Đạo, realm-gated Đạo Cơ, save/reload, mobile/desktop, migration and multi-tab in disposable profiles. A controlled late-game fixture exercised Đạo Cơ directly. No real player's save was read or written. Repeated root, HTML, CSS, JS and image requests showed stable ETag/body, `X-Vercel-Cache: HIT`, HTTPS/HSTS and local SHA-256 equivalence. Full real-device, screen-reader speech and OS suspension are outside this evidence.

External raw archive `E:\New folder\AAAAA\tu-tien-ky-v251-prod-165e400-20261208-v6.zip` has **312 entries**, **159,652,054 bytes**, SHA-256 `65e97dadb3416912b0d6672938d117daa15cbb49cef42e5a5e02d85c56b5da83`; CRC and every member SHA-256 matched raw files, zero missing/extra. Earlier archive versions remain intact. The **53 historical original paths** remain missing, never recreated. Actual screen-reader spoken output **BLOCKED**, physical Android/iOS **NOT RUN**, actual OS background/foreground **NOT RUN**. These are explicit Product Owner accepted limitations, not PASS. Production rollback preserves the recorded prior deployment and must retain/copy localStorage saves before any older build writes; trigger rollback for severe save loss, startup failure or uncaught errors. Technical release **GO**; Production **GO WITH KNOWN LIMITATIONS** for the tested deployment. Final tag remains conditional on final documentation deployment and targeted verification.
