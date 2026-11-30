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
