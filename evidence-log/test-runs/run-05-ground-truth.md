# Test run 05: do the rules agree with a hand-labelled set?

**Status: RUN on proposed labels. NOT YET VALIDATION: 0 of 13 labels confirmed by a person.**

| Field | Detail |
|---|---|
| Run on | 30 November 2026 |
| Run by | Claude (claude.ai, Claude Opus 5.5), from `prototype/matchwise` |
| Type | Automated check of MatchWise's rules against labelled cases. Not a user test |
| Question | Do the deadline, work-authorisation, class-year and shortlist rules give the answer a careful human would? |
| Ground truth | [../../prototype/matchwise/ground-truth/cases.json](../../prototype/matchwise/ground-truth/cases.json). Every input is real data from [raw/run-01-candidates.csv](raw/run-01-candidates.csv) |
| Results | [../../prototype/matchwise/ground-truth/RESULTS.md](../../prototype/matchwise/ground-truth/RESULTS.md), written by `pnpm ground-truth` |

## Result

13 of 13 cases correct: 6 work-authorisation, 4 deadline, 2 class-year, 1 full shortlist.

## What works against us

- **The labels and the rules came from the same AI, on the same day.** Agreement is expected and is weak evidence. It becomes evidence once a team member opens each source posting, agrees with the label, and writes their name in `confirmedBy`.
- **The set is small and old.** 13 cases from 12 postings checked on 7 October. Several deadlines have passed.
- **It found a run 01 error.** Capital One's Analyst Early Internship is sophomore-only and run 01 marked it PASS for a junior profile, which decision log entry 21 had already flagged. The rules leave it out. The ground truth now says it is not eligible.
- **The full shortlist case shows 2 of run 01's 5 passes, not 5.** Boeing (42 US locations), Capital One's early programme (McLean, VA) and Allegion (Carmel, IN) do not name a place the test profile asked for. Run 01 judged eligibility, not place. The difference is a matching choice the team should look at.

## What has to happen for this to count

1. A team member confirms or corrects each of the 13 labels.
2. At least 20 more cases from fresh postings, labelled by a person before running the rules. Target 30+ in total.
3. Re-run `pnpm ground-truth` and record the accuracy per check here, misses included.

## Results table

| Date | Cases | Correct | Labels confirmed by a person | Who ran it |
|---|---|---|---|---|
| 2026-11-30 | 13 | 13 | 0 | Claude |

---

## Second run, 30 November 2026: the 12 run 01 postings as an answer key

**Status: RUN. 11 of 12 before a rule fix, 12 of 12 after. 0 closed or fake postings shown as good, before and after. Not a user test.**

| Field | Detail |
|---|---|
| Run by | Claude Code (Claude Opus 5.5), asked by José |
| Answer key | [../../prototype/matchwise/ground-truth/answer-key.csv](../../prototype/matchwise/ground-truth/answer-key.csv), built by `pnpm answer-key --build` from [raw/run-01-candidates.csv](raw/run-01-candidates.csv). Inputs and verdicts are copied, not edited |
| Labels | The run 01 verdicts (PASS/FAIL), made on 7 October 2026 by a Claude desk run reviewed by Linda, **before the rules existed**. More independent than the first run's labels, which the rule-writing AI proposed |
| Command | `pnpm answer-key` in `prototype/matchwise` |
| How each posting is judged | As of its `checked_on` date (7 Oct 2026), with no student profile. Rules applied in the app's order: live link (R4, using the HTTP status run 01 recorded), stated deadline not passed (R5/R6), work authorisation stated (R7, decision 26). Class year needs a profile, so it is reported, not applied |

### Result

| Posting | Employer | Run 01 verdict | Rules before | Rules after |
|---|---|---|---|---|
| run01-1 | Endeavor | PASS | PASS | PASS |
| run01-2 | Boeing | PASS | PASS | PASS |
| run01-3 | Capital One, Analyst Early Internship | PASS | PASS | PASS |
| run01-4 | Capital One, Business Analyst Intern | PASS | PASS | PASS |
| run01-5 | Allegion | PASS | PASS | PASS |
| run01-6 | Constellation Brands | FAIL | **PASS** | FAIL |
| run01-7 | Schwan's | FAIL | FAIL | FAIL |
| run01-8 | Estee Lauder Companies (landing page) | FAIL | FAIL | FAIL |
| run01-9 | FedEx (programme page) | FAIL | FAIL | FAIL |
| run01-10 | Interndock (aggregator) | FAIL | FAIL | FAIL |
| run01-11 | Morgan Stanley (HTTP 410) | FAIL | FAIL | FAIL |
| run01-12 | PepsiCo (HTTP 404) | FAIL | FAIL | FAIL |
| **Agree** | | | **11 of 12** | **12 of 12** |
| **Closed or fake (5) shown as good** | | | **0** | **0** |

Against the deck's pass mark (at least 9 of 10 correct, zero closed or fake shown as good): the before figure, 11 of 12, already clears the proportion, and zero closed or fake were shown. The set has 12 postings, not 10.

### The one disagreement, and the fix

- **run01-6, Constellation Brands.** Run 01 failed it: the posting mentions E-Verify, which is not a statement about sponsorship. The rules passed it as "will not sponsor". The recorded wording is "E-Verify mention only, which is not a sponsorship statement", and the rule looked for the word "sponsor" anywhere in a sentence that mentions E-Verify, then read "not … sponsorship" as a refusal. This is the exact trap run 01 named.
- **Fix:** the E-Verify clause, from "E-Verify" to the end of its sentence or semicolon, is never read as an answer. It was already ignored for "must be authorised" and now also for sponsorship (`isOnlyEverify` in `src/lib/verify.ts`, with a test that fails on the old rule). **Cost:** a single clause such as "We use E-Verify and will not sponsor" now reads as not stated, so that posting is left out rather than shown.
- **12 of 12 is after the fact.** The fix was written after seeing the miss, on the same 12 postings. The figure to quote as a test result is **11 of 12**. The fix has to be checked on fresh postings.

### Flagged for Linda to confirm. Label not edited

**run01-3, Capital One Analyst Early Internship.** Run 01 marked it PASS for its test profile, a **junior**, while recording "sophomore standing only". For a junior that label looks wrong (decision log entry 21 said the same). Judged with no profile, as here, PASS is consistent and it agrees with the rules. Judged for the junior profile, the class-year rule leaves it out (ground-truth case `run01-3`, class year: `not_eligible`, in [RESULTS.md](../../prototype/matchwise/ground-truth/RESULTS.md)). **The label in answer-key.csv is unchanged. Linda, please confirm which it should be.**

### What this does not show

- **The app has no rule for "is this a real posting".** It only reads job-board APIs, where every item is a posting. The three landing and aggregator pages (8, 9, 10) were rejected only because they say nothing about work authorisation. A landing page that mentioned authorisation would have passed.
- **The live-link rule ran on the status run 01 recorded**, not on a fresh request. Today several of these links may be dead and several deadlines have passed.
- 12 postings, 1 day, all from one marketing search. Not a user test, and nothing here says students trust the list.
