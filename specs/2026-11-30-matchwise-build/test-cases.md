# Test cases and their results

Every test case for the build, whether it has been run, and what happened. A case that has not been run says so.

## Automated, run 30 November 2026

Command: `pnpm test` in `prototype/matchwise`. Run by Claude in its build environment with Node 22 and tsx.

| File | Cases | Result |
|---|---|---|
| src/lib/verify.test.ts | 7 | 7 pass |
| src/lib/match.test.ts | 7 | 7 pass |
| src/lib/fit-rate.test.ts | 4 | 4 pass |
| src/lib/ground-truth.test.ts | 1 (runs all 13 ground-truth cases) | 1 pass |
| **Total** | **19** | **19 pass, 0 fail** |

A check that the tests can fail: one ground-truth label was changed on purpose (run01-1 to `may_sponsor`). `pnpm ground-truth` then exited with code 1. The label was put back.

## Ground truth, run 30 November 2026

`pnpm ground-truth` → [../../prototype/matchwise/ground-truth/RESULTS.md](../../prototype/matchwise/ground-truth/RESULTS.md). 13 of 13 correct, **0 of 13 labels confirmed by a person.** The labels were proposed by the same AI that wrote the rules, from run 01 data, so 13 of 13 is expected and proves little until a team member confirms them and adds cases from fresh postings. See [../../evidence-log/test-runs/run-05-ground-truth.md](../../evidence-log/test-runs/run-05-ground-truth.md).

## Not run yet, owed by the team

| Case | How to run it | Owner | Status |
|---|---|---|---|
| The app builds | `pnpm install && pnpm lint && pnpm build` in prototype/matchwise | Rodrigo or José | **NOT RUN.** The agent's environment had no package registry |
| One full session works | `./start.sh`, answer the four questions, mark every card, then `curl -H "Authorization: Bearer $MATCHWISE_REPORT_TOKEN" http://127.0.0.1:3847/api/report` | Team | **NOT RUN** |
| Job boards answer | Open each board in `src/lib/boards.ts` in a browser; replace with US intern employers | Team | **NOT RUN** |
| Deployed app works | See [../../prototype/matchwise/DEPLOY.md](../../prototype/matchwise/DEPLOY.md) | Team | **NOT RUN** |
| Round 1 with at least 3 real students | [../../evidence-log/user-testing/round-1.md](../../evidence-log/user-testing/round-1.md) | Team | **NOT RUN** |
| Retest after one change | [../../evidence-log/user-testing/round-2.md](../../evidence-log/user-testing/round-2.md) | Team | **NOT RUN** |

## Run 30 November 2026, evening: the deck changes

Run by Claude Code (Claude Opus 5.5) on José's laptop, Windows 11, Node 24.22.1, pnpm 10.33.4 through corepack.

| Case | Command | Result |
|---|---|---|
| Unit tests | `pnpm test` | **23 run, 23 pass, 0 fail.** New: R4 live-check cap, recent graduate (2), save metric. Changed: R10 now asserts 10 |
| Rule-level ground truth | `pnpm ground-truth` | 13 of 13, 0 of 13 labels confirmed by a person |
| Answer key, run 01's 12 verdicts | `pnpm answer-key` | **11 of 12 before the E-Verify fix, 12 of 12 after.** 0 of 5 closed or fake shown as good, before and after. [Run 05](../../evidence-log/test-runs/run-05-ground-truth.md) |
| Job boards answer | `pnpm boards` | 15 of 15 boards answered. Counts in [docs/presentation-numbers.md](../../docs/presentation-numbers.md) |
| The app builds | `pnpm build` | **Pass** |
| Search A: marketing, New York, junior, no sponsorship | POST /api/shortlist on `pnpm dev` | HTTP 200, 4 cards, none of them a marketing role (see presentation-numbers.md) |
| Search B: marine biology, Anchorage, freshman, needs sponsorship | POST /api/shortlist on `pnpm dev` | HTTP 200, 0 cards: the empty state |
| Save, and the rule that a saved job cannot be "does not fit" | POST /api/marks | `{"saved":true}`; the contradictory mark is refused with HTTP 400 |
| Report is closed without the token | GET /api/report | HTTP 404 |
| Report fields | GET /api/report with the token (local SQLite) | testersWithSavedJob, totalTesters, medianSecondsToShortlist present. **Values are from the smoke test above, not from testers** |

**Still not run:** a session clicked through in a browser (the Save button was not clicked by a person), the deployed app, round 1, round 2, the 15-person pilot.

## Run 30 November 2026, late: pick lists for field and location

| Case | Command | Result |
|---|---|---|
| Unit tests | `pnpm test` | **32 run, 32 pass, 0 fail.** New: fields.test.ts (4), locations.test.ts (4), free text rejected, title-only field match |
| Rule-level ground truth | `pnpm ground-truth` | 14 of 14 (run01-profile split into a marketing case and an analytics case, same two expected postings) |
| Old free-text body refused | POST /api/shortlist with `field: "intern"`, `location: "Madrid"` | HTTP 400 |
| Search (a) again | marketing, new_york, junior, no sponsorship | HTTP 200, **0 cards** (was 4 non-marketing cards) |
| Software, Bay Area + New York, junior | POST /api/shortlist | HTTP 200, 6 software cards |

**Not run:** the pick lists clicked in a browser.

## Run 30 November 2026, late: free-text location and a remote question

| Case | Command | Result |
|---|---|---|
| Unit tests | `pnpm test` | **33 run, 33 pass, 0 fail.** locations.test.ts rewritten (5 tests): known names, any other place as a whole word, remote as its own answer |
| Rule-level ground truth | `pnpm ground-truth` | 14 of 14 (run 01 profile: "New York, Chicago", remote yes) |
| Checkbox-list request refused | POST /api/shortlist with `locations: [...]` | HTTP 400 |
| Marketing, New York, remote no | POST /api/shortlist | HTTP 200, 0 cards |
| Sales & BD, "Atlanta, Phoenix", remote yes | POST /api/shortlist | HTTP 200, 10 cards, all Samsara; the same title appears up to 3 times (separate postings) |
| Software, remote only (place empty) | POST /api/shortlist | HTTP 200, 0 cards: 7 of 267 early-career postings name remote |

**Not run:** the form clicked in a browser.
