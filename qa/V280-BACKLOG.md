# V2.8.0 backlog (documentation only)

These items are outside V2.7.2 and were not used to change its gameplay balance.

| Area | Evidence and next step |
|---|---|
| Event pacing and wording | Independent QA kept QA-019–021 partially fixed. Review event timing, realm-specific copy and exact reward wording with a broader balance pass. |
| Long-term progression | Compare high-realm progression, alchemy and garden pacing using disposable saves and representative play sessions before changing rules. |
| CSP style hardening | `style-src 'unsafe-inline'` remains in `vercel.json`. Inventory dynamic style usage and test removal across all screens before tightening it. |
| Platform CORS | Vercel serves public static files with `Access-Control-Allow-Origin: *`; no credentialed data exposure was demonstrated. Confirm platform behavior and whether a narrower policy is useful. |
| Historical UI polish | Independent QA still lists several low-impact wording and layout findings as partial or not retested; use `qa/V272-FINAL-QA-001-083.csv` to prioritize only reproducible cases. |

No V2.8.0 feature or balance change was implemented in this release.
