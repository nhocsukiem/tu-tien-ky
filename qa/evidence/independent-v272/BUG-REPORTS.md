# Tham Uyen V2.7.2 — Detailed Bug Reports

Common environment for all tickets unless stated otherwise:

- ENVIRONMENT: Staging / pre-production, https://tu-tien-ky-omega.vercel.app/ (footer shows `v2.7.2`; meta `application-name` = "Thâm Uyên V2.7.2 · Tu Hành & Bế Quan")
- BROWSER: Claude desktop app built-in browser (Chromium-based), macOS. WebKit not available (see limitations).
- APPLICATION VERSION: V2.7.2
- Test date: 2026-12-18 (UTC)
- Test characters: disposable only (`<i>Lý'"&😀</i>`, `QA Hai`, imported fixtures `QA-Proto`, `QA-Fixture`)

IDs start at QA-046 as instructed. No assumption is made about whether these issues are new relative to earlier releases.

---

## QA-046 — Analytics consent gate offers no way to decline; playing requires accepting Google Analytics

- CATEGORY: Privacy / Consent
- SEVERITY: High
- PRIORITY: P1 (release blocker for the Privacy area, pending Product Owner / legal decision)
- VIEWPORT: 1024x768 (also observed at all tested widths)
- PRECONDITIONS: Fresh browser profile (no `thamuyen_analytics_choice` in localStorage).
- TEST DATA: none
- STEPS TO REPRODUCE:
  1. Open https://tu-tien-ky-omega.vercel.app/ in a fresh profile.
  2. Observe the dialog "Một lời nhắn trước khi nhập đạo".
  3. Look for a reject / "Tắt thống kê" / "Để sau" option. Press Escape. Click outside the dialog.
- ACTUAL RESULT: The only action is "Đồng ý và tiếp tục". Escape and clicking outside do nothing. The game behind the dialog cannot be used with the mouse until the player accepts. A decline option ("Tắt thống kê") exists only inside Settings, which can be reached only after accepting.
- EXPECTED RESULT: First-run consent offers an equally prominent decline choice (e.g., "Từ chối" / "Chơi không thống kê") so that consent is freely given. This is also what the privacy notice implies ("chỉ tải Google Analytics 4 sau khi bạn chọn 'Đồng ý'").
- REPRODUCTION RATE: 1/1 fresh profile (deterministic UI).
- PLAYER IMPACT: Players who do not want tracking must first opt in, which sets `_ga` / `_ga_HL43PHYD50` cookies and sends `page_view` + `gameplay_entry` hits, and only then can they withdraw.
- SECURITY IMPACT: None technical. Privacy/compliance risk (consent not freely given).
- EVIDENCE: screenshots/QA-046-consent-dialog-no-reject-1280.jpg; network/PRIV-001-ga-requests-redacted.json; network/privacy-page-text.txt
- SUGGESTED IMPROVEMENT: Add a "Từ chối" button with equal visual weight on the first-run dialog, store `declined`, and do not load gtag. Note that GA is not truly "ẩn danh" as labelled in Settings (it sets a client ID cookie); consider rewording.

---

## QA-047 — Long seclusion silently stalls at a sub-realm bottleneck: UI says "Đang bế quan tu luyện…" but time and progress stop indefinitely, while the save is rewritten continuously

- CATEGORY: Functional / Gameplay state / Performance
- SEVERITY: High
- PRIORITY: P1
- VIEWPORT: 1280x720
- PRECONDITIONS: Character in Trúc Cơ (any step), auto-cultivation running. Seclusion duration set to "Đến khi gặp điều kiện dừng" (repro 1) or "Tùy chỉnh – 6000 tháng" (repro 2); stop condition "Thọ nguyên còn dưới 10%" unchecked; other stop conditions at default.
- TEST DATA: Character `QA Hai` (Ngụy linh căn ×0,85), Trúc Cơ tầng 1 → 2.
- STEPS TO REPRODUCE:
  1. Open "Bế quan tu luyện", choose "Bế quan thường", set duration as above, click "Bắt đầu bế quan", set speed ×5.
  2. Wait until the step progress reaches 960 / 960 (≈10 game years, ≈10 s real time at ×5).
  3. Keep watching for 20+ seconds. Reload the page. Change speed to ×1.
- ACTUAL RESULT:
  - Journal logs "Đã tới bình cảnh tiểu cảnh giới. Bế quan ngắn để vượt qua." The status stays "Đang bế quan tu luyện…", the bottom note says "Tu vi đã viên mãn. Tiếp tục bế quan chỉ hao thọ nguyên." — yet the game month does not advance at all (m=1047 frozen for >30 s in repro 1; m=1221 frozen for 18 s in repro 2), no stop reason is set, no event appears.
  - The save (`_saveRevision`) increases ~11 times/second at ×5 (≈2/s at ×1) with no state change.
  - The stall survives a page reload. Only manual "Xuất quan" ends it.
  - Consequence: an idle player who leaves the game in long seclusion returns to zero progress; lifespan never drains, so death/reincarnation through seclusion cannot be reached.
- EXPECTED RESULT: When the seclusion reaches a bottleneck it should either stop with a clear stop reason and summary ("Đã tới bình cảnh – xuất quan để vượt") or continue consuming lifespan as the on-screen text claims. No busy write loop.
- REPRODUCTION RATE: 2/2 (two different duration modes, two different Trúc Cơ steps).
- PLAYER IMPACT: Core idle loop broken for long sessions; misleading status; wasted real time.
- SECURITY IMPACT: None. Performance/storage: continuous localStorage writes.
- EVIDENCE: screenshots/QA-047-seclusion-stalled-at-bottleneck-1.jpg, QA-047-seclusion-stalled-at-bottleneck-2-after-10s.jpg, QA-047-seclusion-stalled-after-refresh.jpg, QA-047-repro2-custom-6000-stalled.jpg, QA-047-recovered-via-exit.jpg; logs/QA-047-stall-measurements.json
- SUGGESTED IMPROVEMENT: Treat the sub-realm bottleneck as an explicit stop condition (end the session with a summary and a "Vượt bình cảnh" call-to-action), and avoid persisting when nothing changed.

---

## QA-048 — Keyboard focus escapes the analytics consent dialog; the one-time spiritual-root awakening can be triggered invisibly behind it

- CATEGORY: Accessibility / Functional
- SEVERITY: Medium
- PRIORITY: P2
- VIEWPORT: 1024x768
- PRECONDITIONS: Fresh profile, consent dialog visible over "Chọn nhân vật".
- STEPS TO REPRODUCE:
  1. With the consent dialog open, press Tab three times.
  2. Observe that focus lands on "Thức tỉnh linh căn" in the hidden character dialog.
  3. Press Enter.
- ACTUAL RESULT: The awakening (described on screen as "Mỗi kiếp chỉ được thức tỉnh linh căn và thể chất một lần") is rolled behind the overlay: "Chân linh căn (Thổ, Mộc) · Phàm thể · ×1,2 · 33%". The player never sees the roll happen and the button becomes "Đã thức tỉnh".
- EXPECTED RESULT: Focus is trapped inside the consent dialog (as it is for the multi-tab "Phiên chơi đã thay đổi" alertdialog); background controls are inert.
- REPRODUCTION RATE: 1/1
- PLAYER IMPACT: Keyboard and screen-reader users can lose their only awakening roll without seeing it; WCAG 2.4.3 Focus Order / 2.4.11 Focus Not Obscured concerns.
- EVIDENCE: screenshots/QA-048-awakening-triggered-behind-consent-modal.jpg; logs/session-notes.md (07:24 entries)
- SUGGESTED IMPROVEMENT: Use a modal `<dialog>` with `showModal()` or apply `inert` to the page behind the consent overlay.

---

## QA-049 — Settings toggle "Tạm dừng tự tu luyện" switch graphic looks the same in both states

- CATEGORY: UI
- SEVERITY: Low
- PRIORITY: P2
- VIEWPORT: 1024x768
- STEPS TO REPRODUCE: Open "Cài đặt"; note the switch next to "Đang bật"; click the control; note the switch next to "Đã tạm dừng · tuổi đứng yên".
- ACTUAL RESULT: The knob is left-aligned and grey in both states; only the text changes. The label also mixes the action ("Tạm dừng tự tu luyện") with the state ("Đang bật"), which reads as "pause is on".
- EXPECTED RESULT: The switch position/colour reflects the state, and the label describes one thing (e.g., "Tự tu luyện: Bật/Tắt").
- REPRODUCTION RATE: 1/1
- PLAYER IMPACT: Confusion about whether time is running.
- EVIDENCE: screenshots/QA-049-settings-toggle-on-state.jpg, QA-049-settings-toggle-paused-state.png
- SUGGESTED IMPROVEMENT: Bind the visual switch to the state; expose `aria-pressed` / `role="switch"` with `aria-checked`.

---

## QA-050 — Linh Điền window shows stale plot state after "Thu nhanh ×5" advances time

- CATEGORY: Functional / UI state
- SEVERITY: Medium
- PRIORITY: P2
- VIEWPORT: 1024x768
- PRECONDITIONS: Two seeds planted (mature in 4,8 tháng), garden window open.
- STEPS TO REPRODUCE: Plant both plots; expand "Thu hái ven núi"; click "Thu nhanh ×5" (5 months pass).
- ACTUAL RESULT: Journal logs "Linh Điền: ô 1/ô 2 đã đạt Trưởng thành", but the open window still shows "Hạt giống · Chín sau 4,8 tháng / còn 4,8 tháng" and no harvest action. Closing and reopening the window shows "Có thể thu hoạch". The status strip also keeps the old message "Đã gieo 2 hạt…".
- EXPECTED RESULT: The window refreshes plot state after any time-consuming action performed inside it.
- REPRODUCTION RATE: 1/1
- PLAYER IMPACT: Player may think time did not pass for plants, or miss a harvest.
- EVIDENCE: screenshots/QA-050-garden-stale-after-quick-gather-x5.jpg, QA-050-garden-after-reopen-mature.jpg
- SUGGESTED IMPROVEMENT: Re-render plots after quick gather.

---

## QA-051 — Untranslated internal key "meridians" shown in the journal

- CATEGORY: Localization
- SEVERITY: Low
- PRIORITY: P2
- VIEWPORT: 1280x720
- STEPS TO REPRODUCE: During a long seclusion choose "Vận khí theo vết khắc" in event "Thạch thất dưỡng mạch"; exit seclusion; read journal.
- ACTUAL RESULT: Entries "meridians 35 → 50" (twice) and "Kinh mạch được dưỡng luyện. meridians 35 → 50".
- EXPECTED RESULT: "Kinh mạch 35 → 50".
- REPRODUCTION RATE: 1/1
- EVIDENCE: screenshots/QA-051-journal-untranslated-meridians.jpg, QA-051-journal-untranslated-meridians-zoom.png
- SUGGESTED IMPROVEMENT: Localize stat keys in journal output.

---

## QA-052 — "Bế quan tu luyện – Không giới hạn thời gian" opens a setup that defaults to a fixed duration

- CATEGORY: UX / Wording
- SEVERITY: Low
- PRIORITY: P3
- STEPS TO REPRODUCE: Click the main "Bế quan tu luyện / Không giới hạn thời gian" button.
- ACTUAL RESULT: Setup opens with "Thời hạn: 1 năm" (first time) or the last used value (e.g., 3 tháng).
- EXPECTED RESULT: Button subtitle matches the default, or the setup defaults to an unlimited/condition-based option.
- REPRODUCTION RATE: 3/3
- EVIDENCE: screenshots/QA-052-seclusion-setup-default-1-year.jpg
- SUGGESTED IMPROVEMENT: Change the subtitle (e.g., "Chọn thời hạn khi nhập quan").

---

## QA-053 — Displayed numbers do not add up (rounding / partial totals)

- CATEGORY: Functional / Data presentation
- SEVERITY: Low
- PRIORITY: P3
- STEPS / OBSERVATIONS:
  1. Tu vi shown 116; use Tụ Linh Đan "Tăng 198 tu vi" (journal "+198") → shown 313 (expected 314).
  2. Enter 2-year seclusion at 313 → exit at 352; summary "Tu vi tích lũy +38".
  3. 10-year seclusion: visible gain ≈ 216 → 960 (+744, incl. a +72 event) but summary "+671" (event gains excluded without saying so).
  4. At 19 tuổi tháng 7 the main card says "Còn 101 năm" while the seclusion panel says "100 năm 6 tháng" (remaining lifespan rounded up).
- EXPECTED RESULT: Consistent rounding (floor for remaining resources/lifespan) and summaries that either include all gains or label what is excluded.
- REPRODUCTION RATE: observed each time compared
- EVIDENCE: screenshots/QA-053-before-pill-tuvi-116.jpg, QA-053-pill-use-tuvi-313.jpg, T-085-seclusion-exit-summary.jpg, QA-047-recovered-via-exit.jpg
- SUGGESTED IMPROVEMENT: Floor displayed values; show "(không gồm cơ duyên)" or include event gains.

---

## QA-054 — At 320x568 the sticky "Bắt đầu bế quan" button is visible before the duration selector

- CATEGORY: Responsive / UX
- SEVERITY: Low
- PRIORITY: P2
- VIEWPORT: 320x568 (mobile emulation, touch emulation via built-in browser)
- STEPS TO REPRODUCE: Open seclusion setup on a 320-wide viewport.
- ACTUAL RESULT: Only the method cards are visible; "Thời hạn" and stop conditions are below the fold, while the sticky start button is already on screen. A player can start a seclusion with an unseen default duration.
- EXPECTED RESULT: Duration summary visible near the start button (e.g., "Bắt đầu bế quan · 1 năm").
- REPRODUCTION RATE: 1/1
- EVIDENCE: screenshots/QA-054-320x568-seclusion-start-before-duration.jpg
- SUGGESTED IMPROVEMENT: Show the chosen duration inside the sticky button or move duration above methods on mobile.

---

## QA-055 — Main-screen "Ngoại du" dialog shows no reward or risk information before committing time

- CATEGORY: UX
- SEVERITY: Low
- PRIORITY: P3
- STEPS TO REPRODUCE: Click "Ngoại Du" on the main screen.
- ACTUAL RESULT: Only "Số lượt" and "Thám hiểm · 3 tháng/lượt". In contrast, locations in Thiên Địa show reward type, cơ duyên % and risk %.
- EXPECTED RESULT: Same reward/risk summary as Thiên Địa activities.
- EVIDENCE: screenshots/QA-055-explore-modal-no-reward-risk-info.jpg, T-061-location-coc-tu-linh.jpg
- SUGGESTED IMPROVEMENT: Reuse the location activity summary.

---

## QA-056 — Alchemy preview states "Nổ lò 25% khi thất bại" but not what an explosion does

- CATEGORY: UX / Risk communication
- SEVERITY: Low
- PRIORITY: P2
- STEPS TO REPRODUCE: Luyện Đan → Xem trước luyện đan; then brew until a failure with explosion.
- ACTUAL RESULT: Preview mentions explosion chance only. Explosion inflicts "bị thương nhẹ", which reduced cultivation speed from 2,4 to 1,44 tu vi/tháng and breakthrough estimate from 70% to 55%; healing costs linh thạch the early player does not have.
- EXPECTED RESULT: Preview lists the consequence ("Nổ lò: mất nguyên liệu và bị thương nhẹ – giảm tốc độ tu luyện").
- REPRODUCTION RATE: 4 explosions observed in 8 brews
- EVIDENCE: screenshots/QA-056-alchemy-preview-explosion-consequence-missing.jpg, QA-056-explosion-caused-injury.jpg
- SUGGESTED IMPROVEMENT: Add one line of consequence text.

---

## QA-057 — Inconsistent terminology and time formats

- CATEGORY: Localization
- SEVERITY: Low
- PRIORITY: P3
- OBSERVATIONS:
  - Recipe dropdown "Đan đột phá" vs breakthrough panel / preview "Trúc Cơ Đan".
  - Journal "sau 52,83 năm", "sau 12,42 năm" (decimal years) vs "52 năm 10 tháng" elsewhere.
  - Bottleneck setup text "Vượt bình cảnh … sau 1 tháng chuẩn bị" while the duration control defaults to "3 tháng".
- EVIDENCE: screenshots/QA-057-recipe-name-truc-co-dan.jpg, QA-051-journal-untranslated-meridians.jpg, T-125-bottleneck-prep.jpg, T-130-journal-expanded.jpg
- SUGGESTED IMPROVEMENT: One term per item; always "X năm Y tháng".

---

## QA-058 — Seclusion event flow is inconsistent and the "Diễn biến bế quan" panel never lists events

- CATEGORY: UX / Functional
- SEVERITY: Low
- PRIORITY: P3
- OBSERVATIONS: After event "Có người đến quấy nhiễu" seclusion resumed automatically; after "Đạo tâm dao động", "Linh khí cạn dần" and others the player had to press "Tiếp tục bế quan". "Diễn biến bế quan" always shows the placeholder "Sự kiện và lựa chọn sẽ xuất hiện tại đây." even after events, including after completion.
- EXPECTED RESULT: Consistent resume behaviour; the panel lists the events of the current session.
- EVIDENCE: screenshots/QA-058-event-resolved-manual-continue.jpg, T-084-seclusion-after-refresh-restored.jpg
- SUGGESTED IMPROVEMENT: Append each resolved event to the panel.

---

## QA-059 — Breakthrough success has almost no feedback

- CATEGORY: UX
- SEVERITY: Low
- PRIORITY: P3
- STEPS TO REPRODUCE: Attempt breakthrough Luyện Khí → Trúc Cơ (57%), succeed.
- ACTUAL RESULT: Seclusion status changes to "Lượt đột phá đã kết thúc"; success text only in journal ("Đột phá thành công! …"). Lifespan jumps 120 → 250 without being highlighted.
- EXPECTED RESULT: A result card summarising the new realm, lifespan, quality.
- EVIDENCE: screenshots/QA-059-breakthrough-success-minimal-feedback.jpg
- SUGGESTED IMPROVEMENT: Reuse the "Tổng kết xuất quan" pattern immediately on success.

---

## QA-060 — Journal double-reports single actions

- CATEGORY: UX / Journal
- SEVERITY: Low
- PRIORITY: P3
- OBSERVATIONS: One "Thu nhanh ×5" writes a grouped "Thu nhanh 1 gốc … ×5 lần" plus a summary "Thu 5 gốc …". One brew writes "Luyện thành công 1 viên …" at the start month and "Tụ Linh Đan · 1/1 lần thành công …" at the end month. Event outcome is followed by a separate "+7 tu vi" line.
- EXPECTED RESULT: One entry per player action (with details).
- EVIDENCE: logs/session-notes.md; screenshots/T-053-alchemy-double-click-single-brew-explosion.jpg
- SUGGESTED IMPROVEMENT: Collapse to the summary line.

---

## QA-061 — Background page remains exposed to assistive technology while dialogs are open

- CATEGORY: Accessibility
- SEVERITY: Medium
- PRIORITY: P2
- STEPS TO REPRODUCE: Open Bế quan / Linh Điền / Cài đặt; inspect the accessibility tree.
- ACTUAL RESULT: The dialog and the full `<main>` content are both exposed; background buttons remain in the tree.
- EXPECTED RESULT: Background is inert/aria-hidden while a modal is open.
- EVIDENCE: logs/QA-061-a11y-tree-excerpt.txt
- LIMITATION: No real screen reader was used; finding is based on the accessibility tree only.
- SUGGESTED IMPROVEMENT: `showModal()` or `inert` on the page container.

---

## QA-062 — Character portrait inconsistent when gender is not chosen

- CATEGORY: UI
- SEVERITY: Low
- PRIORITY: P3
- STEPS TO REPRODUCE: Create a character without choosing "Nam"/"Nữ" (gender is labelled optional).
- ACTUAL RESULT: Main card and "Thuộc tính nhân vật" show a landscape image; the seclusion screen shows the male portrait.
- EXPECTED RESULT: Same neutral image everywhere.
- EVIDENCE: screenshots/QA-062-attributes-portrait-landscape.jpg, QA-062-seclusion-shows-male-portrait-gender-null.jpg
- SUGGESTED IMPROVEMENT: Use one fallback portrait.

---

## QA-063 — Whitespace-only name silently disables "Bắt đầu tu tiên"

- CATEGORY: UX / Input validation
- SEVERITY: Low
- PRIORITY: P3
- STEPS TO REPRODUCE: Type three spaces in "Danh xưng".
- ACTUAL RESULT: Start button disabled with no message; input has no `aria-invalid`/description.
- EXPECTED RESULT: Inline hint "Nhập danh xưng (1–20 ký tự)".
- EVIDENCE: logs/session-notes.md (character creation entries)

---

## QA-064 — Import errors are generic and give no reason

- CATEGORY: UX / Save management
- SEVERITY: Low
- PRIORITY: P3
- STEPS TO REPRODUCE: Import save-fixtures FIX-02, FIX-03, FIX-04, FIX-06, FIX-07, FIX-08, FIX-10.
- ACTUAL RESULT: Always "Tệp không phải bản lưu hợp lệ. Tiến trình hiện tại được giữ nguyên." — including for a well-formed save from a future schema version or with an over-long name.
- EXPECTED RESULT: Reason-specific messages (unsupported version, damaged file, invalid name…). The protective behaviour itself is correct.
- EVIDENCE: screenshots/SEC-S03-invalid-import-rejected.jpg; save-fixtures/
