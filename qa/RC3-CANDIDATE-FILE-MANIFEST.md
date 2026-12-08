# V2.5.1 RC3 candidate file manifest — proposed

Source checkout: `dev/v2.5.1-world-exploration` at `70ce8b8c3f0b4cc6a4de88a3eec3bbdcd472cdc5`. Product Owner approved this scope of **48 unique existing files** for candidate preparation. It is not staged, committed, pushed or frozen. The WIP commit already contains the first three groups below. No runtime file has changed in the working tree during this RC1.1–RC3.2 continuation.

| Group | Exact paths |
|---|---|
| Runtime (5) | `index.html`, `css/field-guide.css`, `css/world.css`, `js/game.js`, `js/layout.js` |
| Existing regression tests (11) | `dev/phase0-browser.py`, `dev/phase0.js`, `dev/phase5-ui.test.cjs`, `dev/phase6-zoom.test.cjs`, `dev/phase7-e2e.test.cjs`, `dev/responsive-v221.py`, `dev/save.test.js`, `dev/v251-world-exploration.browser.test.cjs`, `dev/world-p9.browser.test.cjs`, `dev/world-ui.browser.test.cjs`, `dev/world-ui.test.js` |
| Existing reproducible QA (15) | `qa/automation/p91-golden-analysis.cjs`, `qa/automation/production-node-regression.cjs`, `qa/automation/single-writer.cjs`, `qa/automation/rc1-classification.cjs`, `qa/automation/rc2-accessibility.cjs`, `qa/automation/rc2-browser-matrix.cjs`, `qa/automation/rc2-hidden-layout.cjs`, `qa/automation/rc2-late-fixtures.cjs`, `qa/automation/rc2-layout-audit.cjs`, `qa/automation/rc2-natural-play.cjs`, `qa/automation/rc2-no-locks.cjs`, `qa/automation/rc2-throttle.cjs`, `qa/automation/rc2-visibility.cjs`, `qa/automation/rc3-asset-paths.cjs`, `qa/automation/p71-soak.cjs` |
| RC1.1–RC3 reproducible QA (8) | `qa/automation/rc11-event-origin.cjs`, `qa/automation/rc11-source-origin.cjs`, `qa/automation/rc11-golden-resolution.cjs`, `qa/automation/rc12-golden-v251.cjs`, `qa/automation/rc3-evidence-manifest.cjs`, `qa/automation/rc3-http-server.py`, `qa/fixtures/v251-golden-event.js`, `qa/golden/v2.5.1/draft-rules.json` |
| Documentation and small manifests (9) | `PRODUCTION-HARDENING-PLAN.md`, `docs/releases/V2.5.1-RC-RELEASE-NOTES.md`, `qa/GAME-PRODUCTION-ACCEPTANCE-REPORT.md`, `qa/RC1.1-GOLDEN-RESOLUTION.md`, `qa/RC1.1-GOLDEN-RESOLUTION.csv`, `qa/RC1.1-SOURCE-REVIEW.csv`, `qa/RC3-FINAL-REGRESSION-SUMMARY.md`, `qa/RC3-CANDIDATE-FILE-MANIFEST.md`, `qa/RC3-EVIDENCE-MANIFEST.json` |

Historical `dev/golden/` V2.3.1 files are retained at their existing Git versions. The draft V2.5.1 rules are expressly not a frozen balance baseline.

Exclude `qa/evidence/production-acceptance/`, ZIP archives, `dev/_debug_neg.js`, `dev/phase0-mutation-*`, old capture/probe scripts, local agent configuration and credentials. The raw evidence ZIP is outside the repository at `E:\New folder\AAAAA\tu-tien-ky-rc3-raw-70ce8b8-20261208-v1.zip`; its SHA-256 and verified 212 entries are indexed by the evidence manifest. The 53 missing historical paths remain missing and are not represented by that ZIP. No bulk staging command has been run.

## RC3.4 candidate update — 2026-12-08

Product Owner approved exactly the 48 paths above. `qa/golden/v2.5.1/draft-rules.json` is the frozen V2.5.1 baseline at its existing approved path; no path was added. Runtime and V2.3.1 golden files remain unchanged from WIP `70ce8b8`. The external archive v2 contains 225 verified raw evidence entries; archive v1 is retained. The 53 missing historical originals remain missing. Only these 48 paths are eligible for staging.

Final RC3 candidate commit: `21861c7f58e111b7423a9e788dff86416c250824`. Vercel's immutable Preview deployment `GqdnCg4TNHTs8kCrzqZqtZPUSyJf` points to this SHA. Later documentation-only checkpoint commits on the same dev branch do not alter the 48-file candidate scope or the deployed candidate SHA. See the latest acceptance report for RC4's partial status.

RC4 final checkpoint: the 48-file candidate remains immutable at `21861c7f58e111b7423a9e788dff86416c250824`. Only existing approved documentation, QA automation and evidence manifest paths changed after it. Fresh RC4 raw evidence is outside Git in archive v3; it did not add candidate files. RC4 technical GO is limited to the specified Preview tests. RC5 and Production remain unopened.

RC5 checkpoint: the same 48-file candidate and immutable Preview remain at SHA `21861c7f58e111b7423a9e788dff86416c250824`. The RC5 checkpoint edits only four already approved tracked paths: this manifest, `qa/GAME-PRODUCTION-ACCEPTANCE-REPORT.md`, `docs/releases/V2.5.1-RC-RELEASE-NOTES.md`, `qa/RC3-EVIDENCE-MANIFEST.json`, plus the existing approved generator `qa/automation/rc3-evidence-manifest.cjs` (five paths total). Raw RC5 accessibility evidence and reproducible scripts are in external ZIP v4, not Git. No runtime, asset, Golden, gameplay or balance change is included. Physical devices and actual screen reader remain outside completed scope; see latest acceptance report. Production remains NO-GO.
