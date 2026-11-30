# Test runs

Every test this team has actually run, and every test it has designed but not run, with the two kept clearly apart.

This folder exists because of the graded feedback on the previous submission. The Experiment fit criterion read: "You have designed a runnable test, but you have not run it." The fix is not more design. It is running things and writing down what happened, including when the result is inconvenient.

## Status board

| Run | What it tests | Status | Result |
|---|---|---|---|
| [01](run-01-shortlist-feasibility.md) | Can a verified shortlist be built by hand at all, with no build? | **RUN**, 7 Oct 2026 | 5 of 12 candidates passed all four verification criteria. The AI misread posting status on 2 of 3 postings it read |
| [02](run-02-does-this-already-exist.md) | Has this already been done, and what differentiates us? | **RUN**, 7 Oct 2026 | Nobody claims verification. Handshake is rolling out paid employer promotion in student feeds, which is the opposite of our Eliminate row. Our 18,000 dollar university price is contradicted by a public 8,000 dollar comparator |
| [03](run-03-student-trust-test.md) | Will students judge our shortlist as accurate? | **NOT RUN**, 0 of 7 students | Metric, threshold and protocol ready. The five cards it needs have not been made. Owner Linda, target 15 Oct 2026 |
| 04 | What does a competitor's first screen actually show a student? | **NOT RUN** | Needs a team member with a real student account. Cannot be done by AI. Specified at the end of run 02 |
| [05](run-05-ground-truth.md) | Do MatchWise's rules agree with a hand-labelled set? | **RUN on proposed labels**, 30 Nov 2026 | 13 of 13 correct. 0 of 13 labels confirmed by a person, so not yet validation |
| [User testing, round 1](../user-testing/round-1.md) | Do at least 3 real students judge the app's shortlist as accurate? | **NOT RUN** | Protocol and tally ready. Needs the deployed app |
| [User testing, round 2](../user-testing/round-2.md) | Retest after one change | **NOT RUN** | Depends on round 1 |
| [Survey](../survey.md) | Trust conditions, tolerance for bad matches, channel | **CLOSED AND READ**, 13 Oct 2026, n=21 across both forms | Accuracy, explanation and provenance tie at 14 of 21 as trust conditions. 1 of 21 would stop trusting a tool after 1 or 2 bad matches. 16 of 21 would use it free through their university. The push force did not generalise: 12 of 21 already hired through a platform. Raw counts in [raw/survey-final-counts.csv](raw/survey-final-counts.csv) |
| [Careers offices](../careers-office-outreach.md) | Will a university adopt a second tool alongside Handshake? | **NOT RUN**, 0 of 2 | Script ready. Pricing question added after run 02 |
| [Shift-monitor spike](../spike-shift-monitor.md) | Can the Create row be built on free data? | **RUN**, 6 Oct 2026 | Feasible only in a reduced, sector-level form. The spike contradicts the original promise and that is left visible |

## How to read a run file

Every run file states who ran it, on what date, what kind of run it was, what the result was, **what the result works against us**, what it does not show, and what decision was taken from it. A run with no "works against us" section has not been read honestly enough.

## The line this folder does not cross

Runs 01 and 02 are desk runs carried out with AI assistance. They produce checkable facts: URLs, deadlines, prices, HTTP status codes. Anyone can open the raw file and re-check them.

They are **not** user evidence. No desk run, no AI persona and no synthetic answer is ever counted as a student having told us something. The only user evidence in this repository comes from real people: one filmed interview so far ([../user-feedback.md](../user-feedback.md)), the live survey, and run 03 once it happens. See [../persona-agent-rehearsal.md](../persona-agent-rehearsal.md) for the one time we ran synthetic personas and threw the agreeable half of the output away.
