# Build briefs: MatchWise, Step 1

Each brief is the instruction a coding agent was given for one slice of the build, written from [../2026-10-08-verified-shortlist/requirements.md](../2026-10-08-verified-shortlist/requirements.md) before the code. A brief names what to build, what not to build, and the tests that decide whether it is done. The commit that delivers each brief is listed so a reviewer can check one against the other.

Written 30 November 2026. Agent: Claude Opus 5.5 (claude.ai). Starting point: Rodrigo's IE Trabajo app, imported unchanged in commit `Import the IE Trabajo app as received`.

---

## Brief 1: Remove what the spec rules out

**Build:** delete from IE Trabajo everything that contradicts the spec: LinkedIn scraping, Grok, email sign-in and sessions, saved searches per person, the 10 questions, IE facts and IE-specific factors, Spanish copy.

**Do not:** change package dependencies (the lockfile could not be regenerated offline).

**Done when:** no file in `prototype/matchwise/src` mentions LinkedIn, Grok, Clerk, sign-in or IE facts.

**Delivered in:** `Remove the parts of IE Trabajo that our spec rules out`.

---

## Brief 2: Verification and shortlist rules

**Build:** pure functions, no model, one per requirement:

| Requirement | Function | Test that decides it |
|---|---|---|
| R1 four questions | `parseIntake` | match.test.ts "R1: intake takes exactly the four answers" |
| R4 live link | `livenessFromStatus`, `checkLive` | verify.test.ts "R4: 404 and 410 are dead" |
| R5 stated deadline against today | `extractDeadline`, `compareDeadline` | verify.test.ts "R5" |
| R6 "deadline not stated", never "open" | `extractDeadline` | verify.test.ts "R6" |
| R7 quote work authorisation, E-Verify is not an answer | `extractWorkAuth`, `workAuthFromWording` | verify.test.ts both "R7" tests |
| R8 why line and uncertain line | `evaluate` | match.test.ts "a fitting posting becomes a card" |
| R9 no employer influence on rank | `rankCandidates` | match.test.ts "R9" |
| R10 five cards | `SHORTLIST_SIZE` | match.test.ts "R10" |
| Run 01 eligibility error | `extractEligibility` | verify.test.ts "class year" and ground truth case run01-3 |

**Source of postings:** Greenhouse, Lever and Ashby public board APIs, plus a hand-checked file for employers with no API. Not LinkedIn.

**Do not:** let a model decide whether a posting is open, eligible or fitting.

**Done when:** `pnpm test` passes, and `pnpm ground-truth` scores every case in ground-truth/cases.json correctly.

**Delivered in:** `Add the verification and shortlist rules, with tests and a ground-truth set`.

---

## Brief 3: One screen, marks and the fit rate

**Build:** one page with the four questions, up to five cards, and "Fits me" / "Does not fit me" on each card, with a required one-line reason on a rejection. Store the four answers, the cards and the marks, with no name. A report that computes the fit rate and applies the validation.md decision rule.

**Do not:** add accounts, email, cookies, analytics or a CV upload. Do not open the report to the public.

**Done when:** fit-rate.test.ts passes, and on a running app a full session (search, mark all cards, read the report) works end to end. **The end-to-end check has not been run yet:** the agent's environment could not install packages, so `pnpm build` and a browser run are owed by the team (see [test-cases.md](test-cases.md)).

**Delivered in:** `Add the one-screen app: four questions, five cards, fits-me marking`.
