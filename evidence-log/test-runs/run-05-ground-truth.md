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
