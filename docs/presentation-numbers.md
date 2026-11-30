# Numbers for the final presentation

Every number the deck may use, with its value and the file or command it came from. All runs were on 30 November 2026, on José's laptop, by Claude Code (Claude Opus 5.5), in `prototype/matchwise` on branch `matchwise-build`. **If a number is not in this file, it has not been measured. Do not put it on a slide.**

## Accuracy of the rules

| Number | Value | Source |
|---|---|---|
| Answer key: rules agree with run 01's human verdicts | **11 of 12 before the fix**, 12 of 12 after | `pnpm answer-key`; [run 05, second run](../evidence-log/test-runs/run-05-ground-truth.md); [answer-key.csv](../prototype/matchwise/ground-truth/answer-key.csv) |
| Closed or fake postings shown as good | **0 of 5**, before and after | same |
| The one disagreement | Constellation Brands: an E-Verify sentence read as "will not sponsor". Rule fixed | same |
| Deck pass mark (at least 9 of 10, zero closed or fake shown as good) | Met by the before figure: 11 of 12 and 0. The set has 12 postings, not 10 | same |
| Rule-level ground-truth cases | 14 of 14, **0 of 14 labels confirmed by a person** (run 01's two-field profile split into one case per field) | `pnpm ground-truth`; [RESULTS.md](../prototype/matchwise/ground-truth/RESULTS.md) |

**Say 11 of 12, not 12 of 12.** The fix was written after seeing the miss, on the same postings. One label is flagged for Linda (Capital One, sophomore-only, marked PASS for a junior) and has not been changed.

## Build and tests

| Number | Value | Source |
|---|---|---|
| Automated tests | **33 run, 33 pass, 0 fail** (current app: field list, free-text location, remote question) | `pnpm test` |
| Production build | Passes | `pnpm build` |

## Job sources

| Number | Value | Source |
|---|---|---|
| Candidate boards probed | 65 tokens; 56 answered, 9 returned HTTP 404, 32 had early-career postings | one-off probe through each provider's public API (script not kept in the repo); [decision log entry 33](../evidence-log/decision-log.md) |
| Boards MatchWise reads | **15** US employers: 13 Greenhouse, 1 Lever, 1 Ashby | [src/lib/boards.ts](../prototype/matchwise/src/lib/boards.ts) |
| Hand-checked postings | 6, from run 01. Not re-checked since 7 October | [data/manual-postings.json](../prototype/matchwise/data/manual-postings.json) |
| `pnpm boards`, 20:44 UTC | 15 of 15 boards answered; **6,381 postings, 338 early-career, 59 of those state work authorisation** | `pnpm boards` |
| `pnpm boards`, 20:49 UTC (after the E-Verify fix) | 14 of 15 answered (Anduril failed, its 2,605 postings did not load within the app's 10-second limit); 3,775 postings, 261 early-career, 58 state work authorisation | `pnpm boards` |

Per-board counts, 20:44 UTC run:

| Employer | Postings | Early-career | Early-career, work authorisation stated |
|---|---|---|---|
| Affirm | 218 | 6 | 3 |
| Anduril Industries | 2,605 | 77 | 1 |
| Coinbase | 256 | 23 | 0 |
| Figma | 134 | 10 | 0 |
| IMC Trading | 149 | 22 | 6 |
| MongoDB | 417 | 6 | 6 |
| Palantir | 299 | 77 | 2 |
| Pinterest | 158 | 17 | 3 |
| Point72 | 202 | 21 | 0 |
| Ramp | 182 | 7 | 0 |
| Roblox | 258 | 6 | 6 |
| Samsara | 310 | 16 | 16 |
| Sigma Computing | 83 | 8 | 5 |
| Stripe | 765 | 31 | 0 |
| Verkada | 345 | 11 | 11 |

"Early-career" is the app's own title rule (`isEarlyCareer`). It counts every location, including roles outside the US and Master's and PhD internships. Only the last column can reach a shortlist (decision log entry 26).

## The two searches

Run against `pnpm dev` through `POST /api/shortlist`, the same call the page makes. Not clicked through in a browser.

### Since the pick lists (field list; the location was a list then, free text now)

Re-run with the free-text location ("New York", remote no): HTTP 200, 0 cards, same result.

**(a) Marketing, New York, junior, no sponsorship.** HTTP 200 in 2.3 s. 6,387 postings considered. **0 cards: the empty state.** Left out: 6,043 not entry-level, 337 no marketing keyword in the title, 6 outside New York, 1 deadline passed. None of the 15 boards has an early-career marketing posting in New York that passes the checks. **For the demo, either show this honestly as the empty state or use a field the boards cover.**

**Software Engineering, San Francisco Bay Area + New York, junior, no sponsorship** (extra search, not in the brief). HTTP 200 in 5.4 s. **6 cards:** Sigma Computing, Software Engineer (New Grad Program); Affirm, Analyst, Early Career (Full Stack); MongoDB, 2027 Software Engineering Intern, AMER; Samsara, Software Engineering Internship, San Francisco; Sigma Computing, Software Engineering Intern (Summer 2027), New York and, separately, San Francisco. Left out included 52 with no work-authorisation statement, 4 naming a different class year, 1 dead link.

### Before the pick lists (free-text field), kept as the record

**(a) Marketing, New York, junior, no sponsorship.** HTTP 200 in 10.4 s (curl). 6,386 postings considered. **4 cards:**

| # | Employer | Title | Deadline | Work authorisation, quoted |
|---|---|---|---|---|
| 1 | Affirm | Analyst, Early Career (Full Stack) | not stated | "Please note that visa sponsorship is not available for this position." |
| 2 | MongoDB | 2027 - AI and People Transformation Intern, NYC | not stated | "Must be authorized to work in the United States." |
| 3 | MongoDB | 2027 - Software Engineering Intern, AMER | not stated | same |
| 4 | MongoDB | 2027 - Tax Intern, New York City | not stated | same |

Left out: 6,042 not an internship or entry-level role, 201 outside the field, 100 outside the places named, 38 say nothing about work authorisation, 1 deadline passed. 0 dead links among those checked.

None of the 4 was a marketing role: each matched "marketing" only in its description. **Fixed** by matching the field's keywords on the title only (decision log entry 34).

**(b) Marine biology, Anchorage, freshman, needs sponsorship.** HTTP 200 in 2.8 s. 6,386 considered, **0 cards**: the empty state, "No posting passed every check". Left out: 6,042 not entry-level, 344 outside the field.

## Save metric and safety checks: what is built, what is measured

| Deck figure | Status | Source |
|---|---|---|
| Testers who save at least one job: pilot target **11 of 15** | **Built, not measured.** 0 testers so far | `/api/report` fields `testersWithSavedJob`, `totalTesters`; decision log entry 31 |
| Shortlist in under 3 minutes | **Built, not measured.** Search (a) took 10.4 s server round trip; no tester timing exists. Worst case from the code: 20 live checks × 10 s timeout = 200 s, over the limit | `/api/report` field `medianSecondsToShortlist`; `MAX_LIVE_CHECKS` in match.ts, `TIMEOUT_MS` in sources.ts |
| Every link works | Each card is shown only after its link answered HTTP 2xx (R4). Search (a): 4 of 4 | `src/lib/shortlist.ts` |
| No made-up details | Deadline, work authorisation and class year are quoted or parsed from the posting, never written by a model (R5 to R7) | `src/lib/verify.ts` |
| $4.99 once, paid by the job seeker | **Not built.** No payment in the app. No price evidence: the survey cut its payment questions | decision log entry 32 |

The local report shows 1 tester with a saved job, 2 testers and a median of 44.8 s. **These are Claude's smoke-test runs, including a timing value it typed in. They are not data.** Delete `prototype/matchwise/.data/` before a pilot.

## Not run yet

| What | Status |
|---|---|
| A full session clicked through in a browser | **Not run** |
| Deployed app | **Not run** |
| User testing round 1 (at least 3 real people) | **Not run** |
| User testing round 2, after one change | **Not run** |
| 15-person pilot, target 11 of 15 save a job | **Not run** |
| Linda confirms the Capital One label | **Not done** |
| Any person confirms the 13 rule-level labels | **0 of 13** |
| Any recent graduate interviewed or tested | **None** |
