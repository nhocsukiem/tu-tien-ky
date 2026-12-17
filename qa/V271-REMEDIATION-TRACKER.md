# V2.7.1 QA remediation tracker

Source: independent v2.7.0 black box report dated 2026-12-17. Original screenshots are in `qa/evidence/independent-v270/evidence/` (the tester's `eNN` IDs). “Reported” means the tester reproduced it on Production; “local” means this working tree was exercised. Statuses below are deliberately provisional until the full browser and Production gates pass.

| ID | Reproduction | Root cause / classification | Player impact | Decision and fix status | Regression and evidence |
|---|---|---|---|---|---|
| QA-001 | Reported; local preparation screen checked | Generic setup hid breakthrough context; UX defect | Hard to find progression | Added direct button and dedicated preparation details; local PASS | In-app screenshot vs e20; local DOM |
| QA-002 | Reported; Chromium/WebKit ready state PASS | Ready screen omitted odds and dose; UX defect | Blind risk decision | Added calculated odds, grade, dose and consequences; local PASS | Unit grade test; e21 vs `v271-remediation/breakthrough-ready-320.png` |
| QA-003 | Reported; source confirmed mixed denominators | Header is total realm, panel is sub-realm; missing labels | Confusing progress | Labelled total and per-step values; needs late-realm visual check | e23, e28; focused source check |
| QA-004 | Reported; source confirmed forced close | `render()` closed utility windows for pending events | Lost context and clicks | Removed forced close and pause clock under utilities; needs event browser replay | e11, e03 |
| QA-005 | Reported; source confirmed repeated click path | World actions accepted repeat click counts | Extra time and unintended choices | Ignore repeat clicks in one pointer sequence, including new event choices; browser replay pending | e16 |
| QA-006 | Reported; local unit reproduced path | Breakthrough and exit overwrote `S.paused` | Manual preference lost | Removed those assignments; PASS focused unit | `dev/v271-remediation.test.js`; e10, e24 |
| QA-007 | Reported; source confirmed stale display | Clock ran while garden was open | Wrong plant state and silent watering | Secondary-window pause prevents background maturation; explicit action redraw still needs browser check | e09 |
| QA-008 | Reported; source confirmed | `canAuto` only checked seclusion overlay | Lifespan lost while reading | Added utility pause and dialog start/stop coordination; browser timing check pending | e10, e24 |
| QA-009 | Reported; source confirmed | Header rounded to integer, panel showed decimals | Contradictory rate | Shared decimal formatter and blocked rate zero; late-realm visual check pending | e23, e25 |
| QA-010 | Reported; source confirmed | Seclusion journal used elapsed-month wording | One-month apparent discrepancy | Changed to calendar month format; browser check pending | e07, e08 |
| QA-011 | Reported; local PASS | Invalid input disabled Start without explanation | Hidden constraint | Added inline range and lifespan warning; PASS local browser | In-app DOM vs e05 |
| QA-012 | Reported; source confirmed | Null duration was labelled unlimited even with full stop | Contradictory stop state | Labelled full-condition run and synchronized checkbox; browser check pending | e04 |
| QA-013 | Reported | Continuation allowed at max progress | Lifespan waste | Added explicit no-gain warning; browser check pending | e36 |
| QA-014 | Reported; source confirmed | Attribute values contained duplicate labels; status text stale | Misleading stats | Removed duplicate prefixes and made status state-dependent; browser check pending | e13 |
| QA-015 | Reported; source confirmed | Hard-coded idle status sentence | Wrong status | Made sentence depend on death, bottleneck, pause and active play; browser check pending | e23, e25 |
| QA-016 | Reported on v2.7.0; current source shows `/80` in both views | Version drift or earlier presentation defect | Confusing resistance | No rule change; verify on current build | e29; `renderDanDao` and bag source |
| QA-017 | Reported; source confirmed capture listeners closed windows | Action result was easy to miss | Repeated navigation | Removed forced closure on gathering and alchemy; result consistency browser check pending | e12, e30 |
| QA-018 | Reported; source confirmed | Event chose then closed without result, focus could scroll page | Outcome hidden | Added paused result dialog and scroll-preserving focus; browser check pending | e03, e35 |
| QA-019 | Reported repetition; balance unverified | Context wording says seclusion outside it | Repetition and immersion loss | Corrected context text; frequency awaits simulation, no balance change | Report play log |
| QA-020 | Reported single outcome | Generic “increase” hid small reward | Misleading choice | Label small scale as slight gain; amount simulation pending | Report outcome |
| QA-021 | Reported | Several wording and time ranges inconsistent | Readability | Corrected cited event wording and batch month origin; remaining copy audit open | Report section 10 |
| QA-022 | Reported HTTP headers; raw header capture absent from ZIP | Vercel config lacked explicit hardening | Low security risk | Added CSP, frame, MIME, referrer and permissions headers; Production response PASS | Report section 8; `vercel.json`, `production-smoke.json` |
| QA-023 | Reported network/cookies; raw HAR absent from ZIP | Analytics script loaded unconditionally | Privacy choice absent | Default off, choice persisted, notice updated; Production network PASS | `dev/v271-remediation.test.js`, `production-smoke.json` |
| QA-024 | Reported missing recovery; overwrite was suspected | No export/import, unreadable replacement had confirmation | Potential progress loss | Added raw export, validated import and backup before replacement; unit and browser UI PASS | e27; `dev/v271-remediation.test.js`, `dev/v271-browser-acceptance.test.cjs` |
| QA-025 | Reported; source confirmed lowest-grade selection | Grade affects chance but could not be chosen | Lost strategic choice | Added grade selection and grade-specific consumption; unit and browser presentation PASS | e29; `dev/v271-remediation.test.js`, ready screenshot |
| QA-026 | Reported | Draft save was described as no save | Misleading storage state | Text now says no playable character; browser check pending | Report storage observation |
| QA-027 | Reported | Ownership recovery called `showMenu()` only | Extra navigation | Automatically resume playable save after reclaim; multi-tab check pending | e17 |
| QA-028 | Reported | Responsive nav overlap and text selection | Visual clutter | Hid duplicate world nav at tablet breakpoint, improved event modal and disabled button text selection; seven-width Chromium/WebKit layout PASS | e19, e22, e26; `dev/v271-browser-acceptance.test.cjs` |
| QA-029 | Suspected; source investigated | Event grants separate Tụ Linh Đan regardless of active recipe; intended reward, unclear wording | Looks like wrong item | Clarified “phụ phẩm”; no balance change | `events-v2.js`; report observation |
| QA-030 | Suspected; existing test covers draft persistence | Selection may have missed card; no confirmed defect | Portrait may appear unset | No behavior change; existing save compatibility test PASS, browser check open | `dev/save-manager.test.js` |

## Release gate

The final complete remediation run passed **304/304** tests, including the configured CSP browser smoke. Chromium and WebKit viewport acceptance passed at 320, 360, 375, 390, 412, 768 and 1366 px; the browser save recovery flow passed. Production response headers, consent network behavior and smoke tests passed after deployment; see `qa/evidence/v271-remediation/production-smoke.json`. The initial baseline suite passed 263/273; ten browser tests could not resolve the installed Playwright package until `NODE_PATH` pointed at the existing global install, so they were environment blocks rather than product failures.
