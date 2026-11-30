# User testing, round 1: the app with real students

**Status: NOT RUN. 0 of 3 minimum.**

This is [test run 03](../test-runs/run-03-student-trust-test.md) run on the MatchWise app instead of paper cards (decision log entry 24). Metric, threshold and decision rule are unchanged.

| Field | Detail |
|---|---|
| Who | At least 3 real undergraduates, 7 if possible. Not team members. Synthetic personas never count |
| Metric | Fit rate: cards marked "fits me" ÷ cards shown. One number per student |
| Pass | Median fit rate of at least 70% across at least 5 students. With 3 or 4, report each as a case |
| Where the numbers come from | `GET /api/report` on the deployed app (see prototype/matchwise/DEPLOY.md). Copy the result into the table below |
| Consent | As in [../recruitment.md](../recruitment.md), before any recording |

## Before the first session

- [ ] App deployed and a full session tried by a team member
- [ ] `boards.ts` lists US employers that hire interns in the fields testers will ask for
- [ ] Every row in `data/manual-postings.json` re-checked, with `checkedOn` updated
- [ ] Report token set and the report opened once

## Protocol, 15 minutes per student

1. Give them the link. Say only: "Answer the four questions and look at what comes up."
2. Do not explain or defend any card. If asked "is this a good match?", say "what do you think?"
3. They mark every card "fits me" or "does not fit me" and give the reason in the app.
4. Two closing questions, written down, not scored: "Would you use this as a first filter?" and "What would stop you using it?"
5. Write down anything they got stuck on, word for word. That list decides the one change for round 2.

## Results

| # | Date | Year | Cards shown | Fits me | Fit rate | Main rejection reason | Stuck on | Would use (not scored) |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |

**Median fit rate: not yet calculated. n = 0.**

## What we change for round 2

One change, chosen from the rejection reasons and the "stuck on" column. Written here before round 2 starts:

> (not yet decided)
