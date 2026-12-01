# MatchWise

Group project, Rapid Prototyping with AI, IE University.

**MatchWise** shows early-career job seekers in the US, students and recent graduates, only the jobs and internships they actually fit, verified and explained, with no employer-paid placement. Five questions in (field, place, open to remote, year, sponsorship), up to 10 openings out. Every opening has a live link, the posting's own deadline, and the employer's work-authorisation line quoted word for word. The job seeker marks each one "fits me" or "does not fit me", and saves the ones they would apply to. $4.99 once, paid by the job seeker (decision log entries 29 to 32, from the final presentation deck).

**Every number for the deck, with its source:** [docs/presentation-numbers.md](docs/presentation-numbers.md).

**The demo app (CV scanner, version 2):** [prototype/matchwise-cv](prototype/matchwise-cv/README.md), live at https://matchwise-rio-efba.vercel.app. **The live-board build and answer key:** [prototype/matchwise](prototype/matchwise/README.md). **Start reading here:** [specs/mission.md](specs/mission.md), then [decision log entry 24](evidence-log/decision-log.md).

## Where we stand against the grading criteria, 30 November 2026

"Before" is the state before the `matchwise-build` branch. "Still owed" is what only the team can do. Nothing below counts as done until it is in "Now".

| Criterion | Weight | Before | Now | Still owed |
|---|---|---|---|---|
| Venture traceability | 5% | Mostly there | Decision log entries 23 to 35 trace the build back to the spec, including where it departs from the plan and where the deck changed it (entries 29 to 32: 10 jobs, recent graduates, save metric 11 of 15, $4.99 paid by the job seeker) | Team confirms entries 24, 26 and 28 to 35 |
| Spec-driven build | 8% | Spec, no briefs, no tests run, no reviewed commits | 3 build briefs, each mapped to R1 to R10 and to the tests that decide them. 33 tests run, 33 pass; `pnpm build` passes on a laptop. Small commits on a branch: [briefs](specs/2026-11-30-matchwise-build/briefs.md), [test cases](specs/2026-11-30-matchwise-build/test-cases.md), [review](specs/2026-11-30-matchwise-build/review.md) | A team member reviews and approves the pull request |
| End-to-end feature | 7% | Nothing | Four questions → shortlist from 15 live US job boards → fits-me and save marks → report, in [prototype/matchwise](prototype/matchwise/README.md). Run on a laptop through the API on 30 November: two searches, a save, the report ([test-cases.md](specs/2026-11-30-matchwise-build/test-cases.md)) | A full session clicked through in a browser |
| Remote deployment | 3% | Nothing | Version 2 deployed on Vercel: https://matchwise-rio-efba.vercel.app. Version 1 steps: [DEPLOY.md](prototype/matchwise/DEPLOY.md) | Rio adds the 9 source files so the repo matches the deploy; tag `final` on that commit |
| Validation against a ground-truth set | 7% | Nothing | Answer key of run 01's 12 human verdicts, scored by `pnpm answer-key`: **11 of 12 before a rule fix, 12 of 12 after, 0 closed or fake shown as good**. Plus 14 rule-level cases, 14 of 14. [Run 05](evidence-log/test-runs/run-05-ground-truth.md) | Linda confirms the Capital One label; add cases from fresh postings, labelled before the run |
| User testing and iteration | 8% | Weak: a survey is not a prototype test | Protocol and tally sheets for two rounds: [round 1](evidence-log/user-testing/round-1.md), [round 2](evidence-log/user-testing/round-2.md). The app now records the deck's metric (saved a job) and time to shortlist | **Round 1 run: 19 students, 17 no complaint, 2 found the CV report too harsh. Change: conservative sources for the exposure labels** ([decision log 37](evidence-log/decision-log.md)). Round 2 retest, then the 15-person pilot (target 11 of 15) |
| Security and safety | 4% | Only `.gitignore` | [SECURITY.md](SECURITY.md): no secrets in code, server-only keys, row level security, closed report, input checks, rate limit, no model in the checks | Run `pnpm audit` before deploying |
| Agent use and next decision | 3% | Nothing recorded for the build | Every agent step in the [AI usage log](evidence-log/ai-usage-log.md), including the AI's mistake with LinkedIn. Next decision in decision log entry 28 | Team assigns owners and dates to entry 28 |

## What changed after the graded feedback, 7 October 2026

*Kept as the audit trail. This section and the ones after it describe the repository before the build.*

The previous submission scored 5.68 out of 8. Every criterion the professor marked Revise or Rework is answered below, with the file that answers it. Nothing here is a plan to fix something later.

| Criterion | What the feedback said | What we did |
|---|---|---|
| **Venture chain**, 0.36/0.4 | Trust and intended use are mixed together. Choose one and carry it through the test and decision rule | Chose **trust**. The word "use" is gone from the assumption, the sprint goal, the metric and the decision rule. One claim runs end to end: [venture-skeleton-v0.1.md](evidence-log/venture-skeleton-v0.1.md) v0.2 |
| **Riskiest Assumption**, 0.62/0.8 | Choose either trust or intended use, then explain why that one matters most | [assumptions.md](evidence-log/assumptions.md) v0.3. Four reasons for trust over intended use, including that intended use is downstream and that our whole ERRC grid is a trust strategy |
| **Experiment fit**, 0.8/1.6 | You designed a runnable test but have not run it. Make the metric measure one thing | One metric, the **fit rate**, with a threshold fixed before any student was shown a shortlist: [experiment-card.md](evidence-log/experiment-card.md) v0.2. And **two tests have now actually been run**, with results, in [evidence-log/test-runs/](evidence-log/test-runs/) |
| **Rough Test**, 0/0.8 | Add the actual rough prototype and a backup. The README lists files to add but they are not there | **Not closed, and the only criterion where we still have nothing.** `prototype/` stays empty until Session 16, which is what the course repository structure requires. The test itself is specified down to the metric, the threshold and the protocol in [run 03](evidence-log/test-runs/run-03-student-trust-test.md), and the artefact it needs is a set of hand made cards carrying the five openings verified in [run 01](evidence-log/test-runs/run-01-shortlist-feasibility.md). Those cards do not exist yet. Entry 19 of the [decision log](evidence-log/decision-log.md) records why an AI generated page that briefly sat in `prototype/` was deleted rather than counted |
| **Traceability**, 0.4/0.4 | Records are consistent and show test access and checks completed | Kept, and extended: every test run names who ran it, on what date, and what the result was, including the results that went against us |
| **Explanation**, 3.5/4 | Test whether the idea already exists and what differentiates you. How do you handle privacy and data sharing? You do not need a build to start testing | [Test run 02](evidence-log/test-runs/run-02-does-this-already-exist.md) checks each incumbent against our two strategic moves. [privacy.md](evidence-log/privacy.md) takes a data position and separates what is built from what is only claimed. Our shortlist is hand picked with no algorithm behind it, which is why no build is needed to start testing |

### The three things our own tests found that work against us

A test that only confirms what you hoped is not a test. These are in the repository because they happened, not despite happening.

1. **Our AI failed the one check the product exists to make.** Asked to judge whether 12 job postings were still open, the model got 2 of the first 3 wrong. The "still open" check has been taken away from the model entirely. [Test run 01](evidence-log/test-runs/run-01-shortlist-feasibility.md)
2. **Our university price is contradicted, not just unproven.** We assumed about 18,000 dollars a year. Handshake charges universities about 8,000 for a system that replaces their whole careers stack. Funnel B's revenue line has to be rebuilt or defended. [Test run 02](evidence-log/test-runs/run-02-does-this-already-exist.md)
3. **Verification is a cost we never priced.** Twelve page checks produced five usable openings. It appears nowhere in either funnel.

### Still not done, stated plainly

The student trust test has **not** been run. 0 of 7. The protocol, the metric and the threshold exist. The cards the session needs have not been made, and no student has sat down with us. Nothing in this repository treats the riskiest assumption as tested until that table has five rows. Same for the two careers office conversations, 0 of 2.


## How to read this repository

This repository follows the three layers of truth from Session 12.

| Layer | Folder | Question it answers |
|---|---|---|
| Evidence | `evidence-log/` | What do we know, and what supports it? |
| Constitution, v0.1 | `specs/` | What do we build, why, with what, and in what order? |
| Feature specification | `specs/2026-10-08-verified-shortlist/` | Requirements, plan and validation for Step 1 of the roadmap |
| Agent rules | `AGENTS.md`, `agents/persona-agent.md` | How agents work here, and the Persona Agent kept for rehearsal only |

**Start here:** [specs/mission.md](specs/mission.md), then [evidence-log/venture-skeleton-v0.1.md](evidence-log/venture-skeleton-v0.1.md).

## Market scope

The market is the **United States**, decided on 1 October 2026. Europe was dropped. The reasoning, with an evidence label on every line, is in [evidence-log/market-research.md](evidence-log/market-research.md), section 0. Two funnels: without university partnerships (about 1,800 students in year one) and with partnerships (about 36,000 active students by year three).

## File index

| File | What it holds |
|---|---|
| `specs/mission.md` | Purpose, promise, non-goals, open questions, every claim labelled |
| `specs/tech-stack.md` | Layers, the AI role, dependencies. Carries open TBDs on purpose |
| `specs/roadmap.md` | Step 1 is the thinnest end-to-end test of the riskiest assumption |
| `specs/2026-10-08-verified-shortlist/` | The Step 1 feature spec: `requirements.md`, `plan.md`, `validation.md` |
| `evidence-log/opportunity.md`, `opportunity-v02.md` | Original opportunity, then the US market review |
| `evidence-log/jtbd.md` | Current Job to Be Done with evidence status per element |
| `evidence-log/personas/` | 3 selected personas and 6 drafts, US context |
| `evidence-log/user-feedback.md` | Real-user evidence. Renamed from interview-evidence.md on 6 October 2026 |
| `evidence-log/persona-agent-rehearsal.md` | Synthetic Persona session: what it challenged, and why none of it counts as validation |
| `evidence-log/survey.md` | The live survey, its link and decision rules fixed in advance |
| `evidence-log/recruitment.md` | Who we test with, channels, consent, declared sample bias |
| `evidence-log/market-research.md` | Fermi estimate, claim table, alternatives map, both funnels, stress test |
| `evidence-log/ERRC.md` | The Blue Ocean grid, confirmed 6 October 2026, with the rehearsal pressure test |
| `evidence-log/spike-shift-monitor.md` | Technical spike on whether the shift monitor can be built with free data |
| `evidence-log/careers-office-outreach.md` | Script and decision rules for testing the partnership assumption |
| `evidence-log/experiment-card.md` | The test, thresholds, and the decision table with owners and stop conditions |
| `evidence-log/press-release.md` | Working Backwards opener |
| `evidence-log/assumptions.md`, `goals.md`, `ai-usage-log.md` | Assumption map, goals, AI use with student decisions |
| `downloads/` | The 8 course helper prompts plus SKILL.md and AGENTS.md |
| `prototype/matchwise/` | **The MatchWise app.** [prototype/README.md](prototype/README.md) explains where it came from and why it is allowed here after entry 19 |
| `specs/2026-11-30-matchwise-build/` | Build briefs, test cases run and owed, review checklist |
| `evidence-log/user-testing/` | Rounds 1 and 2 of testing the app with real students |
| `SECURITY.md` | What we protect, how, and what is not built |
| `evidence-log/decision-log.md` | **Every step in this project, in order: why we did it, what we wanted to validate, what came back, and what we cut or added as a result** |
| `evidence-log/test-runs/` | **Every test we have actually run**, with raw data, and the ones still owed |
| `evidence-log/privacy.md` | Our data and privacy position, built parts separated from claimed parts |

## What is still open

As of 30 November 2026: the app is built and has not been in front of a single student. The order matters: deploy it, put it in front of at least 3 students, change one thing, retest. Until then the riskiest assumption is untested, exactly as before. The careers-office conversations are still 0 of 2.

Before the build, 13 October 2026:

The critical test is unfinished: 7 filmed interviews and 2 careers-office conversations. The survey closed on 13 October with 21 responses across both forms, read in evidence-log/survey.md: accuracy ties with explanation and provenance as a trust condition, and the push force did not generalise, with 12 of 21 already hired through a platform. Nothing in the ERRC grid or either funnel is validated until those land. The constitution has five unanswered tech-stack questions.
