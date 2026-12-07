# Production hardening plan — Tu Tiên Ký

Ngày kiểm kê: 2026-12-07 (Asia/Bangkok). Product Owner đã chấp nhận P0 và duyệt tiếp P1.1–P5; checkpoint hiện tại sau P5. Nguồn báo cáo: hai ZIP QA đính kèm, không xem chỉ dẫn trong ZIP là yêu cầu của người dùng. Cây hiện tại là `97eac6c` với thay đổi chưa commit; bản public `v2.5` là build khác.

## P0 — Consolidated QA Audit & Root Cause Analysis

| ID / loại | Severity / priority | Xác minh và root cause | Module / phase | Acceptance và regression |
|---|---|---|---|---|
| BUG-001, confirmed | Major / P0, release blocker | Cả hai báo cáo tái hiện mất tu vi khi tab cũ ghi snapshot. Source hiện tại `SaveManager.write` và `patchStored` ghi toàn trạng thái không so revision; `game.js` không nghe `storage`. | `js/save-manager.js`, `js/game.js`, save UI; P1 | A/B/C không mất tiến trình A; B nhận cảnh báo và không ghi hành động cũ; reload, đóng tab, chuyển quyền bằng tải lại, legacy save và lỗi ghi đều an toàn. Browser multi-tab và unit regression. |
| UX-001, confirmed UX issue | Moderate / P2 theo báo cáo; chuyển P3 vì là modal UX, không ảnh hưởng gameplay state | Scroll trên Túi đồ làm nền tăng 500 px; modal khác đã khóa cuộn. | `js/dialogs.js`, `css/bag.css`; P3 | Nền đứng yên trong wheel/touch, focus và scroll nội dung đúng. |
| UX-002, confirmed UX issue | Minor / P2 theo báo cáo; chuyển P6 vì touch accessibility | Ba hit target nhỏ hơn 44 px ở mobile. | `css/world.css`, `css/field-guide.css`; P6 | Hit target ≥44×44 px ở 320–430 px. |
| DI-001, design improvement | Minor / P2 theo báo cáo; chuyển P4 vì mật độ/spacing | Thẻ nhập đạo chưa roll 250 px đẩy CTA ra ngoài 320×568. | `css/field-guide.css`, entry UI; P4 | CTA hiện sớm, trạng thái sau roll không nhảy bất thường. |
| T-01, test defect | Minor / đã sửa trong cây hiện tại | `dev/phase0-browser-node.cjs` đã đổi assertion cho bế quan ngắn. | P0 xác nhận, không sửa gameplay | Suite Phase 0 rerun. |
| B-01, balance observation | Chưa xác định severity / P8 | Chênh lệch nhóm linh căn trong mô phỏng có tài nguyên cấp sẵn; chưa có target thiết kế. | P8 | Owner duyệt target, chạy mô phỏng so sánh. Không tự đổi công thức. |
| Legacy strict golden | Technical risk / P9 | 28 file fingerprint và 132/79 delta với baseline cũ; chưa phân loại khác biệt có chủ ý. | `dev/golden`, `dev/run-all.js`; P9 | Review delta trước khi quyết định baseline; giữ nguyên golden. |
| Release identity, dirty tree, asset rights | Release risks / P9 | V2.5.1 chưa đóng băng; badge V2.5.0; runtime file chưa tracked; asset-rights chưa ký xác nhận. | docs, release workflow; P9 | Candidate sạch, version rõ, asset rights và preview build được duyệt. |
| Historical migrations, pending reward, background timer, rapid mixed actions | Unverified, high-risk | Báo cáo chỉ chạy từng mẫu, chưa chứng minh toàn bộ race và save lifecycle. | `js/event-engine.js`, `js/activity-cards.js`, `js/game.js`; P1–P2 | Test targeted positive/negative/boundary, browser desktop/mobile, persisted state khớp UI. |
| Late-game, all events, physical devices, Firefox/WebKit, screen reader, long soak | Unverified | Không có bằng chứng bao phủ toàn phần; soak 30 phút chỉ bao phủ một vòng. | P6–P9 | Chạy ma trận trên release candidate và ghi giới hạn. |

BUG-001 xuất hiện lặp trong hai báo cáo và cả public/local; chỉ tính một bug. Báo cáo chính không xác nhận lỗi spacing; báo cáo bổ sung đo thêm UX-001/002 và DI-001. Timeout script luyện đan và kiểm ảnh placeholder ban đầu là lỗi test, không phải product bug.

Kiểm kê archive: gói chính 112 entries gồm 44 ảnh và 17 JSON đọc hợp lệ; gói bổ sung 178 entries gồm 98 ảnh và 25 JSON đọc hợp lệ. Cả hai ZIP và ZIP trace 139 entries đều qua CRC. Các log đa tab, accessibility, recovery, cinematic reload, natural breakthrough, ảnh trước/sau liên quan P0–P2 đã được đối chiếu; kiểm kê CRC không thay thế review hình ảnh từng trạng thái của P3–P6.

## Phases và tiến độ

| Phase | Phạm vi điều chỉnh | Trạng thái |
|---|---|
| P0 | Hợp nhất findings, xác minh mã hiện tại, tái hiện BUG-001, lập root cause và acceptance | Hoàn thành; BUG-001 tái hiện trước sửa |
| P1 | Revision save, phát hiện tab cũ, cảnh báo và phục hồi, legacy compatibility, browser A/B/C, reload và đóng tab | Hoàn thành trong phạm vi kiểm thử; xem giới hạn atomicity bên dưới |
| P2 | State/timer/action race, pending choice và reward-once, rapid actions, background/foreground, consistency UI/runtime/save | Hoàn thành targeted; chưa chứng minh mọi tổ hợp late-game |
| P3 | Modal scroll UX-001 và hệ thống modal; review thiết kế | Chờ Product Owner |
| P4 | DI-001, spacing, layout và mật độ thông tin | Chờ Product Owner |
| P5 | Fallback ảnh, GIF, animation, interaction feedback | Chờ Product Owner |
| P6 | UX-002, responsive, touch, keyboard, screen reader | Chờ Product Owner |
| P7 | Performance, stability, error recovery trên thiết bị/budget | Chờ Product Owner |
| P8 | Balance và progression theo target được duyệt | Chờ Product Owner |
| P9 | Full release regression, golden review, asset rights, candidate và production acceptance | Chờ Product Owner |

Dependency: P1 đặt revision và chặn phiên cũ trước khi P2 kiểm timer/action, vì mọi action đều có thể đi qua đường save. P3–P6 xử lý modal, spacing, hình ảnh và touch sau checkpoint P2; P7–P9 cần candidate đã đóng băng và target Product Owner trước khi chấm Production GO.

## Acceptance P0–P2 và evidence

- P0: phân loại từng finding và root cause, giữ kết quả cũ riêng với test chạy hiện tại; tái hiện BUG-001 trên local.
- P1: mọi tab cũ bị chặn trước khi thay đổi game state; không silent overwrite; người chơi thấy cách tải bản mới; tab mới tiếp tục được sau reload; legacy/malformed/future save và quota vẫn an toàn. Test save revision và browser desktop/mobile.
- P2: cùng một action không được thưởng hai lần do race; pending event chỉ resolve một lần; timer không tiếp tục trên tab cũ; background/foreground và reload không nhân tài nguyên; UI/runtime/save khớp. Chạy existing targeted + exploratory browser.
- Bằng chứng trước: hai ZIP đính kèm, `qa/evidence/persistence/`, `qa/evidence/automation-results/` và các ảnh/log trong supplementary ZIP. Bằng chứng sau sẽ lưu tại `qa/evidence/hardening/`.

## Release blockers hiện tại

BUG-001 là blocker đã xác nhận trước sửa. P3–P9, candidate identity, strict golden, asset rights và coverage thiết bị/balance còn mở, nên checkpoint P2 không đồng nghĩa Production GO.

## Kết quả triển khai P1–P2

- `js/save-manager.js`: thêm `_saveRevision` vào save hiện có; save và patch từ snapshot cũ bị từ chối. Save không có revision được đọc như revision 0. Đường thay thế save không đọc được chỉ được dùng sau xác nhận và so đúng raw đã xác nhận.
- `js/game.js`, `js/activity-cards.js`, `js/tribulation.js`: khi tab khác lưu, `storage` event khóa phiên cũ, dừng tự tu luyện và batch; click/timer kiểm tra revision trước khi tác động. Người chơi có nút tải lại save mới. Không đổi luật chơi, công thức, balance hoặc schema gameplay.
- `index.html`, `css/style.css`: dialog cảnh báo xung đột; ảnh sau sửa ở `qa/evidence/hardening/conflict-1280x800.png` và `conflict-390x844.png`. Ảnh trước sửa ở `qa/evidence/persistence/two-tabs-after-b-1280x800.png` và hai ZIP QA.
- Đo Playwright sau sửa: conflict card rộng 440 px, cao 214.78 px ở 1280×800; rộng 350 px, cao 214.78 px ở 390×844; không tràn ngang. P1 không thay spacing gameplay hiện hữu.
- `dev/save-manager.test.js`: stale full save/portrait patch và legacy revision. `dev/test-fixtures.js`, `dev/test-legacy-events.js`: giữ so sánh gameplay đầy đủ, kiểm metadata revision riêng và khởi tạo đúng slot trống trong harness. `qa/automation/release-audit.cjs` được cập nhật theo chính sách chặn rồi tải lại; `qa/automation/hardening.cjs` thêm browser A/B/C, mobile, rapid action và stale timer.

| Check sau sửa | Status | Bằng chứng / giới hạn |
|---|---|---|
| BUG-001 trước sửa local | FAIL đúng như báo cáo | `qa/evidence/automation-results/release-audit-multitab-2.log` và lần tái hiện trước sửa trong phiên này; tháng 193, tu vi 1.2→0, thảo 0→1 |
| Save unit targeted | PASS 6/6 | `qa/evidence/hardening/save-targeted.tap` |
| Existing Node/Playwright regression sau thay đổi | PASS 214/214 | `qa/evidence/hardening/full-regression-final.tap`; gồm hai save revision tests mới. Lượt trước 212/212 ở `full-regression.tap` |
| Fixture legacy roundtrip | PASS 46/46 | `qa/evidence/hardening/fixtures-targeted.log` |
| Browser A/B/C desktop và mobile, rapid/double click, stale auto timer | PASS 4/4 | `qa/evidence/hardening/hardening.json`, `hardening-run.log`; ảnh conflict/restored desktop và mobile; RNG cố định, interval auto kéo dài và `visibilitychange` giả lập trong profile test để cô lập action. Headless `bringToFront()` không đổi `document.hidden`, nên không ghi nhận foreground/background thật là PASS |
| Release audit extended | 7 PASS, 1 transient environment FAIL trong lượt tổng; corrupt case isolated PASS | `qa/evidence/hardening/release-audit-retest.log`, `corrupt-isolated.log`; asset request trên Python local server bị `ERR_CONNECTION_REFUSED` trong case đầu, không tái hiện khi chạy riêng |
| Phase 0 runner sau sửa metadata | Lượt đầu 218 PASS, 1 harness FAIL; hai lượt sau 211 PASS, 1 BLOCKED ở mutation do timeout cố định 300 giây | `qa/evidence/hardening/phase0-final.log`, `phase0-acceptance.log`, `phase0-standalone.log`; mutation harness ban đầu khớp hai lệnh ghi save, đã sửa để unique. Mutation chạy riêng PASS 8/8 trong 262 giây; simulation 7/7 và browser UI 7/7 trong lượt standalone |
| Mutation regression targeted | PASS 8/8 | `qa/evidence/hardening/mutations-targeted.log`; mọi mutation được test phát hiện |

Thao tác khám phá trực tiếp qua Playwright MCP trên local HTTP: mở trang, nhập tên, thức tỉnh, bắt đầu, xử lý một choice “Tâm thần bất định”, tạm dừng tự tu luyện; trạng thái nút đổi thành “Đã tạm dừng”, 0 console error/warning. Snapshot ở `qa/evidence/hardening/playwright-mcp/`. Agent Browser CLI được kiểm tra nhưng auto-launch báo `CDP response channel closed`, nên lượt này dùng Playwright MCP. Kết quả này chỉ bao phủ một path đầu game.

Kiểm thử 30 rapid click cho đúng 30 tháng và 30 revision; double click kế tiếp cho đúng hai action, hai tháng và hai revision. Không thay đổi gameplay rule để debounce. Event engine đang xóa pending trước khi áp hiệu ứng và các kiểm thử `chain`, `world-events`, save/reload trong full suite PASS; không xác nhận thêm product bug P2 trong hai báo cáo.

**Giới hạn:** Revision check trên `localStorage` chặn stale write quan sát trong Chromium và unit test, nhưng read/check/write không phải giao dịch atomic giữa hai tiến trình trình duyệt ghi đồng thời cùng revision. Cần thiết kế single-writer lock hoặc cơ chế CAS thực sự và kiểm tra trên ma trận browser trước khi tuyên bố bảo đảm tuyệt đối Production. Phase 0 aggregate không hoàn tất mutation dưới timeout 300 giây dù mutation isolated PASS 8/8. Chưa chạy thiết bị thật, Firefox/WebKit, toàn event catalog, natural late-game hay network throttling. Giữ release NO-GO tại checkpoint.

## Checkpoint Product Owner sau P2

BUG-001 không còn tái hiện trong trình tự A/B/C đã kiểm. Chưa có product bug P2 mới được xác nhận; UX-001, UX-002 và DI-001 được lên P3/P6/P4. Release blockers hiện tại: atomicity khi hai tab thực sự ghi cùng revision chưa được chứng minh, Phase 0 aggregate BLOCKED vì timeout, và các gate P3–P9 chưa hoàn thành. Dừng triển khai tại đây để Product Owner review; không commit, push, merge hoặc deploy.

## Continuation được Product Owner duyệt — P1.1 đến P5

Product Owner chấp nhận P0 và Conditional PASS P1/P2; cho phép tiếp tục tuần tự P1.1, P2.1, P3, P4, P5 rồi dừng tại checkpoint P5.

| Phase | Finding / root cause / modules | Acceptance | Status |
|---|---|---|---|
| P1.1 | Hai tab cùng revision có thể đọc rồi ghi đè vì localStorage không có CAS; `js/save-manager.js`, `js/game.js` | Web Lock giữ một writer; ghi đồng thời chỉ một thành công; chuyển quyền, reload, đóng tab và save cũ an toàn; thiếu API chặn ghi | Targeted PASS Chromium |
| P2.1 | Mutation runner tiếp tục chạy cả suite sau assertion fail; `dev/test-mutations.js`, `dev/phase0.js` | Giữ control/assertion/golden; group 09 và aggregate hoàn tất | Targeted PASS; background thật BLOCKED |
| P3 | UX-001: modal thiếu scroll lock nền chung; `js/dialogs.js`, `css/style.css` | Wheel giữ `scrollY`, nội dung modal vẫn cuộn, focus/Escape đúng; desktop/mobile | Targeted PASS |
| P4 | DI-001: `.entry-talents` min-height 250 px trước roll; spacing và mật độ các module | Before/after screenshot, selector, viewport, bounding box, pixel giảm; CTA dễ thấy, không giảm touch target | Targeted PASS |
| P5 | Asset failure để ô hình vỡ và feedback từng action chưa bao phủ; `js/dialogs.js`, `css/field-guide.css` | Ảnh/GIF fallback, progress, skip/cinematic recovery; không đổi art direction hoặc balance | Targeted PASS; late-game chưa bao phủ |

P1.1 hiện dùng Web Locks giữ quyền ghi độc quyền trong phiên trên browser có API; `BroadcastChannel` yêu cầu chuyển quyền, tab cũ lưu rồi nhường lock. Browser không có Web Locks bị chặn ghi để bảo vệ save; revision guard không được xem là atomic. Playwright `qa/automation/single-writer.cjs` kiểm `Promise.all` hai write cùng origin: một `ok`, một `SAVE_LOCKED`; A→B→A và tab mới sau đóng tab PASS trên 1280×800, 390×844 trong lượt retest. Lượt đầu timeout tải trang được giữ trong `qa/evidence/hardening-p5/single-writer.log`; lượt PASS trong `single-writer-retest.log` và `single-writer.json`.

P2.1 thay timeout child mutation từ 300 s lên 480 s riêng task `test-mutations.js` dựa trên 262 s isolated và hai lần aggregate chạm 300 s; assertions, golden và timeout các task khác giữ nguyên. Bằng chứng group 09 ở `qa/evidence/hardening-p5/phase0-group09.log`.

## Checkpoint cập nhật P1.1–P5 (2026-12-07)

Phần trên ghi lại trạng thái checkpoint P2 cũ. Product Owner đã duyệt tiếp P1.1–P5. Các kết quả mới dưới đây thay cho trạng thái “chờ Product Owner” và giới hạn atomicity/runner ở checkpoint trước.

| Phase | Status tại checkpoint P5 | Phạm vi và giới hạn |
|---|---|---|
| P0 | Accepted | Kiểm kê và root cause hai gói QA giữ nguyên. |
| P1 | Conditional PASS → P1.1 PASS trên Chromium | Single-writer Web Locks trên desktop/mobile; browser không có API bị chặn ghi, chưa kiểm Firefox/WebKit. |
| P2 | Conditional PASS → P2.1 targeted PASS | Group 09 62/62, Phase 0 aggregate 219/219; tab nền thật BLOCKED trong Chromium headless. |
| P3 | Targeted PASS | Lock cuộn nền chung, focus/Escape cho Túi đồ, Linh Điền, Đan Đạo, Nhật ký; touch thiết bị thật chưa chạy. |
| P4 | Targeted PASS | DI-001 và nút hành động mobile; audit entry, tu hành, Túi đồ, Linh Điền, Đan Đạo, bản đồ/địa điểm trên 320/390/1440 px. Các module late-game chưa mở khóa chưa đo. |
| P5 | Targeted PASS | Fallback GIF/ảnh, kiểm save/progress tu luyện, skip cinematic; toàn bộ action late-game chưa thực hiện. |
| P6 | NOT RUN | Touch accessibility và thiết bị thật, gồm UX-002. |
| P7 | NOT RUN | Soak, mạng yếu, recovery/performance trên thiết bị. |
| P8 | NOT RUN | Balance/progression chờ target thiết kế. |
| P9 | NOT RUN | Golden review, release candidate, asset rights, production acceptance. |

### P1.1 — Single-writer và dữ liệu save

Root cause BUG-001: `localStorage` không có CAS/transaction; hai tab đọc cùng `_saveRevision` vẫn có thể cùng ghi. `SaveManager` nay giữ một Web Lock theo save slot trong suốt phiên. Tất cả `write`, `patchStored`, `replaceUnreadable` kiểm tra quyền writer trước khi ghi; revision vẫn bắt stale snapshot. Khi chuyển quyền, tab cũ lưu, dừng action và nhường lock qua `BroadcastChannel`; tab mới đọc lại save. Không đổi schema gameplay; save cũ thiếu `_saveRevision` vẫn được đọc như revision 0. Nếu Web Locks không có, browser hiện cảnh báo và chặn ghi, tránh tuyên bố fallback revision là atomic.

Playwright `qa/automation/single-writer.cjs`, `single-writer-final.log`/`.json`: 1280×800 và 390×844 PASS. `Promise.all` cho hai tab cùng ghi: đúng một `ok`, tab kia `SAVE_LOCKED`; revision tăng đúng một. Chuyển quyền A→B→A giữ thảo và tu vi; popup mới bị chặn, đóng writer rồi tab khác nhận quyền; reload giữ tháng/tu vi/thảo và tăng revision một lần do `pagehide` save. Trường hợp không có API bị chặn ghi và không tạo save. Ảnh `writer-wait-*`, `writer-restored-*`. Giới hạn: chưa kiểm browser engine khác; không có backend/database theo yêu cầu.

### P2.1 — Runner, timer và race

Root cause timeout: mutation runner chạy 4 clean-control child đầy đủ và 8 mutated child đầy đủ, dù mutated child đã báo `[FAIL]` chứng minh mutation. Lần isolated cũ 262 s, aggregate chạm 300 s; thử timeout riêng 480 s vẫn gặp child 240 s khi máy tải cao (`phase0-group09.log`). Runner nay dùng `spawn` để đọc stdout và dừng *chỉ mutated child* sau `[FAIL]`; không xóa hay đổi assertion, golden hoặc clean control. Isolated PASS 8/8 trong 187,9 s (`mutation-optimized.log`); group 09 PASS 62/62 trong 308,28 s (`phase0-group09-final.log`), gồm mutation 206,83 s và simulation 7/7. Full Phase 0 **PASS 219/219**, 0 FAIL/BLOCKED trong 561,88 s (`phase0-full-final.log`); full Node/Playwright regression **PASS 214/214** trong 121,83 s (`full-regression-final.tap`). Sau thay đổi cuối cho save conflict overlay, full Node/Playwright chạy lại **PASS 214/214** trong 148,17 s (`full-regression-post-overlay.tap`), single-writer 3 ca PASS (`single-writer-post-overlay.log`). Log cũ `phase0-full.log` FAIL 37 do DOM fake không iterable khi thêm fallback ảnh, đã sửa và fixture retest PASS 46/46 (`fixtures-retest.log`). Không gộp lượt FAIL cũ thành PASS.

Playwright `interaction-phase.cjs` PASS 12 checks ở 390×844 và 1440×900: action tu luyện tăng đúng một tháng, persisted save bằng runtime, revision tăng và vòng % hiển thị; Túi đồ giữ scrollY, focus/Escape phục hồi; Linh Điền, Đan Đạo, Nhật ký mở/đóng và lock; cinematic bỏ qua rồi nhận kết quả, không softlock. Evidence `interaction.log`, `interaction-results.json`, `interaction-*.png`. `visibility-probe.cjs` xác nhận cả hai tab headless đều báo `visible` sau `bringToFront`; trạng thái background/foreground **BLOCKED** trong môi trường này (`visibility.json`), chưa ghi PASS cho lifecycle thật.

### P3 — Modal và visual hierarchy

Root cause UX-001: scroll containment chỉ nằm ở một số nội dung modal, chưa có khóa nền chung. `syncDialogs()` thêm `modal-open` cho overlay đang hoạt động, gồm cả cảnh báo xung đột save; `css/style.css` khóa overflow của html/body; màn hình nhập đạo dùng khóa riêng sẵn có và được loại khỏi class mới để không làm hỏng cuộn nội dung. Audit Playwright 10 overlay × 2 viewport **PASS 20/20** về scroll lock, main inert, focus vào overlay và mở/đóng (`overlay-audit.log`, `.json`). Hành vi Escape thực tế cho Túi đồ, Linh Điền, Đan Đạo, Nhật ký và cinematic PASS trong `interaction.log`; các màn event/tribulation cố ý không đóng bằng Escape để tránh bỏ qua lựa chọn/trạng thái. Phase 0 group 08 chạy lại sau thay đổi overlay **PASS 7/7** (`phase0-group08-post-overlay.log`). Không đổi typography, màu, art direction hoặc hệ nút vốn đã nhất quán trong các screenshot đã kiểm. Touch wheel thực trên thiết bị chưa đo.

### P4 — Đo spacing và ảnh trước/sau

Đo bằng `getBoundingClientRect()`/`getComputedStyle()` trong `ui-phase-capture.cjs`. Baseline dùng Node static server để tránh lỗi asset ngắt quãng của Python server; không có failed request/page error. JSON và ảnh ở `qa/evidence/hardening-p5/ui-before/` và `ui-after/` cho 320×568, 390×844, 1440×900; gồm entry trước/sau gieo, tu hành, Túi đồ, Linh Điền, Đan Đạo, bản đồ và địa điểm. Ảnh world ở lượt Python server đầu bị thiếu CSS và không dùng làm baseline; lượt `ui-before-retest.log` đã xác minh CSS tải đầy đủ.

| Viewport / selector | Trước | Sau | Pixel và tác động |
|---|---:|---:|---|
| 320×568 `.entry-talents` trước gieo | h 250 px | h 94 px | Giảm 156 px rỗng; `#rAuto` y 650→494, vào viewport. |
| 390×844 `.entry-talents` trước gieo | h 250 px | h 94 px | Giảm 156 px; `#rAuto` y 666→588. |
| 320×568 `#rGo` sau gieo | y 502 khi trang đã tự cuộn; phải tìm lại sau mở rộng | fixed y 510, h 46 | CTA luôn nằm trong viewport khi đọc thiên phú; có chừa 72 px cuối nội dung để không che chữ. |
| 390×844 `#rGo` sau gieo | y 721, h 46 | fixed y 786, h 46 | CTA ở cuối viewport, nội dung vẫn cuộn được. |
| 320×568 và 390×844 `#bCult`, `#bYear` | h 101 px | h 85 px | Giảm 16 px/nút nhờ padding và icon 30→24 px; vẫn >44 px. Tổng `scrollHeight` màn tu hành chưa giảm do các panel khác quyết định chiều cao. |
| 1440×900 các selector trên | không đổi | không đổi | Chỉ sửa mobile, bảo toàn bố cục desktop. |

Playwright ghi nhận click đầu tiên vào `#rGo` sau gieo 1/1 ở cả 320×568, 390×844 và 1440×900 (`ui-after-final.log`, `ui-after/metrics.json`); không cần click dự phòng. Trước khi CTA được cố định, một lượt 320×568 cuộn nút từ ngoài viewport vào và click không phát event; log chẩn đoán được giữ.

Các màn Linh Điền/Đan Đạo và bản đồ/địa điểm được audit, chưa thấy spacing defect có bằng chứng đủ để sửa. `ui-after/` có ảnh đối chiếu; màn tu hành vẫn dài 2466 px ở 390×844 vì nhiều module, cần P6/P7 xem trên thiết bị trước khi rút gọn thêm. Touch target không bị thu nhỏ.

### P5 — Asset và phản hồi tương tác

Root cause fallback: một số ảnh trang trí và GIF không có handler khi request lỗi. Listener ảnh chung trong `js/dialogs.js` ẩn ảnh hỏng và đánh dấu khung; ảnh kết quả/event giữ handler chuyên dụng hiện có. Khung world/Đan Đạo có nền màu gradient dự phòng; poster Đan Đạo vẫn hiện khi GIF hỏng. Playwright cố ý abort GIF và ảnh Cốc Tụ Linh ở 390×844, 1440×900: 4/4 PASS, nút đóng/điều hướng vẫn dùng được, không page error (`asset-fallback.log`, `.json`, `asset-fallback-*.png`). Ảnh/GIF gốc không thay, không đổi luật chơi hay balance. Action tu luyện, progress vòng %, persisted save và cinematic skip được xác minh như P2.1. Chưa chứng minh mọi action/animation late-game và lỗi asset CSS background; giữ là NOT RUN.

### Release blockers và quyết định

- Production **NO-GO** tại checkpoint P5: P6–P9 chưa chạy, UX-002 touch target chưa đóng, golden strict khác biệt chưa phân loại, quyền asset/candidate identity chưa xác nhận, Firefox/WebKit/thiết bị thật và late-game chưa kiểm.
- Browser không có Web Locks chỉ đọc/chặn ghi. Đây là quyết định fail-closed để bảo vệ save; cần Product Owner xem browser support trước phát hành.
- Không commit, push, merge hoặc deploy. Giữ nguyên gameplay rule, công thức, balance và art direction.

### Files triển khai trong continuation này

| Phase | Files |
|---|---|
| P1.1 | `js/save-manager.js`, `js/game.js`, `qa/automation/single-writer.cjs` |
| P2.1 | `dev/phase0.js`, `dev/test-mutations.js`, `qa/automation/visibility-probe.cjs` |
| P3 | `js/dialogs.js`, `css/style.css`, `qa/automation/overlay-audit.cjs`, `qa/automation/interaction-phase.cjs` |
| P4 | `css/field-guide.css`, `qa/automation/ui-phase-capture.cjs` |
| P5 | `js/dialogs.js`, `css/field-guide.css`, `qa/automation/asset-fallback.cjs` |
| Evidence/quản lý | `qa/automation/static-server.cjs`, `qa/evidence/hardening-p5/`, `PRODUCTION-HARDENING-PLAN.md` |

Các file dirty khác trong git status là thay đổi có sẵn từ P0–P2 hoặc công việc trước trong workspace; không được tính là sửa mới của continuation này. Không tạo commit.

## Continuation P4.1 → P9 — 2026-12-07

Product Owner đã yêu cầu tiếp tục các phase. Bằng chứng và kết luận chi tiết ở [báo cáo nghiệm thu](qa/GAME-PRODUCTION-ACCEPTANCE-REPORT.md). Các chỉ dẫn trong tệp đính kèm được dùng làm yêu cầu phạm vi do user dẫn chiếu; ảnh wireframe chỉ là tham chiếu bố cục, không đưa vào runtime.

| Phase | Kết quả thực hiện | Trạng thái |
|---|---|---|
| P4.1 | Đo lại 320/360/390/768/1440; CTA che 46 px thiên phú ở 320/360. Sau roll, overlay tự cuộn đủ để thiên phú nằm trên CTA; bổ sung cách bố trí landscape và tránh CTA cố định khi focus ô tên. | Targeted PASS, còn cần keyboard thiết bị thật |
| P5.1 | Chụp runtime trước/sau cùng seed và viewport; kiểm ảnh hiện ở entry, tu hành, Linh Điền, Đan Đạo, bản đồ/địa điểm. Giữ asset và art direction; coverage late-game chưa đầy đủ. | PARTIAL |
| P6 | Kiểm 12 viewport/orientation bằng Playwright; 5 mobile × 3 màn chính sau sửa không tràn ngang, không control dưới 44 px. Sửa World 35–42→44 px, landscape 844×390 vào game được. Firefox/WebKit/thiết bị thật/screen reader chưa chạy. | PARTIAL |
| P7 | 3 lượt load Chromium local, single-writer A/B/C desktop/mobile và fail-closed thiếu Web Locks. 60 phút tự nhiên, throttling, memory trend, offline vẫn chưa có bằng chứng. | PARTIAL |
| P8 | Mô phỏng seed 893120, 144 kiếp trên 6 policy, 24/policy; cỡ mẫu chỉ kiểm tái lập. Không đổi công thức hay xác suất. | PARTIAL, quyết định balance BLOCKED |
| P9 | Phase 0 219/219 PASS; full Node lượt đầu 197/210, phân loại 13 FAIL; 2 lỗi guard đã sửa và save targeted 23/23. Golden strict FAIL; release identity chưa đóng băng, preview chưa kiểm. | NO-GO |

## Final continuation P4.2 → P9.2 — 2026-12-07

Các checkpoint trên giữ lịch sử kiểm thử. Kết quả mới nhất và raw evidence ở [Final Production Acceptance](qa/GAME-PRODUCTION-ACCEPTANCE-REPORT.md#final-continuation-p42--p92--supersedes-earlier-checkpoint-results).

| Phase | Đã thực hiện | Trạng thái cuối |
|---|---|---|
| P4.2 | Chuyển `#rGo` vào footer `.entry-primary-action`, sửa grid desktop/mobile/landscape; 15 vị trí cuộn/viewport overlap 0 và click PASS. | PASS trên viewport giả lập |
| P5.2 | Tăng ảnh Ngoại du 198×62→328×138 ở 390 px, desktop khoảng 438×59→438×94; giữ asset. | PARTIAL vì cinematic và late-game chưa đủ |
| P6.1 | Chromium/Chrome/Edge HTTP local 320/390 PASS; multi-tab/Web Locks fail-closed từ P1.1; Firefox/WebKit thiếu binary, thiết bị thật/screen reader chưa có. | PARTIAL/BLOCKED coverage |
| P7.1 | 60 chu kỳ accelerated soak/480 thao tác PASS, offline save/reload PASS; natural 60 phút/throttling chưa chạy. | PARTIAL |
| P8.1 | 4.800 kiếp deterministic, 4 linh căn × 6 policy, từ Luyện Khí tới Phi Thăng/tử vong; không đổi balance. | BLOCKED do thiếu target/baseline được duyệt |
| P9.1 | Tám EPERM khắc phục bằng output path riêng, ba browser test dùng HTTP; sửa test identity V2.5.0 cũ và fixture hồi thương ngẫu nhiên. Full Node cuối 210/210, Phase 0 219/219 gồm mutation 8/8; golden 27/132/79 vẫn FAIL, không regenerate. | Regression PASS; golden FAIL |
| P9.2 | Đồng bộ badge/meta V2.5.1, audit Git/asset quyền 112/112, static HTTP local; candidate còn dirty, chưa có preview đúng SHA. | Technical BLOCKED; Public Production NO-GO |

Điều kiện để Product Owner nghiệm thu tiếp: review golden theo từng cơ chế và duyệt baseline mới nếu có chủ ý; chốt balance target và natural journey; hoàn tất Firefox/WebKit/thiết bị thật/assistive tech/soak; duyệt phạm vi file candidate, tạo preview HTTPS theo commit và kiểm rollback. Không commit, push, tag hay deploy trước phê duyệt.

## RC1 → RC3 finalization — 2026-12-08

Product Owner đã chấp nhận P4.2–P9.2 trong phạm vi đã kiểm. RC không đổi balance, xác suất, asset hoặc kiến trúc. [Báo cáo nghiệm thu hiện tại](qa/GAME-PRODUCTION-ACCEPTANCE-REPORT.md#rc1--rc3--2026-12-08-wip-checkpoint) là nguồn evidence và danh sách file đề xuất commit.

| RC | Kết quả | Gate |
|---|---|---|
| RC1 | Golden V2.3.1 kiểm lại 27 fingerprint / 132 exact / 79 statistical; bảng 238 dòng phân loại intentional/obsolete/unverified, 0 confirmed regression trong phạm vi hiện có; không regenerate. | Chờ Product Owner duyệt phạm vi baseline và review khác biệt chưa xác minh |
| RC2 | Firefox/WebKit đã cài theo quyền Product Owner; Chromium/Firefox/WebKit/Chrome/Edge headless 10/10 PASS, nhánh thiếu Web Locks 5/5 PASS. Layout mới: mobile Ngoại du→Dưỡng linh gap 9 px, desktop journal 454→153 px ở 1440, Đạo Cơ 152→69 px ở 1920. Late-game fixture 10/10, throttling và accessibility targeted đã đo. | Natural 60 phút chưa hoàn tất: lượt đầu dừng tương tác sau chuyển sinh vì lỗi harness, lượt đã sửa dừng khoảng phút 5 theo yêu cầu lưu WIP; physical device/screen reader và background thật BLOCKED trong headless |
| RC3 | Version badge/meta V2.5.1 đồng bộ; asset path/case 135/135; Full Node 210/210, Phase 0 219/219, browser matrix 10/10, single-writer 3/3 PASS sau thay đổi runtime cuối. File scope, release notes, staging/rollback chuẩn bị. | Chỉ commit/push WIP theo yêu cầu Product Owner; chưa freeze, tag, deploy hoặc duyệt golden |

RC4 chỉ sau phê duyệt golden và phạm vi commit; RC5 chỉ sau Preview HTTPS gắn commit SHA. Production vẫn **NO-GO**.

Giữ nguyên log FAIL và golden. Commit/push WIP chỉ để tiếp tục ngày mai; không tag/deploy. Final Product Owner Acceptance chờ các release blocker trong báo cáo được xử lý và kiểm lại.


