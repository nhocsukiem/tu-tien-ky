# V2.5.1 RC1.1 — Golden resolution

Source candidate: `70ce8b8c3f0b4cc6a4de88a3eec3bbdcd472cdc5` on `dev/v2.5.1-world-exploration`. The V2.3.1 golden files remain unchanged.

The [row-level resolution](RC1.1-GOLDEN-RESOLUTION.csv) records historical expected, current actual, root cause, introducing commit, design evidence, player impact, classification and verification for all 39 unique exact differences. The [source review](RC1.1-SOURCE-REVIEW.csv) covers the 10 source files. These two small review tables are copied verbatim from the local raw evidence so the proposed candidate can be reviewed without its large evidence directory. Machine-readable detail is in [resolution.json](evidence/production-acceptance/rc11-golden/resolution.json).

| Group | Rows | Finding |
|---|---:|---|
| Protected source | 7 | All current function hashes were already present at `b4e6f20`, the strict snapshot introduction. The snapshot captured older functions. Historical gameplay changes include demon tracking, insight prerequisites, Dan Dao pills and journal metadata. |
| Event data | 14 | Current values match the independent V2.3.1 event catalog sourced from `320ce7c`. |
| Simple events | 4 | Current values match that catalog. |
| Passive events | 6 | Current values match that catalog. |
| Breakthrough realm 0/2 | 8 | Exact stochastic sample values are an obsolete metric. The probability deviations are within five combined standard errors and the corresponding failure count follows the sample. This does not approve a new balance target. |

The historical MD5 source manifest matched 0/28 files even at its own introduction commit `b4e6f20`; it is not a valid current source gate. [Protected-source origin](evidence/production-acceptance/rc1-golden/protected-source-origin.json) and [event origin](evidence/production-acceptance/rc1-golden/event-origin.json) provide Git-backed provenance. The 10-file review distinguishes historical fingerprint drift from behavioral coverage; `js/game.js` still requires final candidate regression and Product Owner scope review.

The [V2.5.1 golden rules](golden/v2.5.1/draft-rules.json) are a **verified draft, not a frozen baseline**. [Draft verification](evidence/production-acceptance/rc12-golden/verification.json) checked Git reproducible source fingerprints, Event Engine rules, breakthrough prerequisites, deterministic replay in both group orders, and two negative cases. No success-rate target or other balance expected value has been approved. Freeze remains **BLOCKED** until the Product Owner approves any new balance target and candidate scope.

## Concrete balance targets proposed for Product Owner review

The controlled breakthrough fixture has one ungraded pill, `boost=1`, zero legacy/hurt/toxicity/resistance, no special root, and valid insight at realms 4/6/8. `CHANCE[realm] + 0.1` yields the following **rule-derived** expectations. The [controlled probe](evidence/production-acceptance/rc3-balance-proposal-probe.json) matched all five within floating-point tolerance and confirmed `canBreak()`; these are proposals, not active golden expected values.

| Realm | Proposed chance | 1,200-trial sample acceptance at 5σ |
|---:|---:|---:|
| 0 | 80% | 74.2–85.8% |
| 2 | 60% | 52.9–67.1% |
| 4 | 50% | 42.8–57.2% |
| 6 | 40% | 32.9–47.1% |
| 8 | 30% | 23.4–36.6% |

The acceptance formula is `abs(observed − p) ≤ 5 × sqrt(p × (1 − p) / 1200)`. The direct `breakthroughChance` assertion is the stronger formula check; the sample band checks the RNG path without requiring exact seeded counts. The V2.4.2 approved rule invariants proposed for the same baseline are ordinary-event qi loss capped at `floor(120 × 12 × stableGain())`, Đạo Cơ bonus capped at 10%, 25% extra herb chance on quick harvest from realm 6, garden growth speed ×1.25, and breakthrough pill herb cost `3 + 2 × realm`.

For a **separate macro balance guardrail**, the approved [V2.4.2 acceptance](../docs/releases/V2.4.2-ACCEPTANCE.md) reports ascension rates across six fixed policies. Using its 800 lives per policy and a proposed margin of `3 × binomial standard error + 1 percentage point` gives these review bands. The original V2.4.2 simulation JSON is missing on this checkout, so these anchors are sourced from the approved report, not independently remeasured here.

| Policy | V2.4.2 anchor | Proposed V2.5.1 review band |
|---|---:|---:|
| Bế quan | 10.9% | 6.6–15.2% |
| Ngoại du | 12.3% | 7.8–16.8% |
| Đạo Cơ | 13.9% | 9.2–18.6% |
| Linh Điền | 11.1% | 6.8–15.4% |
| Đan Đạo | 12.9% | 8.3–17.5% |
| Kết hợp | 18.9% | 13.7–24.1% |

These macro bands require the same policy definitions and seed protocol, plus a fresh comparable simulation **after** Product Owner approval. They are not natural-gameplay targets and do not justify changing formulas or probabilities. The `balanceTargets` field remains `null`; the new values are only in `balanceTargetsProposal`.

## RC3.3 final resolution — 2026-12-08

Product Owner approved the five controlled breakthrough rates, the 1,200 attempts per realm with 5σ, the six macro guardrails above and the listed V2.4.2 invariants. This section supersedes the proposal status above. The separate [V2.5.1 rules](golden/v2.5.1/draft-rules.json) are now `FROZEN_V251_RC3`; the path is retained within the approved 48-file manifest. All V2.3.1 golden files remain unchanged.

| Realm | Approved expected | Success / 1,200 | Observed | z score |
|---:|---:|---:|---:|---:|
| 0 | 80% | 980 | 81.667% | 1.44 |
| 2 | 60% | 692 | 57.667% | 1.65 |
| 4 | 50% | 565 | 47.083% | 2.02 |
| 6 | 40% | 481 | 40.083% | 0.06 |
| 8 | 30% | 349 | 29.083% | 0.69 |

All five are within 5σ; direct fixture chance assertions also matched. [Frozen verification](evidence/production-acceptance/rc33-golden-frozen/verification.json) records 29 Git-derived source fingerprints, same-seed and reversed-order deterministic replay, negative wrong-chance and forced-success cases, and direct garden, pill-cost, Đạo Cơ and harvest-boundary assertions. The existing V2.4.2 invariant suite passed separately. The six-policy 4,800-life simulation and an independent exact replay matched rows, summary and protocol. Ascension rates were 10.875%, 12.25%, 13.875%, 11.125%, 12.875% and 18.875%, respectively, all inside the approved bands. These guardrails apply to the fixed simulation protocol; they do not establish natural late-game balance.
