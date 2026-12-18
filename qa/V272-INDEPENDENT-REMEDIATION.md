# V2.7.2 independent QA remediation (candidate worktree)

Source: `qa/evidence/independent-v272/`, including detailed bug reports, SEC-001–006, test matrix, screenshots, logs, and save fixtures. The independent NO-GO applies to the earlier staging build. This report distinguishes current local verification from that decision.

Before/after evidence: the original consent dialog is `qa/evidence/independent-v272/screenshots/QA-046-consent-dialog-no-reject-1280.jpg`; the current two-choice dialog is `qa/evidence/v272-remediation/chromium-consent-light.png`. The original seclusion stall is `qa/evidence/independent-v272/screenshots/QA-047-seclusion-stalled-at-bottleneck-1.jpg`; the current paused, actionable state is `qa/evidence/v272-remediation/chromium-condition-stopped.png`.

## Root causes and changes

- **QA-047 / SEC-002:** At Trúc Cơ's 960/960 sub-realm cap, `cult()` returned without advancing the month, because its target was the sub-realm cap. `seclusionTick()` checked the much larger full-realm `need()` and called `cult()` again every interval. The interval rendered and saved even without a change. Now the tick pauses at the minor bottleneck, explains how to exit and prepare a one-month breakthrough, and prevents continuing the stopped session. It also saves only when state actually changes. No breakthrough is bypassed. Existing major-realm preparation and pill requirements remain in force.
- **Major-realm rule:** `dev/seclusion.test.js` confirms that indefinite seclusion at a full major-realm cap intentionally continues advancing time without tu vi until voluntary exit or a selected stop condition. This remains intact, with explicit lifespan text in the UI. Refinement and death methods also retain their distinct costs. The Trúc Cơ sub-realm loop was different: it advanced neither time nor tu vi while still rewriting the save.
- **QA-046 / SEC-001 / QA-048:** The prior consent UI exposed only acceptance. The first-run dialog now has Vietnamese acceptance and rejection actions. Both choices persist; rejection does not load GA. The background is inert while consent is open, focus cycles within its actions, and the one-time awakening cannot receive keyboard focus behind it. Settings continue to allow withdrawal and deletion of current-domain GA cookies. The label no longer calls GA fully anonymous.
- **QA-050:** Quick gathering advanced the game clock but did not redraw the already-open garden. The action now calls `drawGarden()` after rendering.
- **QA-051/052/054/056/057/062/063/064:** Targeted wording, presentation, portrait, validation and import feedback changes are listed in the resolution matrix.

## Executed evidence

- Complete `dev/*.test.js` and `dev/*.test.cjs` regression: **313/313 PASS**, 0 FAIL, 0 skipped; `qa/evidence/v272-remediation/full-node-final.tap`. This includes focused 960/960 reproduction, save quietness, reload, death share, old save fixtures, and existing gameplay tests.
- `qa/automation/v272-blocker-regression.cjs`: Chromium and WebKit, two reported duration modes each. All 4 cases stopped at 960/960, showed the stop reason, kept save revision 2→2 during 1.3 seconds, and restored the paused state after refresh. This used a **disposable fixture at 959/960**, not natural late-game play. See `qa/evidence/v272-remediation/blocker-results.json` and four after screenshots.
- `qa/automation/v272-consent.cjs`: Chromium and WebKit clean contexts, decline, reload, accept, cookie withdrawal. GA script requests: 0 through decline/reload, 1 after acceptance. See `qa/evidence/v272-remediation/consent-results.json`. A real GA collection endpoint was stubbed in this local browser run, so actual third-party collection after acceptance must be checked on staging.
- `qa/automation/v272-browser.cjs`: six local Chromium/WebKit cases passed (two planted plots maturing inside the open garden after quick gathering, missing pill, major breakthrough preparation and successful attempt with fixture controlled random). The garden check reads visible dialog state and DOM content in WebKit because its `innerText` returned empty for that subtree despite the dialog being open.
- `qa/automation/v272-event-regression.cjs`: Chromium/WebKit, controlled legacy seclusion event, explicit continue and history retained after reload.
- `qa/automation/v272-safety-ui.cjs`: Chromium/WebKit, whitespace name feedback, escaped save journal marker, inert background for journal/settings, visual switch state, exploration risk text and neutral portrait consistency.
- `qa/automation/v272-methods.cjs`: all four seclusion methods in Chromium and WebKit at 390×844, eight fixture-based cases passed. Normal, pill, refinement and death seclusion each advanced one month; pill use and lifespan costs followed the selected method. See `qa/evidence/v272-remediation/methods-results.json`.
- `qa/automation/v272-responsive.cjs`: Chromium and WebKit at 320×568, 360×640, 390×844, 768×1024 and 1366×768, ten local cases passed. See `qa/evidence/v272-remediation/responsive-results.json`. These are desktop browser viewports, not physical devices.

## Security and privacy review

| Finding | Assessment on current worktree |
|---|---|
| SEC-001 | Local and staging consent choice repaired; fresh staging browser contexts showed 0 GA requests/cookies before choice and after decline/reload, 2 requests and 2 cookies after acceptance, and 0 cookies after withdrawal. |
| SEC-002 | Local and staging browser reproduction repaired; longer natural-play soak pending. |
| SEC-003 | The fixed ACAO header was removed from `vercel.json`, but the deployed staging HTML still responds with `Access-Control-Allow-Origin: *`. Its source is not yet identified. No exploitable cross-origin issue was demonstrated for static HTML. |
| SEC-004 | `style-src 'unsafe-inline'` remains. The page and dynamic UI use inline styles; removing it without migrating those styles would break rendering. `script-src` remains restricted to self and Google Tag Manager. This is a hardening recommendation, not a demonstrated exploit. |
| SEC-005 | Editable local saves are an expected single-player limitation. Imported saves are validated and dangerous keys stripped; no backend or anti-cheat system added. |
| SEC-006 | Controlled HTML marker in a valid local save's journal rendered as literal text, with no image element or executed marker, in Chromium/WebKit. The external QA's rejected FIX-06 alone does not prove all accepted journal/history fields safe. Achievement and historical text paths still need separate import tests. |

The application has no local `package.json`; there is no application dependency tree to audit with npm. The project QA runner uses an installed Playwright package. No secret or complete-security claim is made here. Live staging returned HTTP 200 over HTTPS, HSTS, CSP, X-Frame-Options and nosniff. Production bundle content and exhaustive third-party traffic were not audited.

## Staging verification

Git commit `d387027626fb5cf22e2f0165122672fde7c6d1e8` was pushed to `codex/v272-omega`. Vercel built it as a ready preview deployment `dpl_ERyy42mA8zp22HJy7TvRiqiRrkai`; only `tu-tien-ky-omega.vercel.app` was assigned to that preview. Fresh Chromium staging contexts at 390×844 verified both consent decisions, no GA before acceptance, persistence after rejection, cookie deletion on withdrawal, gameplay enabled, and V2.7.2 metadata. A disposable 959/960 save reached the 960/960 minor bottleneck at month 1047; revision stayed 2→2 over 1.3 seconds, reload restored the paused explanation, and minor preparation completed in one month with stageCleared 1. Light and dark theme selection both worked with no page exceptions. These are fixture-based staging checks. Production alias `tham-uyen.vercel.app` still targeted deployment `dpl_6LHTSzkbr5sdZdY7Uy6yyoRTni9J` after staging verification.

## Remaining gates

The matrix records partial verification for QA-053, QA-057, QA-060 and QA-061, with other UI and security paths still unverified. Natural gameplay through repeated breakthrough failure, death, reincarnation, achievements and sharing; all imported-save text paths; multiple-tab browser ownership on staging; longer soak; and the origin of the wildcard ACAO header remain. The technical decision is **ready for independent staging retest, NO-GO for Production**. Independent acceptance has not occurred.
