# Công cụ QA của Tu Tiên Ký

Chạy từ thư mục gốc bằng Node.js 18 trở lên. Phần trình duyệt ưu tiên Python Playwright nếu có; khi thiếu, runner dùng Node Playwright và Chromium đã cài với tám assertion tương đương. Bộ QA-01–09 V2.4.0 đã đạt 219/219; xem [nghiệm thu Phase 7](../docs/releases/V2.4.0-ACCEPTANCE.md). Các script tạo ảnh QA ghi vào `dev/results/local/`, được Git bỏ qua. Phần Phase 0 phía dưới là hướng dẫn lịch sử.

```powershell
node dev/phase0.js
node dev/phase6-targeted.cjs
node dev/phase4-targeted.cjs
node dev/phase5-targeted.cjs
node --test --test-reporter=tap dev/phase7-e2e.test.cjs
python dev/phase7-asset-audit.py
```

`phase0.js` ghi tổng hợp theo suite tại `dev/results/phase0-rebuild/summary.json`. `phase6-targeted.cjs` giữ TAP đầy đủ tại `dev/results/local/phase6-targeted.tap`, gồm tên ca và stack khi FAIL. Bản ghi mô phỏng 10.080 kiếp và seed ở [báo cáo Phase 6](PHASE6-BALANCE.md). Không bật retry, bỏ ca hoặc nới assertion khi runner đổi từ Python sang Node.

```powershell
rtk proxy node dev/phase0.js --case=QA-07-01
rtk proxy node dev/phase0.js --case=QA-08-01
rtk proxy node dev/phase0.js --case=QA-07-01,QA-08-01
```

`--case=` chạy ca đã chọn và các kiểm tra chịu ảnh hưởng trực tiếp. Dùng `--group=` khi cần kiểm tra cả nhóm và các ca liên quan chưa tách được. `--no-browser` ghi các ca trình duyệt là NOT RUN. Runner tìm Python đã có Playwright, gồm bản cài theo người dùng trên Windows; nếu thiếu thì dùng Node Playwright/Chromium có sẵn. Có thể truyền đường dẫn trình thông dịch cho riêng lần chạy qua `PHASE0_PYTHON`. Mã thoát của Node là 0 khi các ca đã chọn đều PASS, 1 khi có FAIL và 2 khi có BLOCKED hoặc NOT RUN mà không có FAIL.

Hướng dẫn P8 ở các mục lịch sử bên dưới phản ánh kế hoạch phiên bản cũ. Phase 7 V2.4.0 đã được duyệt để chạy toàn bộ `node dev/phase0.js`; sau sửa lỗi phát hành phải chạy lại ca chịu ảnh hưởng rồi toàn bộ hồi quy.

## Kiểm thử chọn lọc Phase 3

Lượt ổn định sau v2.1.1 dùng `rtk proxy node --test dev/phase3-stability.test.js`. Với Chromium đã cài, gọi `dev/phase0-browser.py` bằng Python có Playwright và chọn một trong `--case=stability-controls`, `--case=stability-layout`, `--case=stability-actions` hoặc `--case=stability-ascension` theo phần thay đổi. Các ca này dùng dữ liệu cô lập và trả kết quả văn bản.

```powershell
rtk proxy node --test dev/phase3.test.js
rtk proxy node --test --test-name-pattern="chuỗi đang chờ" dev/phase3.test.js
rtk proxy node dev/phase0.js --case=P3-MOBILE
rtk proxy node dev/phase0.js --case=P3-DESKTOP
rtk proxy node dev/phase0.js --case=P3-ART
```

Dùng `--case=P3-UI` khi túi, overlay sự kiện và ảnh cùng chịu ảnh hưởng. Báo cáo Phase 3 nằm trong `PHASE3-REPORT-VI.md`.

Phần tinh chỉnh phẩm cấp có hai lệnh chạy độc lập.

```powershell
rtk proxy node --test dev/phase3-quality.test.js
rtk proxy node dev/phase0.js --case=P3-QUALITY
```

Giao diện sổ tay tu hành có ca riêng `rtk proxy node dev/phase0.js --case=P3-RE-DESIGN`. Tham chiếu thành phần và tài sản nằm trong `P3-UI-REDESIGN.md`.

Runner lưu tổng hợp và log văn bản trong `dev/results/phase0-rebuild/`. Kết quả theo ca có tệp riêng để giữ nguyên bản tổng hợp lịch sử. Hồ sơ trình duyệt, bản sao mutation và thư mục tạm của tiến trình con nằm trong `dev/` và được dọn sau khi chạy. Các ca lưu tải dùng Map hoặc hồ sơ mới với fixture tổng hợp. Phần trình duyệt chạy ngoại tuyến với stylesheet Google Fonts được mô phỏng.

| Nhóm | Ca kiểm thử |
| --- | --- |
| 01 | `test-harness.js`, `test-static.js` |
| 02–06 | `phase0-game.js`, `test-legacy-events.js` và `test-legacy-mechanics.js` |
| 07 | `test-fixtures.js`, `phase0-game.js` |
| 08 | `phase0-browser.py` |
| 09 | `test-integration.js`, `test-mutations.js`, `phase0-simulation.js`, `phase0-browser.py --performance` |

Danh mục ID trong `fixtures/phase0-event-ids.json` giữ các ID hiện tại để kiểm tra tương thích với bản lưu cũ. Các seed mô phỏng nằm trong `phase0-simulation.js`. Kết quả và phạm vi xác minh nằm trong `PHASE0-REBUILD-VI.md`.

## Tài liệu lịch sử

Phần dưới mô tả baseline trước v2.1.0. Các lệnh, giả định và kết quả trong mục này chỉ dùng để đối chiếu lịch sử.

`dev/` is **not loaded by the game** (no `<script>` points to it). It only holds tools that protect the legacy behavior while the new event system is built.
Deleting `dev/` never changes gameplay.

## Requirements
- Node.js 18 or newer (Node suites need nothing else; no npm install).
- Browser suite (optional but recommended): Python 3.9+, then `pip install playwright` and `playwright install chromium`.
- Windows, macOS and Linux all work. Run commands from the game folder (the one that contains `index.html`).

## Run everything
```
node dev/run-all.js --exact --strict-source --save dev/results/latest
```
Options: `--no-browser` (skip on purpose), `--chrome` (use your installed Google Chrome through Playwright), `--only fixtures,static`.
**Exit code:** `0` everything passed, `1` a suite failed, `2` a suite did not run (for example the browser tooling is missing).
`run-all` never updates the golden snapshot.

## How to read the output
`[OK]` a check passed. `[FAIL]` a check failed (the suite exits 1). `[INFO]` a recorded observation, never a pass or fail.
`SKIPPED` / `NOT RUN` are never counted as passes.

## The three kinds of test (do not mix them up)
| Level | Files | What it is | What it does NOT prove |
|---|---|---|---|
| Node VM | `test-*.js` | the real game scripts run in Node with a **strict** fake DOM (unknown element or property throws; timers are real queues) | real browser rendering |
| Browser automation | `browser-regression.py` | Playwright driving Chromium, running the real page | your installed Chrome; a human playing |
| Real Chrome | `MANUAL-CHROME.md` | a checklist **you** run | nothing is automated |

## Suites
| id | file | covers |
|---|---|---|
| harness | `test-harness.js` | the harness itself: location, script order, strict DOM, timers, determinism, swallowed-error canaries |
| legacy-events | `test-legacy-events.js` | every option of the 17 choice events through the real `pick()` on 864 player states, the overlay, plumbing facts |
| legacy-mechanics | `test-legacy-mechanics.js` | existing `calmMind` / `healPill` / `restTrack` / `bequan` / breakthrough-failure behavior (these legitimately change `S.fails`) |
| fixtures | `test-fixtures.js` | the 16 saves in `fixtures/`: load, data after load, pending events, unknown fields, round trips, the Continue button |
| static | `test-static.js` | lint for the FUTURE Event Engine files (never read or write `S.fails`, no `die()`, no breakthrough...). Nothing to scan yet |
| snapshot | `test-legacy-snapshot.js` | golden snapshot of the legacy event system and protected mechanics |
| mutations | `test-mutations.js` | breaks the game on purpose in temporary copies and checks that the tests notice |
| browser | `browser-regression.py` | the real page: script order, fixtures, all event buttons, bag, plant, alchemy, lightning, death card, F5, corrupt save |

## Rules
- **Golden snapshot** (`golden/legacy-snapshot.json`) is the approved baseline. It is never regenerated automatically.
  `--update` refuses unless you add `--force-overwrite`, and you should only do that on a tree you approved. `golden/legacy-snapshot.source.md5` lists the 28 game files it was built from.
- **Fixtures** (`fixtures/`) are frozen saves. `node dev/make-fixtures.js` only creates missing files; it never overwrites one unless `--regenerate`.
  Tests run in memory (a Map replaces localStorage) and any file write throws. Browser tests use a fresh isolated context. No real save is touched.
- **S.fails:** legacy gameplay changes it on purpose (see legacy-mechanics). Only the future Event Engine must never read or write it (static suite).

## Results
`results/baseline/` holds the output of the final Phase 0 run (one file per suite, `.exit` files, `summary.txt`, and `phase0.diff`).

# V2.4.2 Gameplay Balance

Targeted formula tests: `node dev/v242-balance.test.js all`. Browser check: `python dev/v242-browser.py` with installed Python Playwright. Paired natural simulation: run `dev/v242-paired-sim.cjs` twice with `V242_GAME_ROOT` set to a clean `git archive v2.4.1` extraction and to the working root; use `V242_LABEL` and `V242_OUT` for distinct outputs. Controlled endgame: `dev/v242-endgame.cjs` uses the same variables. Outputs and screenshots belong under ignored `dev/results/local/`; scripts and approved checkpoint `dev/golden/events-v242-approved.json` are repository material. Final acceptance runs `node dev/phase0.js`, `node --test dev/*.test.js dev/*.test.cjs`, JS syntax checks and the selected `phase0-browser.py` stability/review cases. The browser Node tests use `dev/browser-playwright.cjs` to find existing local Playwright/Chromium without machine-specific paths.
