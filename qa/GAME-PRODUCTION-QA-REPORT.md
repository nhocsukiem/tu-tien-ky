# GAME PRODUCTION QA REPORT — Tu Tiên Ký

**Audit date:** 07 Dec 2026 (Asia/Bangkok)  
**Decision:** Local candidate **NO-GO**; observed public build **NO-GO** for further release acceptance. P7/P8 and unverified gates remain **BLOCKED**.  
**Evidence standard:** Results below describe this audit only. Earlier acceptance records are context, not rerun results.

## 1. Executive Summary

This is one combined audit with two evidence tracks. **White-box/local** tests a dirty V2.5.1 development tree at `E:/New folder/AAAAA/tu-tien-ky`. **Independent black-box/public** tests only the live URL `https://nhocsukiem.github.io/tu-tien-ky/`, observed as `v2.5`; its verdict is based only on browser-visible behavior and isolated browser storage, not local source or fixtures. These are different builds and findings are not assumed transferable unless reproduced in both.

**CONFIRMED BUG BUG-001:** two tabs can silently overwrite each other's saved progress. Reproduced 3/3 local and 2/2 public. The tab A cultivation gain disappears after tab B saves stale state. This is **Major / P0**, a release blocker under the requested no-data-loss gate. Local full Node/Playwright regression passed **212/212** and Phase 0 passed **219/219** after one outdated test assertion was corrected; their green status does not cover BUG-001. New local browser checks: **7 PASS, 1 FAIL** (BUG-001). Public browser suite: **6 PASS**, and independent two-tab case **1 FAIL**. Emulated touch and a sampled performance loop passed their limited assertions. Subsequent targeted Phase 4/5/6 and seeded Phase 7 E2E checks passed; the historical exact/strict golden runner finished 7 suites PASS, 1 FAIL, 1 NOT RUN.

The local tree still has unfinished P7/P8 acceptance, a dirty release input and an untracked runtime module. One 1,008-life seeded simulation and an asset-register audit were executed, but they do not certify final balance or image rights. **Confirmed product bugs: 1. Corrected test defects: 1 (T-01). Confirmed spacing defects: 0 in sampled views. Balance observations: 1 (B-01).** The release decision is NO-GO for the tested save behavior; remaining gates have their own BLOCKED status.

## 2. Build Information

| Field | White-box/local candidate | Independent public black-box |
|---|---|---|
| Target | `E:/New folder/AAAAA/tu-tien-ky` via `http://127.0.0.1:8765/index.html` | `https://nhocsukiem.github.io/tu-tien-ky/` |
| Identity | Branch `dev/v2.5.1-world-exploration`, HEAD `97eac6c0042f1b59dfb6159f53dcdc140468511e`; dirty tree | Browser badge `v2.5`; deployed commit unknown |
| Runtime label | `APP_VERSION="v2.5.0"`; HTML application name V2.5.0 | Browser-observed `v2.5` |
| Scope | V2.5.1 P7/P8 not complete; includes untracked `js/world-actions.js` | Existing public site; not assumed equivalent to local tree |
| Stack / host | Static HTML/CSS/JS, `localStorage`, Python local server | Static site on GitHub Pages over HTTPS |
| Date | 07 Dec 2026, Asia/Bangkok | 07 Dec 2026, Asia/Bangkok |

Version mismatch and dirty release input remain R-02/R-04. No deploy was performed.

## 3. Audit Scope

Read `README.md`, `dev/README.md`, `docs/gameplay/SAVE.md`, `docs/releases/V2.5.1-{PLAN,WORKING,ACCEPTANCE}.md`, `CHANGELOG.md`, the asset-rights report, and the existing test inventory. Actual modules found: character generation; cultivation, retreat, breakthrough, tribulation and Dao Co; expedition/events; inventory; garden/herbs; alchemy; world map/location/action registry; save manager; journals/settings. Runtime scripts: 27. Runtime image assets: 112 files under `img/`.

**Core loop:** roll a character → cultivate or explore/harvest → gain resources and events → prepare breakthrough → attempt progression or reincarnate → persist to `tutien_save_v2`.

**High-risk boundaries:** save validation/migration, pending event choice and reward, simultaneous auto-cultivation and manual action, location/action filtering, resource spending, end-of-life/rebirth, and version/asset deployment. The source of truth for rules is project gameplay documentation plus current implementation; when release-plan text describes unfinished work, it is not treated as implemented behavior.

## 4. Environment & Tools

Windows, Node 22.21.1, Python 3.14, local HTTP, agent-browser and Playwright **1.65.0** with installed Chromium headless. Dedicated browser sessions and isolated Playwright contexts avoided player profiles. Public tests used browser-visible data from the HTTPS URL; local tests also inspected project source and fixtures. Screenshots were visually inspected. Playwright is installed at `C:/Program Files/nodejs/node_modules/playwright`, Chromium at `C:/Users/ADMIN/AppData/Local/ms-playwright/chromium_headless_shell-1255`; `NODE_PATH` resolved the existing package without installing another dependency. Public network access, local server response and browser launch were verified by execution.

## 5. Execution Summary

| Suite / check | Current status | Evidence |
|---|---|---|
| Existing Node suite including Playwright | **212/212 PASS** | [TAP](evidence/automation-results/audit-node-full-playwright.tap) |
| Phase 0 first run → corrected full rerun | 217/219 (T-01), then **219/219 PASS** | [first](evidence/automation-results/audit-phase0-playwright.log), [retest](evidence/automation-results/audit-phase0-playwright-retest.log) |
| Runtime JS syntax | **27/27 PASS** | `node --check` over `js/*.js` |
| Earlier local exploratory checks | **11 PASS** | Screenshots in evidence index |
| Expanded local Playwright checks | **7 PASS, 1 FAIL** | [initial result](evidence/automation-results/release-audit-browser-initial.json), [corrupt-save isolated retest](evidence/automation-results/release-audit-corrupt-retest.log), [BUG-001 repeat](evidence/automation-results/release-audit-multitab-2.log) |
| Independent public Playwright suite | **6/6 PASS** after correcting diagnostic false positive | [final](evidence/public/logs/public-blackbox-audit.json), [initial](evidence/public/logs/public-blackbox-audit-initial.log) |
| Independent public two-tab regression | **0/1 PASS, 1 FAIL**; 2/2 reproductions | [first](evidence/public/logs/public-multitab-first.log), [repeat](evidence/public/logs/public-multitab.log) |
| Public touch and sampled performance | **1/1 PASS each** for their assertions | [touch](evidence/public/logs/public-touch.json), [performance](evidence/public/logs/public-perf.json) |
| Seeded balance simulation | **1,008 lifetimes executed**; observation only | [aggregates](evidence/gameplay/phase6-sim-aggregates.json) |
| Additional current-tree balance runs | **800 controlled endgame rows; 2,400 paired-policy rows / 4,800 lives executed** | [endgame](evidence/gameplay/audit-v242-endgame.cjs.json), [paired](evidence/gameplay/audit-v242-paired-sim.cjs.json); historical V2.4.2 policies, no clean comparator |
| Asset-register integrity | **112/112 registered, 0 missing** | [asset audit](evidence/automation-results/audit-asset-integrity.json) |
| Phase 4, 5, 6 targeted; Phase 7 E2E | **63/63, 17/17, 150/150 plus 3×17 stability and 1/1 zoom, 2/2 PASS** | [Phase 4](evidence/automation-results/audit-full-phase4-targeted.tap), [Phase 5](evidence/automation-results/audit-full-phase5-ui.tap), [Phase 6](evidence/automation-results/audit-full-phase6-targeted.tap), [Phase 7](evidence/automation-results/audit-full-phase7-e2e.tap) |
| Historical `run-all --exact --strict-source` | **7 suites PASS, 1 FAIL, 1 NOT RUN** | [runner](evidence/automation-results/audit-full-runall.log); old golden snapshot differs, Python browser unavailable in that runner |

The initial local diagnostic showed 6/8 because the corrupt-save case also captured a transient connection-refused console event; isolated replay passed and kept malformed JSON intact with Continue blocked. The first public diagnostic showed 5/6 because it treated intentionally empty `<img src>` placeholders as broken loaded images; the corrected test checks loaded `currentSrc` and passed 6/6. Both first runs remain in evidence. Suite totals overlap, so they are not added into a misleading grand total. All PASS labels refer to actually executed assertions; untested paths remain NOT RUN or BLOCKED.

## 6. Release Readiness Dashboard

| Gate | Local candidate | Observed public build | Basis |
|---|---|---|---|
| Functional/save integrity | **NO-GO** | **NO-GO** | BUG-001 loses an acknowledged cultivation gain |
| Gameplay/progression | BLOCKED | BLOCKED | Natural endgame and full event catalogue not replayed; local simulation uses synthetic resources |
| UI/UX/spacing | BLOCKED | BLOCKED | Sampled screens pass; full states/design review incomplete |
| Mobile | BLOCKED | BLOCKED | Chromium viewports/touch emulation, no physical device or iOS/Firefox |
| Visual assets | BLOCKED | BLOCKED | Local 112/112 register check; rights/animation quality not fully certified; public sampled only |
| Performance/stability | BLOCKED | BLOCKED | One cold/warm and 70-dialog loop, no long-device trend or throttled budget |
| Accessibility | BLOCKED | BLOCKED | Sampled focus/tap targets; no screen-reader/zoom/contrast audit |
| Security/privacy | BLOCKED | BLOCKED | Passive browser/header/source spot checks only |
| Deployment/release input | BLOCKED | NOT APPLICABLE | Local P7/P8 and dirty tree; public black-box cannot certify Git/deploy pipeline |
| Overall release acceptance | **NO-GO** | **NO-GO for observed build** | Confirmed progress loss; black-box cannot approve overall technical deployment |

Both requested 100-point product-quality rubrics remain **unscored** because several mandatory categories are untested; no score is awarded to unverified work.

## 7. Feature Coverage Matrix

| Feature / state | Runtime in this audit | Automated logic | Remaining coverage |
|---|---|---|---|
| New character, root roll | Yes, clean browser session | Existing suite | Input boundary, all roots, interrupted roll |
| Cultivation, choice event | Yes, early play | Existing suite | Long run, breakthrough/tribulation failure |
| World map/location/action | Yes, Cốc Tụ Linh; one action miss | Existing suite | Sơn Môn actions, event hit, pending reload |
| Save/reload/Continue | Happy path and malformed/future save recovery PASS; two-tab overwrite FAIL | Existing suite and added two-tab case | Historical migrations, device quota, BUG-001 fix |
| Garden | One starter seed planted: 2→1, plot persisted | Existing suite | Growth, harvest, full capacity, rebirth |
| Bag | Empty state opened | Existing suite | Item use, sort/filter, full inventory |
| Dan Dao | Panel opened; insufficient resources visible | Existing suite | Recipe execution, success/failure/explosion |
| Dao Co, breakthrough, tribulation | No runtime path | Existing suite | Full browser path |
| Rebirth/ascension | No runtime path | Existing suite | Natural and fixture journeys |
| Settings/journal | Public mobile opened; Escape focus return checked | Existing suite | Full keyboard, filters, theme, reduced effects |

## 8. Confirmed Bugs

### BUG-001 — Two active tabs silently overwrite saved character progress (CONFIRMED BUG)

**Severity:** Major. **Priority:** P0 release blocker. **Module/screen:** save/persistence, cultivation and garden; game page. **URL/build:** local `http://127.0.0.1:8765/index.html` on dirty V2.5.1 tree; independently `https://nhocsukiem.github.io/tu-tien-ky/` showing `v2.5`. **Browser/viewport:** Chromium headless, 1280×800. **Preconditions:** new character in a fresh isolated browser context; auto cultivation paused; two tabs on the same origin both load the character.

**Steps to reproduce:** (1) In tab A, create a character and save. (2) Open tab B and Continue, leaving its state stale. (3) In A, perform one-month cultivation; observe month 192→193 and qi 0→1.2 or 2.4, with save. (4) In B, perform quick herb harvest; observe herb 0→1 while B still has qi 0. (5) Open third tab and Continue. **Actual:** third tab has month 193, herb 1, **qi 0**; A's saved qi gain is lost without a conflict warning. **Expected:** both acknowledged actions survive, or stale-tab writes are rejected with a clear recovery path. **Basis:** user-visible persistence semantics and the master audit's explicit no-data-loss release gate. **Reproducibility:** 3/3 local (initial + two repeats), 2/2 public. **Player impact:** a player using multiple tabs can permanently lose progress. The affected duration depends on subsequent actions; no broader incidence is claimed.

**Evidence:** [local tab A](evidence/persistence/two-tabs-after-a-1280x800.png), [local tab B](evidence/persistence/two-tabs-after-b-1280x800.png), [local repeat log](evidence/automation-results/release-audit-multitab-2.log), [public tab A](evidence/public/desktop/public-tabs-after-a-1280x800.png), [public tab B](evidence/public/desktop/public-tabs-after-b-1280x800.png), [public repeat JSON](evidence/public/logs/public-multitab.json). No page exception or failed network request explained the loss. **CSS selector:** not applicable. **Suspected local root cause (white-box only):** `js/save-manager.js:63–67` writes the entire state with unconditional `localStorage.setItem`; `js/game.js:77` calls save on current `S`; no cross-tab conflict listener was found in the local source search. This is a hypothesis for remediation, not a black-box conclusion. **Suggested fix:** assign a save revision/session identity, detect stale writes or single-tab ownership, and provide a clear conflict/reload path; define merge rules for independent progress. **Acceptance:** A and B sequence above preserves both valid actions or visibly blocks stale B before overwriting, including after third-tab reload; add an automated two-tab regression and repeat on a frozen preview build.

An earlier malformed-save trial with a still-live page was discarded because page-hide rewrote the fixture. The later isolated malformed-save trials are valid and PASS; neither alters BUG-001.

## 9. Code-Verified Defects

BUG-001 has a plausible source-level cause described in Section 8; the observed loss, not source inspection alone, confirms the product bug. Static review also found HTML insertion sites in `js/bag.js`, `js/game.js`, `js/fx.js`, and `js/world-ui.js`; provenance and escaping were not fully traced, so no XSS defect is asserted.

### T-01 — Obsolete short-retreat presentation assertion (TEST DEFECT)

**Severity:** Minor for the test harness; **priority:** P1 because it made the release runner red; **release blocker:** yes until corrected. **Build/commit:** working V2.5.1 tree at `97eac6c0042f1b59dfb6159f53dcdc140468511e`; **environment:** Playwright 1.65.0 / Chromium 159 headless, 1440×900 and 360×740. **Preconditions:** fresh seeded Phase 0 character with reduced effects off. **Steps:** run `node dev/phase0.js` with the global Playwright `NODE_PATH`; in the `browser-ui` case, complete one-month cultivation then click `#bYear`. **Actual:** time rose from month 193 to 205 and cultivation from 1.2 to 15.6; the short retreat showed an inline journal/activity summary while `#fxres` remained hidden. The old test waited six seconds for `#fxres` and failed on both viewports. **Expected/source:** `js/activity-cards.js` uses inline feedback for a retreat that has not filled the cultivation bar; the browser test must assert the actual time, cultivation and summary, and reserve image assertions for actions that open result cards. **Reproducibility:** 2/2 original failures, 2/2 diagnostic repetitions; 2/2 targeted retest and 219/219 full Phase 0 retest after the assertion update. **Player impact:** none established; the issue was a false red test. **Evidence:** [first run](evidence/automation-results/audit-phase0-playwright.log), [diagnostic](evidence/automation-results/audit-phase0-ui-diagnostic.log), [targeted retest](evidence/automation-results/audit-phase0-ui-retest.log). **Affected test:** `dev/phase0-browser-node.cjs:43–64`. **Fix:** assert month and cultivation increase, journal summary and no result modal for this short retreat; retain the result-image checks for expedition, harvest and alchemy. **Retest criterion:** both UI viewports and the full 219-case runner pass without hiding initial failures.

## 10. UI/UX Audit

The sampled world map and location screens show a clear hierarchy, location-specific art, explicit action cost and chance, and actionable feedback after an action miss. The mobile location screen fits three actions within the first viewport. Character creation exposes name, gender option, root chance, constitution, and cultivation factor. The sampled garden and alchemy dialogs expose named controls. These are qualitative observations from the included screenshots, not retention or usability-study results.

## 11. Spacing & Whitespace Audit

No measured excessive whitespace issue was confirmed in sampled local desktop/mobile views or the public world panel at 1440×900 and 390×844. Public map/detail dimensions and child gaps are reported in Section 33. The mobile local location screen has background below its content because the viewport is taller than the panel; this does not block actions and is not counted as a defect. Full-screen and all-state spacing audits remain open.

| Screen | Component | Selector | Viewport | Current size | Empty space | Cause | Adjustment | Evidence | Priority |
|---|---|---|---|---|---|---|---|---|---|
| Sampled screens | — | — | Desktop/mobile | Not fully measured | No issue confirmed | — | — | Screenshots below | — |

## 12. Screen-by-Screen Review

| Screen | Purpose / checked states | Desktop evidence | Mobile evidence | Assessment / limits |
|---|---|---|---|---|
| Entry / character | Clean start, root rolled; Continue absent before valid play | [entry](evidence/desktop/start-new-1280x720.png), [rolled](evidence/desktop/character-rolled-1280x720.png) | Not captured | Clear primary action; start handler was diagnosed once directly after browser click did not trigger while off-screen, so click-path acceptance remains open |
| Cultivation | New character, auto progression, paused state | [new play](evidence/desktop/cultivation-new-1280x720.png) | [mobile](evidence/mobile/cultivation-390x844.png) | Core cards readable; deeper states not reviewed |
| World map | Two location choices, breadcrumb | [desktop](evidence/desktop/world-map-1280x720.png) | [mobile](evidence/mobile/world-map-390x844.png) | No horizontal overflow measured; mobile image was captured after scroll |
| Cốc Tụ Linh | Three action buttons, miss feedback | [desktop](evidence/desktop/world-location-1280x720.png) | [mobile](evidence/mobile/world-location-390x844.png) | Location-specific art, cost/chance and feedback visible |
| Garden | Empty plots, seed selection, planting | Not captured | [mobile](evidence/mobile/garden-390x844.png) | Seed and plot state verified; harvest not tested |
| Bag | Empty state | Not captured | [mobile](evidence/mobile/bag-390x844.png) | Open/close verified; populated state not tested |
| Dan Dao | Recipe/default and insufficient resources | Not captured | [mobile](evidence/mobile/dan-dao-390x844.png) | Panel opened; brewing not tested |

The initial natural local journey did not reach Dao Co preparation, breakthrough, tribulation, populated bag, alchemy result, death/rebirth or ascension. The later seeded Phase 7 E2E did exercise Dao Co, alchemy, expedition, breakthrough and rebirth in controlled states; it did not inspect all visual variants or reach ascension. The separate public track opened settings, journal, retreat and exploration feedback; see Section 33. No measurements for unreviewed screens are invented.

## 13. Responsive & Mobile Audit

Local world/garden Chromium checks at 320×568, 768×1024 and 1920×1080 found no horizontal overflow in those screens. Public cultivation was checked at **11 widths/viewports** from 320×568 through 1920×1080 with no horizontal overflow in that state. Public 390×844 portrait and 844×390 landscape used `hasTouch=true,isMobile=true`; start/choice worked and no overflow was found. Public mobile bag, garden, alchemy, settings and journal were opened. This does not prove every game screen at every width. Physical touch, iOS Safari, Firefox, zoom and slow-device behavior remain NOT RUN. [Local mobile screenshot](evidence/mobile/world-location-320x568.png), [public touch log](evidence/public/logs/public-touch.json).

## 14. Image, GIF & Animation Audit

The local `dev/phase7-asset-audit.py` check found **112 actual files = 112 registered files**, no missing/unregistered/size mismatch, totaling 7,598,628 bytes; two GIFs exceed 500 KB. [JSON](evidence/automation-results/audit-asset-integrity.json). The older asset register labels 97 redistribution-rights entries unverified while the newer rights report/register records owner attestation; this is a document reconciliation question, **not proof of 97 unlicensed assets**. Public tested loaded images returned no broken `currentSrc`; intentionally empty image placeholders were excluded after an initial diagnostic false positive. Selected visuals and retreat/exploration feedback were inspected, but all animation frames, reduced-motion behavior and legal rights were not independently certified.

## 15. Gameplay & Progression Audit

One Cốc action miss advanced game time from month 233 to 236, cost zero stone, left `ee.pending=null`, and persisted month 236; this matches the documented three-month world action cost. A garden seed use changed starter seeds from two to one and wrote the new plot to storage. Cultivation advanced and a choice event was resolved. The continuation's Phase 7 Playwright E2E exercised Dao Co preparation, alchemy, expedition, breakthrough, save/reload, death and rebirth with controlled state and RNG (2/2 PASS). This verifies those paths under its fixture, not an unassisted natural full-life playthrough. Balance distributions are in Section 19.

## 16. Event & World Integrity

The world map exposed two locations; Cốc exposed exactly three action controls. A selected action miss left no pending event. The full Node suite includes event filtering, pending context, reward-once, registry and Playwright world tests; all 212 cases passed. Individual browser hit/choice/reload and both locations are covered by project tests, while the complete event catalog was not manually replayed here. `docs/releases/V2.5.1-PLAN.md` states P7 content decisions remain open; that is a release requirement gap, not an implementation defect.

## 17. Save & Migration Audit

Same-profile local reload retained month 236 and `location:coctu`; planting persisted the plot and seed decrement. Public world selection cost zero months and survived reload/Continue at 390 px. Isolated local and public malformed JSON remained intact and blocked Continue. Local future-schema save remained intact and blocked Continue. A forced local `localStorage` write failure displayed “Chưa thể lưu”. **BUG-001 fails concurrent-tab integrity** in both builds. Migration from every historical schema, quota exhaustion on actual devices, interrupted reward idempotence and conflict recovery remain NOT RUN. Never treat the happy-path and malformed-save PASS results as a save-integrity GO.

## 18. State & Race Condition Audit

Local 100 consecutive manual cultivation clicks with random event timers suppressed retained finite game state and persisted values: month 192→292, qi 120, about 7.856 s. This is a synthetic stress check, not natural play or event concurrency. The two-tab stale-write race is **FAIL (BUG-001)**. Pending-event double reward, simultaneous auto/manual action, background-tab timer drift and rapid modal close/reopen still need isolated tests.

## 19. Game Balance & Simulation

`PHASE6_REPS=21 node dev/phase6-sim.cjs` executed **1,008 seeded lifetimes**, base seed 893120, four root classes, six policies, normal/tight lifespan and legacy-bonus variants; 735 reached realm 3 and 273 ended prematurely. [Raw output](evidence/gameplay/phase6-sim-1008.json), [aggregates](evidence/gameplay/phase6-sim-aggregates.json), [runner log](evidence/automation-results/audit-phase6-sim-1008.log).

**B-01 — BALANCE OBSERVATION:** with the fixture's initial 50 stones and 90 herbs and suppressed random event timers, realm-3 reach was 76/252 for `nguy`, 198/252 `chan`, 221/252 `bien-di`, 240/252 `thien`. This disparity warrants comparison with approved design targets; roots may intentionally differ. The fixture is heavily resourced and stops at realm 3 or death, so these are **not** natural-player progression, retention, endgame or economy estimates. No balance defect or tuning change is asserted.

**Continuation:** the V2.4.2 controlled endgame tool was executed against this dirty V2.5.1 tree with 100 seeds per root and forage/garden route, producing 800 rows. Its simulated alchemy success rates ranged from 49.32% to 64.64% across the eight groups; garden seed invariants were true in all four garden groups. [Raw result](evidence/gameplay/audit-v242-endgame.cjs.json), [runner log](evidence/automation-results/audit-full-v242-endgame.cjs.log). This tool models controlled V2.4.2 policies on current code; it is comparative evidence, not natural-player endgame acceptance or an approved V2.5.1 target.

A second V2.4.2 paired-policy tool executed against this same current tree: 100 seeds for each of 24 root/policy groups, 2,400 paired rows / 4,800 simulated lives, duration 366.8 s. Group ascension rates ranged 0–23%; unweighted group mean 13.31%. [Full seeded output](evidence/gameplay/audit-v242-paired-sim.cjs.json), [runner log](evidence/automation-results/audit-full-v242-paired-sim.cjs.log). It lacks a clean V2.4.1 comparator in this run and uses historical policies, so it cannot certify V2.5.1 balancing or demonstrate a regression by itself.

## 20. Performance & Stability

On the public build in one headless Chromium 390×844 run, cold navigation load was 708.5 ms with 70 resource entries and 1,664,717 transferred bytes; warm load 139.1 ms with 0 transferred bytes from browser cache. A loop of 50 world round trips plus 20 bag open/close cycles took 9.342 s; DOM nodes 629→662 (+5.2%); no captured page errors, HTTP errors or failed requests. [Measurement](evidence/public/logs/public-perf.json). This is one environment/sample, not a declared performance budget. The reported heap was rounded to 10 MB and is insufficient to rule out leaks. No CPU/network throttling, frame-time profile, physical device or hours-long soak was run.

## 21. Accessibility

Public 390 px sampled visible buttons had no measured touch target below 44×44 px. Escape closed Settings and Journal and returned focus to their opener (`settingsControl`, `expandJournal`). Existing browser snapshots exposed sampled accessible names and roles. This supports only a limited PASS for those interactions. Full keyboard traversal, screen reader, contrast, reduced motion and 200%/400% zoom remain NOT RUN.

## 22. Security & Privacy

The game stores progress in `localStorage`; offline save editing is an architectural limit without evidence of competitive or monetary stakes. Local static spot search found `innerHTML` sites but no `eval(` or `new Function` hit in runtime JS; input provenance/sanitization was not fully traced. In the separate public black-box check, HTTPS and HSTS were observed; no CSP appeared in the captured passive HEAD headers, which alone does not prove its absence on every response. Browser storage contains game progress in an isolated test profile; no account or personal-data flow was exercised. No dependency, threat-model or privacy-policy certification is claimed.

## 23. Deployment Readiness

The public URL returned HTTPS 200 from GitHub Pages with HSTS `max-age=31556952` and cache control `max-age=600` in a passive HEAD check. [Headers](evidence/public/logs/public-headers.json). Public browser requests in the sampled journey had no HTTP or request failures. This verifies availability during the audit, not the deployment process. Local `index.html` and assets served over Python HTTP; all 27 runtime JS syntax checks passed. The local V2.5.1 tree is dirty and references untracked runtime `js/world-actions.js`, so HEAD alone is not a reproducible candidate. No deploy, tag, rollback or cache-expiry rehearsal occurred.

## 24. Automation & Regression Results

The existing project suites passed 212/212 and Phase 0 passed 219/219 after correcting T-01 in `dev/phase0-browser-node.cjs`. Five added QA-only Playwright scripts are retained under `qa/automation/`: `release-audit.cjs`, `public-blackbox-audit.cjs`, `public-multitab.cjs`, `public-touch.cjs`, `public-perf.cjs`; all five passed `node --check`. Their product-facing failure is BUG-001, not a harness exception. The original public empty-image and local transient-network diagnostic failures are preserved and explained in Section 5.

```powershell
cd 'E:\New folder\AAAAA\tu-tien-ky'
$env:NODE_PATH='C:\Program Files\nodejs\node_modules'
$env:QA_ROOT=(Get-Location).Path
node --test dev/*.test.js dev/*.test.cjs
node dev/phase0.js
node qa/automation/release-audit.cjs
node qa/automation/public-blackbox-audit.cjs
node qa/automation/public-multitab.cjs
node qa/automation/public-touch.cjs
node qa/automation/public-perf.cjs
```

The local script requires the local HTTP server at port 8765. Public scripts use isolated contexts and only the public URL. `public-multitab.cjs` intentionally exits nonzero while BUG-001 persists; this is the regression gate. No production source, CSS, schema or balance values were changed.

**Continuation after the request to run all phases:** project targeted runners executed Phase 4 **63/63 PASS** ([TAP](evidence/automation-results/audit-full-phase4-targeted.tap)), Phase 5 UI **17/17 PASS** ([TAP](evidence/automation-results/audit-full-phase5-ui.tap)), and Phase 6 targeted **150/150 main Node assertions**, three 17/17 stability reruns, and 200% effective zoom **1/1 PASS** ([TAP](evidence/automation-results/audit-full-phase6-targeted.tap)). The Phase 7 browser E2E reached breakthrough, save/reload, death and rebirth with seeded state/RNG: **2/2 PASS** ([TAP](evidence/automation-results/audit-full-phase7-e2e.tap)). These targeted suites overlap the pre-existing regression set and are not added to its 212 count. The Phase 7 journey uses controlled setup, so natural endgame remains unverified.

The separate historical `node dev/run-all.js --exact --strict-source` gate completed in 351 s: **7 suites PASS, 1 FAIL, 1 NOT RUN**. The old golden snapshot FAIL comprises 28 runtime files differing from the archived fingerprint, 132 exact same-seed differences and 79 second-seed differences beyond tolerance. Its browser step is NOT RUN because this legacy runner requires Python's `playwright` package; Node Playwright browser cases in the current suite did run. [Runner log](evidence/automation-results/audit-full-runall.log), [snapshot detail](evidence/automation-results/audit-full-runall-snapshot.txt), [browser availability detail](evidence/automation-results/audit-full-runall-browser.txt). The snapshot is a baseline compatibility finding, not silently rebaselined or reclassified as a proven new gameplay defect. The current 212-case and 219-case suites remain the more relevant V2.5.1 regression evidence; the golden needs an owner decision about intended compatibility.

## 25. Exploratory Testing Findings

Local natural path: create/roll/start → cultivate and resolve choice → Cốc world action → reload/Continue → garden plant → bag/alchemy open. Public independent path: clean start → first cultivation action → select world location and reload → mobile bag/garden/alchemy → settings and journal focus return → retreat (month 211→223, qi 22.4→36.8, inline feedback) → exploration (month 223→226, journal feedback). The scripted public first action required three clicks and 1.536 s in one automated run; this is **not** a human onboarding time. An offscreen browser-agent click that did not act until `scrollintoview` is treated as tool behavior, not a product bug. The public two-tab exploration then exposed BUG-001.

## 26. Requirement Gaps

- **R-01:** V2.5.1 P7 content decision and P8 final owner acceptance remain open.
- **R-02:** local runtime badge/application name still identify V2.5.0/v2.5 while work documents identify V2.5.1. Freeze intended candidate identity before release.
- **RQ-01:** define expected multi-tab policy: one active tab, revision conflict rejection, or field-aware merge. Any policy must prevent silent progress loss.
- **RQ-02:** reconcile the older asset register's unverified rights field with newer owner-attestation records and confirm the release sign-off source.
- **RQ-03:** approve target root-class progression distribution and performance budgets before balance/performance scoring.
- **RQ-04:** decide whether the old strict-source golden is intended to gate V2.5.1; if so, review the 28 changed files and 132/79 snapshot deltas before approving any new baseline. Do not overwrite golden merely to obtain PASS.

## 27. Technical Risks

- **R-03 (resolved):** global Playwright needed `NODE_PATH`; the installed package and browser launched, and full-suite browser cases passed.
- **R-04 (open):** dirty local tree and untracked runtime module prevent a reproducible HEAD-only release; source/Git/deploy/rights cannot be certified from public black-box evidence.
- **UR-01 (unverified):** physical devices, iOS Safari/Firefox, long-session memory, full accessibility and historical migration behavior may expose additional issues; no outcome is assigned.

## 28. Recommended Fix Plan

| Order | Work | Acceptance |
|---|---|---|
| **P0 / 1** | Fix BUG-001 with explicit stale-tab detection or ownership and recovery; add two-tab automated regression | Both actions preserved or stale action visibly rejected before save; third-tab reload has no silent loss on frozen preview |
| **P0 / 2** | Freeze V2.5.1 P7/P8 scope, candidate version and clean Git/release input | Owner sign-off, all required runtime files tracked, deploy preview matches candidate |
| **P0 / 3** | Re-run save/migration, pending reward, world/event and mobile critical matrices after fix | Evidence-backed PASS with no Critical/Major open bug |
| **P1 / 4** | Reconcile 112-file asset rights ledger and compare B-01 with design targets | Approved rights record and target balance distribution |
| **P1 / 5** | Profile real supported devices/browsers, accessibility and long sessions | Agreed budgets and acceptance checks met |

T-01 test harness correction is complete. No product fix was made in this audit.

## 29. Retest Plan

1. On a clean preview build, rerun BUG-001's A/B/third-tab sequence at least three times, including tab refresh, background/foreground and conflicting actions; assert explicit conflict handling and no lost resources.
2. Rerun 212-case Node/Playwright suite, 219-case Phase 0 and added `qa/automation` checks with preserved logs; compare first and fixed results.
3. Test malformed/future/historical saves, write failure, pending event/reward reload, double click, time/action cost and rebirth on isolated profiles. Never use a player's save.
4. Validate target viewports, touch, keyboard, screen reader, zoom and reduced motion on supported real browsers/devices; inspect all major screens and animation states.
5. Re-run seeded balance study after P7 freeze; publish seed, strategy, resources, percentiles and comparison against design targets. Profile long-session performance and asset cache on a deploy preview.
6. Verify release commit, assets/rights, version, deployment rollback and Product Owner P8 acceptance before a new GO decision.

## 30. Release Decision

**Local V2.5.1 development candidate: NO-GO. Observed public `v2.5` build: NO-GO for further release acceptance while BUG-001 persists.** This is an independent QA recommendation based on confirmed save loss. Public black-box evidence does not approve or reject source-control hygiene, licensing, migration internals or deployment configuration; those local gates remain BLOCKED. Green pre-existing suites do not negate the new failure. No release, commit or production change was made.

## 31. Known Limitations

One headless Chromium environment; no physical Android/iOS, Firefox/WebKit, screen reader, zoom, network/CPU throttling or long soak. Public source, Git commit, internal fixtures, license evidence and deployment controls were deliberately excluded from black-box conclusions. Public and local builds differ, so passing behaviors are not automatically transferred. Public timing is a one-run diagnostic. The simulation uses supplied resources and suppressed event timers. The 112-file asset check establishes register/file consistency only. Unexecuted tests are not marked PASS.

## 32. Evidence Index

All relative paths resolve from this report. Raw logs retain first failures and retests.

| Evidence | Observation |
|---|---|
| [Existing full Node TAP](evidence/automation-results/audit-node-full-playwright.tap), [Phase 0 first](evidence/automation-results/audit-phase0-playwright.log), [Phase 0 final](evidence/automation-results/audit-phase0-playwright-retest.log) | 212/212; first 217/219, then 219/219 |
| [Expanded local result](evidence/automation-results/release-audit-browser-initial.json), [corrupt retest](evidence/automation-results/release-audit-corrupt-retest.log), [multitab repeats](evidence/automation-results/release-audit-multitab-2.log) | 7 current PASS and BUG-001 FAIL |
| [Public suite](evidence/public/logs/public-blackbox-audit.json), [public initial](evidence/public/logs/public-blackbox-audit-initial.log) | 6/6 final; initial placeholder-image test defect |
| [Public multitab first](evidence/public/logs/public-multitab-first.json), [repeat](evidence/public/logs/public-multitab.json), [tab A](evidence/public/desktop/public-tabs-after-a-1280x800.png), [tab B](evidence/public/desktop/public-tabs-after-b-1280x800.png) | BUG-001 public reproduction 2/2 |
| [Local tab A](evidence/persistence/two-tabs-after-a-1280x800.png), [tab B](evidence/persistence/two-tabs-after-b-1280x800.png) | BUG-001 local visual state |
| [Local 320 px](evidence/mobile/world-location-320x568.png), [tablet](evidence/mobile/world-location-768x1024.png), [desktop](evidence/desktop/world-location-1920x1080.png) | Local responsive samples |
| [Public touch](evidence/public/logs/public-touch.json), [performance](evidence/public/logs/public-perf.json), [headers](evidence/public/logs/public-headers.json) | Touch, sampled runtime and passive HTTP evidence |
| [Public desktop spacing](evidence/public/logs/public-world-spacing-1440x900.json), [mobile spacing](evidence/public/logs/public-world-spacing-390x844.json) | Measured world panel dimensions |
| [Simulation raw](evidence/gameplay/phase6-sim-1008.json), [aggregate](evidence/gameplay/phase6-sim-aggregates.json), [asset integrity](evidence/automation-results/audit-asset-integrity.json) | 1,008 lives and 112-file register check |
| [Phase 4 TAP](evidence/automation-results/audit-full-phase4-targeted.tap), [Phase 5 TAP](evidence/automation-results/audit-full-phase5-ui.tap), [Phase 6 TAP](evidence/automation-results/audit-full-phase6-targeted.tap), [Phase 7 E2E TAP](evidence/automation-results/audit-full-phase7-e2e.tap) | Targeted progression, UI, stability/zoom and full-life fixture journey |
| [Controlled endgame](evidence/gameplay/audit-v242-endgame.cjs.json), [paired policies](evidence/gameplay/audit-v242-paired-sim.cjs.json) | Current-tree seeded simulations using historical V2.4.2 tools |
| [Legacy runner](evidence/automation-results/audit-full-runall.log), [snapshot](evidence/automation-results/audit-full-runall-snapshot.txt), [browser step](evidence/automation-results/audit-full-runall-browser.txt) | 7 PASS, 1 FAIL, 1 NOT RUN; exact baseline details |

### White-box Phase 00–19 completion

| Phase | Status | Basis / remaining work |
|---|---|---|
| 00 Discovery | IN PROGRESS | Docs/source/tests inventory; full rule matrix pending |
| 01 Environment | PASS | Playwright/Chromium/local HTTP actually launched |
| 02 First-time UX | IN PROGRESS | Natural path sampled; human usability not studied |
| 03 Core gameplay | IN PROGRESS | Phase 7 E2E to rebirth 2/2 PASS with seeded RNG/fixture; natural endgame pending |
| 04 Balance | IN PROGRESS | 1,008 seeded synthetic lives plus current endgame simulation; approved targets pending |
| 05 Event/world | IN PROGRESS | Sampled actions/registry; full catalogue pending |
| 06 State | FAIL | BUG-001 |
| 07 Save/migration | FAIL | BUG-001; historical migrations pending |
| 08 Race/timers | FAIL | Cross-tab stale save; other races pending |
| 09 UI/UX | IN PROGRESS | Sampled screens, no full state audit |
| 10 Visual assets | IN PROGRESS | 112/112 integrity; rights/animation review pending |
| 11 Responsive | IN PROGRESS | Three local sizes plus 200% effective zoom test PASS; no physical device |
| 12 Accessibility | IN PROGRESS | Sampled semantics/focus only |
| 13 Performance | IN PROGRESS | Public sample; local long run pending |
| 14 Recovery | IN PROGRESS | Corrupt/future/write failure pass; more paths pending |
| 15 Security | IN PROGRESS | Spot checks only |
| 16 Deployment | BLOCKED | Dirty candidate and P7/P8 |
| 17 Automation | FAIL | Existing suites green; two-tab regression red; legacy exact/strict snapshot FAIL and legacy Python browser NOT RUN |
| 18 Exploratory | IN PROGRESS | Selected natural paths |
| 19 Report/decision | PASS | Evidence-bounded NO-GO recorded |

**Completed phases: 2/20** (environment and report). This is a strict *phase acceptance* count, not the number of phases exercised; every phase has an executed or explicit blocked/not-run assessment. A phase FAIL reflects a verified product failure even if other checks in that phase passed.

## 33. Independent Public Black-Box Audit — Phase 00–16

**Boundary:** Only the public URL, on-screen behavior, browser storage/DOM, passive network headers and browser telemetry informed this track. Local code, Git, test fixtures and rights files did not inform its product verdict. Tested URL, date, browser and observed version are in Section 2. Reusable public-only scripts and their JSON/log output are in Sections 24 and 32.

| Public phase | Status | Direct observation and limit |
|---|---|---|
| 00 Discovery/baseline | PASS | HTTPS page loaded, badge `v2.5`, isolated new profile |
| 01 First-time experience | IN PROGRESS | Create/start/first cultivation action worked; three scripted clicks, 1.536 s in one run; no human study |
| 02 Functional gameplay | IN PROGRESS | Cultivation, retreat, exploration, garden/bag/alchemy entry; breakthrough/endgame NOT RUN |
| 03 UI/UX/spacing | IN PROGRESS | Sampled screens readable; measured world spacing below; full state audit NOT RUN |
| 04 Images/animation | IN PROGRESS | Sampled loaded images not broken; full GIF/reduced-motion review NOT RUN |
| 05 Responsive/mobile | IN PROGRESS | 11 cultivation viewports + portrait/landscape touch emulation; physical devices NOT RUN |
| 06 Save/load | **FAIL** | BUG-001; same-tab reload, location persistence and corrupt-save handling PASS |
| 07 Race/state | **FAIL** | BUG-001 cross-tab stale save; other races NOT RUN |
| 08 World/events | IN PROGRESS | Location select, retreat/exploration feedback; catalogue NOT RUN |
| 09 Experience/balance | IN PROGRESS | Early path only; no public long-play distribution |
| 10 Performance | IN PROGRESS | Cold/warm navigation and 70-dialog sample; long soak NOT RUN |
| 11 Accessibility | IN PROGRESS | Sampled 44 px targets and Escape focus return; screen reader NOT RUN |
| 12 Recovery | IN PROGRESS | Isolated corrupt JSON preserved and Continue blocked; broader errors NOT RUN |
| 13 Security/privacy | IN PROGRESS | HTTPS/HSTS visible; no full public-client security audit |
| 14 Playwright automation | **FAIL** | 6/6 public suite PASS, independent two-tab regression FAIL |
| 15 Exploratory | IN PROGRESS | Natural public path and responsive dialogs sampled |
| 16 Report | PASS | This separate track, evidence and NO-GO recommendation recorded |

**Public test coverage matrix:** clean start/first action PASS; 11-width cultivation overflow PASS; location persistence PASS; mobile bag/garden/alchemy opening PASS; malformed save PASS; console/network/loaded-image telemetry PASS; touch portrait/landscape PASS; sampled loop stability PASS; multi-tab persistence **FAIL**; natural breakthrough, death/rebirth, complete event catalogue, screen reader and real-device tests **NOT RUN**.

**Public screen review:** Entry and character creation: primary actions legible on [desktop](evidence/public/desktop/blackbox-entry-1440x900.png); mobile creation observed in touch run; human comprehension unverified. Cultivation: [desktop](evidence/public/desktop/blackbox-cultivation-1440x900.png) and [mobile](evidence/public/mobile/blackbox-cultivation-390x844.png) show readable cards and early feedback; long late-game density unverified. World map/location: [desktop](evidence/public/desktop/world-location-1440x900.png) and [mobile](evidence/public/mobile/blackbox-world-selected-390x844.png) show balanced map/detail panels, readable catalogue and no clipping; art/frame-by-frame quality unverified. Bag: [empty dialog](evidence/public/mobile/blackbox-bag-390x844.png) opens and closes; populated/overflow state unverified. Garden: [panel](evidence/public/mobile/blackbox-garden-390x844.png) opens and quick herb action works; full plot progression unverified. Alchemy: [mobile panel](evidence/public/mobile/blackbox-alchemy-390x844.png) opens and scrolls; brewing/result unverified. [Settings](evidence/public/mobile/settings-390x844.png) and [Journal](evidence/public/mobile/journal-390x844.png): Escape closes and focus returns; advanced controls unverified. [Retreat](evidence/public/mobile/retreat-result-390x844.png)/[exploration](evidence/public/mobile/explore-result-390x844.png): inline/journal feedback observed; rare events and animations unverified. Breakthrough, tribulation, death, rebirth and ascension were not reached. For each sampled screen, visual hierarchy and information density appeared usable at captured sizes; complete usability and animation quality need the missing states/devices. Individual bug screenshots are linked in Section 8.

**Measured spacing table:**

| Screen | Component | Selector | Viewport | Current dimensions | Empty space | CSS cause | Suggested adjustment | Evidence | Priority |
|---|---|---|---|---|---|---|---|---|---|
| World | Map / detail | `.world-map-panel` / `.world-side` | 1440×900 | 620×540 / 584×540 px | Detail children 170+354 px with 16 px gap fill 540 px | No excess measured | None confirmed | [JSON](evidence/public/logs/public-world-spacing-1440x900.json) | — |
| World | Map / detail | `.world-map-panel` / `.world-side` | 390×844 | 353×332 / 353×476 px | Detail children 156+309 px with 10 px gap fill ~475 px | No excess measured | None confirmed | [JSON](evidence/public/logs/public-world-spacing-390x844.json) | — |

No measured spacing bug warrants an annotated defect screenshot. The first-time timing is script speed, not a user metric. The public timing, memory and responsive results are one Chromium environment. The URL's presence proves an existing deployment, not its commit, pipeline, legal rights or operational readiness.

**Public recommendation:** Functional readiness **NO-GO** and save readiness **NO-GO** due BUG-001; UI/UX, mobile, visual quality and performance readiness **BLOCKED** pending full coverage; observed-build release acceptance **NO-GO**. Product quality score remains unscored/100 under the second brief's category weights because untested categories cannot receive points. The black-box audit does not claim an overall Technical or Production release approval.
