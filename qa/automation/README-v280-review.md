# V2.8.0 review automation

From the extracted archive root, use Node.js 20+ and Python 3. Playwright 1.65.2 with Chromium and WebKit is required for browser tests. The game itself has no Node dependency.

```text
cd qa/automation
npm install
npx playwright install chromium webkit
cd ../..
python -m http.server 8765 --bind 127.0.0.1
```

In a second terminal at the extracted archive root:

```text
node qa/automation/v280-review-save.cjs
node qa/automation/v280-review-goals.cjs
node qa/automation/v280-review-cap.cjs
node qa/automation/v280-time-boundary.cjs
node qa/automation/v280-persistence-matrix.cjs
node qa/automation/v280-final-phase-resume.cjs
node qa/automation/v280-history-ui.cjs
node qa/automation/v280-responsive.cjs
node qa/automation/v280-p2-flow.cjs
node qa/automation/v280-failure-recovery.cjs
node qa/automation/v280-import.cjs
node qa/automation/v280-save-conflict.cjs
node qa/automation/v280-balance-acceptance.cjs
node qa/automation/v280-v272-regression.cjs
node qa/automation/v280-accelerated-journey.cjs
```

The journey script is an unseeded accelerated UI run. It selects a favorable spiritual root through ordinary awakening rolls, which biases it toward a strong character. Its exit code is 0 only when all 24 required milestones pass without page/network errors. A nonzero exit with `INCOMPLETE` and a JSON record is evidence of unfinished acceptance, not a runtime PASS. The timer is accelerated only inside its fresh browser context; it does not write gameplay state, resources or outcomes.

`v280-*.cjs` scripts resolve the installed local Playwright package first. On a development machine with a global installation they can also use the Playwright package beside `node.exe`. The original V2.7.2 script is bundled for traceability; `v280-v272-regression.cjs` is the portable equivalent. All seven `qa/fixtures/v272-final/*.json` fixtures are sanitized test data. Run tests in fresh browser contexts; they do not use player profiles.

`python qa/automation/v280-build-review.py` rebuilds the archive, checks ZIP CRC and SHA-256 for every file, extracts it into a temporary directory, serves it over HTTP and runs a Chromium smoke test. Building the archive does not deploy the game.
