# Decision log

**What this file is for.** Every step in this project is recorded here with the same five questions answered: why we did it, what we wanted to validate, what the result was, whether the assumption turned out right or wrong, and what we cut or added because of it.

It exists because a venture log that only records what we built reads as a list of activity. This one is meant to show the reasoning, including the steps that produced an uncomfortable answer and the things we removed. Cutting something out is a result, not a failure, and it is logged here the same way as adding something.

**How to use it.** Add an entry for every step, including interviews, before moving on to the next one. If an entry cannot answer "what did we want to validate", the step was activity rather than a test, and that is worth noticing at the time.

---

## 1. Opportunity, goals, assumptions and first experiment card
**Sessions 3 to 5.** Tool: ChatGPT.

- **Why:** we needed a first statement of the problem and a riskiest assumption before anything could be tested.
- **What we wanted to validate:** nothing yet. This step produced the claims that everything later would test.
- **Result:** a working opportunity statement, an assumption map, and a riskiest assumption: "users will trust and use AI-generated opportunity recommendations as a first step."
- **Right or wrong:** the framing held, but the riskiest assumption was two assumptions joined by an "and". That flaw survived until 7 October and cost us marks. See entry 14.
- **Cut or added:** added the first evidence log. Nothing cut yet.

## 2. Job to Be Done
**Session 6, 21 September 2026.**

- **Why:** to express the problem as progress a student is trying to make, rather than as a feature list.
- **What we wanted to validate:** whether we could name the circumstance, trigger and forces without inventing them.
- **Result:** we could name most of it. The trigger, the moment that starts a search, could not be named from anything we had.
- **Right or wrong:** correct to leave it blank. The trigger is still an open gap today, which is honest rather than tidy.
- **Cut or added:** cut "job or further study" down to jobs and internships. Master's programmes parked, not rejected.

## 3. Personas
**Session 6, 21 September 2026.**

- **Why:** to decide who we were building for before testing anything.
- **What we wanted to validate:** whether our target split into distinguishable types.
- **Result:** six persona hypotheses drafted, three selected: the Mass Applier, the Sceptic, the Starter.
- **Right or wrong:** partly wrong, and only found out much later. Survey round 1 showed one respondent of four resembling the Mass Applier. See entry 18.
- **Cut or added:** cut three of six drafts. Kept all six in `personas/drafts/` so the discarded ones stay visible.

## 4. Interview 01, filmed, with a real student
**Session 8, 22 September 2026.** Run by Linda.

- **Why:** the evidence log was entirely our own reasoning. We needed one real person.
- **What we wanted to validate:** what makes a student trust a job site, and whether high application volume really fails to convert.
- **Result:** he had sent hundreds of applications, got interviews, and had never been hired through a job site. His condition for trusting a new site was being shown no job that did not suit him.
- **Right or wrong:** it contradicted us. We had assumed explanations build trust. He named accuracy instead.
- **Cut or added:** cut "explanations earn trust" from the centre of the venture. Added accuracy as the trust condition, which eventually became the riskiest assumption in entry 14.

## 5. Venture Skeleton v0.1
**Session 8, 22 September 2026.**

- **Why:** to rebase the whole chain on the first piece of real evidence.
- **What we wanted to validate:** whether one interview changed the venture or merely decorated it.
- **Result:** it changed the success definition. Sending more applications was not the problem; getting hired was.
- **Right or wrong:** right at the time, on n=1.
- **Cut or added:** added "getting hired" to the desired progress. Added a second measurement to the test: how many recommendations students reject.

## 6. Competitor and alternatives scan
**Session 10, 29 September 2026.**

- **Why:** we could not claim a gap without knowing what already existed.
- **What we wanted to validate:** whether anyone already does verified, employer-neutral shortlists.
- **Result:** a four-category alternatives map: direct competitors, substitutes, manual workarounds, doing nothing.
- **Right or wrong:** directionally right, but it was a desk scan of other people's descriptions. Re-run properly on 7 October, see entry 16.
- **Cut or added:** added "doing nothing" as the real competitor, which we had been ignoring.

## 7. Market moved from Europe to the United States
**1 October 2026.** Team decision after class discussions.

- **Why:** we judged the US a better first market for an AI product.
- **What we wanted to validate:** two claims. That US students take up new AI tools more readily, and that the regulatory load is lighter.
- **Result:** the regulatory claim is checkable. The adoption claim is our judgement and nothing more.
- **Right or wrong:** the honest answer is that one of the two reasons is evidence and the other is opinion.
- **Cut or added:** cut Spain and Europe from the entire analysis, including rewriting three personas, the recruitment plan and the press release. Added the two funnels. Added a declared proxy assumption: Spanish survey respondents are treated as a stand-in for US students, and we say so out loud.

## 8. ERRC grid
**1 to 6 October 2026.**

- **Why:** the course requires a strategy statement, and we needed to say what we would deliberately not do.
- **What we wanted to validate:** whether our four moves were genuinely different from the incumbents.
- **Result:** Eliminate employer influence, Reduce breadth of listings, Raise verification depth, Create an entry-level shift monitor.
- **Right or wrong:** three of four have survived contact with evidence. The Reduce row has since been challenged by a real respondent who asked for the opposite. See entry 18.
- **Cut or added:** added the grid. Cut nothing yet, and the Reduce row is now openly under question rather than quietly defended.

## 9. Survey built, then cut from 20 questions to 11
**1 October 2026.**

- **Why:** one interview is not evidence. We needed a second, wider test.
- **What we wanted to validate:** whether interview 01's trust condition generalises.
- **Result:** a live 11-question survey with decision rules fixed in writing before any answer arrived.
- **Right or wrong:** cutting it was right. A 20-question survey that nobody finishes measures nothing.
- **Cut or added:** cut nine questions, including both payment questions and the trigger question, and moved them to the interviews where follow-ups are possible.

## 10. Technical spike on the shift monitor
**6 October 2026.**

- **Why:** the Create row promised something we had never checked was buildable.
- **What we wanted to validate:** whether free data supports a per-role claim that AI is shrinking a job.
- **Result:** no. Feasible only in a reduced, sector-level form using Indeed Hiring Lab, BLS and O*NET.
- **Right or wrong:** wrong as originally promised. The spike contradicted our own Create row.
- **Cut or added:** cut the per-role AI-causation claim. The contradiction is left visible in the file rather than smoothed over.

## 11. Repository restructured into the three layers
**Session 12, 6 October 2026.**

- **Why:** the course defines one repository with three layers of truth.
- **What we wanted to validate:** nothing. This was compliance with a required structure.
- **Result:** evidence-log, specs, AGENTS.md and agents/ in place.
- **Right or wrong:** right, and worth noting we got the structure right while getting the contents of `prototype/` wrong. See entry 19.
- **Cut or added:** renamed `interview-evidence.md` to `user-feedback.md` and updated every reference. A `.gitignore` followed on 7 October so no key can be committed.

## 12. Persona Agent rehearsal
**6 October 2026.** Prompted by the professor's question in class.

- **Why:** he asked whether we had used our personas to prompt an AI and take their perspective.
- **What we wanted to validate:** whether our personas would challenge our own assumptions if we argued with them.
- **Result:** all three synthetic personas agreed to use the product. That is the known failure mode of the technique.
- **Right or wrong:** the exercise was useful, the output was not evidence. We said so.
- **Cut or added:** cut every agreeable answer. Kept only the objections and turned them into five new interview questions.

## 13. Graded feedback received, 5.68 out of 8
**Previous submission.**

- **Why:** the professor marked the work.
- **What we wanted to validate:** not applicable. This is the result of being marked.
- **Result:** Venture chain, Riskiest Assumption and Experiment fit all marked Revise for the same underlying fault: trust and intended use were mixed together. Rough Test marked Rework at 0 of 0.8. Traceability full marks.
- **Right or wrong:** he was right on every point, and three of the four flagged items were still unchanged in the repository when we re-checked on 7 October.
- **Cut or added:** this entry is the reason for entries 14 to 18.

## 14. The chain collapsed onto one assumption
**7 October 2026.**

- **Why:** the feedback said to pick trust or intended use and carry one through.
- **What we wanted to validate:** which of the two is actually upstream.
- **Result:** we chose trust. A student cannot use a list they do not believe, our whole ERRC grid is a trust strategy, and accuracy is observable where intended use is merely claimed.
- **Right or wrong:** externally checked on 7 October. All four survey respondents picked accuracy as a trust condition, the only option all four chose, so the choice survived its first test.
- **Cut or added:** cut the word "use" from the assumption, the sprint goal, the metric and the decision rule. Cut the second success signal from the experiment card. Added one metric, the fit rate, and a three-branch decision rule on that single number. "Would you use this?" is still asked and deliberately not scored.

## 15. Test run 01, can a verified shortlist be built by hand?
**7 October 2026.** Desk run, AI-assisted, no participants.

- **Why:** the cheapest possible test, and we had run nothing.
- **What we wanted to validate:** whether the verification our Raise row promises is achievable at all.
- **Result:** 5 of 12 candidates passed all four checks. 2 were already dead links. 4 of the 5 that passed stated no deadline.
- **Right or wrong:** the Raise row survived. Two of our own beliefs did not: that "still open" could be judged by an AI, and that verification was cheap enough to ignore in the plan.
- **Cut or added:** cut the "still open" judgement away from the model entirely; it is now a stated deadline parsed against today's date. Added "deadline not stated" as an honest card state. Added a dead-link check as the first step.

## 16. Test run 02, has this already been done?
**7 October 2026.** Desk run.

- **Why:** the feedback asked us to test whether the idea exists and what differentiates us.
- **What we wanted to validate:** whether anyone already removes employer influence or verifies postings.
- **Result:** nobody publicly claims verification. Handshake is rolling out paid employer promotion inside student feeds, in beta with about 30 employers.
- **Right or wrong:** the Eliminate row got stronger and dated. Our pricing assumption got contradicted: Handshake charges universities about 8,000 dollars a year against the 18,000 we assumed.
- **Cut or added:** added the Handshake promotion rollout as our sharpest contrast. Marked the 18,000 dollar assumption as contradicted rather than merely unproven. Added a pricing question to the careers-office script.

## 17. Privacy and data position
**7 October 2026.**

- **Why:** the feedback asked directly how we handle privacy and data sharing, and we had no answer anywhere.
- **What we wanted to validate:** whether a useful shortlist can be built without a CV.
- **Result:** a position: ask the least that makes a shortlist possible, and hold almost nothing.
- **Right or wrong:** partly undercut the same day. Only 1 of 4 survey respondents picked privacy as a trust factor, so this is a principle we hold rather than a demand students expressed. The file now says that.
- **Cut or added:** added the position. Cut the earlier assumption that we would need CV uploads.

## 18. Survey round 1 read against the pre-set rules
**7 October 2026.** n=4 on our own form. A parallel form run by another team is still to be merged as round 2.

- **Why:** the rules were fixed in advance, so the data had to be read against them whatever it said.
- **What we wanted to validate:** six pre-committed thresholds covering trust, tolerance, channel and the Create row.
- **Result:** accuracy picked by all four, the only option all of them chose. Nobody chose 1 or 2 as their tolerance for bad matches. All four would use it free through their university. Two of four had already been hired through a platform.
- **Right or wrong:** our trust assumption held. Our push force did not. Interview 01 and the survey now contradict each other on tolerance, and we kept the contradiction rather than averaging it.
- **Cut or added:** cut "students apply at high volume and still do not get hired" from a stated fact to a CHALLENGED assumption about a segment we have not defined. Cut the Job to Be Done circumstance down to an open question. Added three new risks from the written objections, the sharpest being that employers are starting to refuse applications made through agencies or AI tools.
- **Not actioned:** no threshold rule was applied, because the stop condition we set in advance says a sample under 20 is reported as weak rather than presented as percentages.

## 19. The prototype was removed
**8 October 2026.**

- **Why:** the course structure on page 143 keeps `prototype/` empty until Session 16, and the team has not built a prototype. A working page had been generated with AI and committed into that folder, and several files had been written as though the team owned it.
- **What we wanted to validate:** nothing. This is a correction.
- **Result:** `prototype/index.html`, the scoring sheet and the earlier v0.1 PDF and PNG removed, the folder returned to empty, and every claim that a built prototype exists stripped from the other files.
- **Right or wrong:** we were wrong to have it there, and wrong in a way that mattered: the repository claimed an artefact the team had not made. Forward-looking references to a prototype we intend to test with are correct and were kept.
- **Cut or added:** cut the prototype and all claims arising from it. The Rough Test criterion from the graded feedback still needs an answer, and it will be a sketch shown on the day rather than a built page in this folder.

## 20. Feature specification for Step 1, the verified shortlist
**8 October 2026.** Session 13 structure, `specs/2026-10-08-verified-shortlist/`.

- **Why:** Step 1 of the roadmap needed a specification the team had argued about before anything is built, rather than a prompt typed in the moment when the build starts.
- **What we wanted to validate:** nothing yet. This step fixes in advance what Step 1 must do and how it passes or fails; run 03 is what tests it.
- **Result:** three files. `requirements.md` sets ten requirements, R1 to R10, each labelled with its source. `plan.md` runs the paper test first (Phase A) and builds only on a median fit rate of 70% or above (Phase B, Session 16 at the earliest). `validation.md` carries the one metric, the pre-committed decision rule and the stop conditions.
- **Right or wrong:** too early to say. Phase A has not started: the five cards and the tally sheets are not made, and 0 of 7 students have been seen.
- **Cut or added:** added the specification. Cut from Step 1, in writing: writing applications, any employer-facing surface, accounts and persistence, university integration, and the shift monitor. Added the rule that the AI may never decide whether a posting is still open.

## 21. Consistency pass across the repository
**13 October 2026.** Tool: Claude Code.

- **Why:** a full read of the repository found files contradicting each other: run 01 reported as 5 of 12 in one place and 3 of 8 in another, five cards against six, two different decisions for a passing fit rate, and decision log references pointing one entry too far.
- **What we wanted to validate:** nothing. This is a correction, and no idea or decision was changed by it.
- **Result:** 64 lines aligned across 23 files, each replaced in place, with no file added or removed. Survey claims now say accuracy was the only option all four chose rather than that it was named first, because question 6 was pick up to three, not a ranking.
- **Right or wrong:** six items could not be aligned without changing content, and are left for the team: the Capital One sophomore-only card marked PASS against a junior test profile, card deadlines that pass before the test date, two vocabularies of claim labels, run 03's protocol leaving no time for the interview questions, the fixed cards fitting only one profile, and the superseded wording kept on purpose as audit trail.
- **Cut or added:** added this entry and entry 20, and the matching rows in ai-usage-log.md. Nothing cut.

## 22. Survey closed and read against the pre-set rules
**13 October 2026.** n=21 across both forms, including the 4 from round 1.

- **Why:** the survey closed on its planned date, and the rules were fixed in advance, so the final sample had to be read against them whatever it said.
- **What we wanted to validate:** the same six thresholds as round 1, now on enough responses for the stop condition not to fire.
- **Result:** accuracy in the top three for 14 of 21, so that rule fires. Explanation ties with accuracy rather than ranking above it, so that rule does not fire. 1 of 21 would stop trusting a tool after 1 or 2 bad matches, far under the 50% that would raise the bar. 16 of 21 would use it free through their university. 15 of 21 said the shift view would change what they apply for. 12 of 21 have been hired through a platform, so at most 9 of 21 can show high volume with no hire, and the push-force rule fails.
- **Right or wrong:** our trust assumption holds its place without leading on its own. Round 1's "the only option all four chose" did not survive a bigger sample, and the claim that students name accuracy most was marked CHALLENGED in validation.md. Our push force was wrong for this sample, more clearly than round 1 showed. The stop condition did not fire, since 21 responses arrived by 13 October, though the 50-response target was missed.
- **A correction inside this step:** the results were first written from a team summary that had three questions wrong, Q2, Q5 and Q7. Checked against screenshots of the form the same day, the hired count went from 6 to 12 of 21 and the strict-tolerance count from 7 to 1 of 21. Both moved the reading against our push force and against interview 01's trust condition. The corrected figures replaced the wrong ones in every file that used them.
- **Cut or added:** cut every remaining claim that accuracy leads explanation on survey evidence, and every claim that the push force describes our respondents. Added the final results to survey.md, the raw counts in test-runs/raw/survey-final-counts.csv, and dated sections to assumptions.md, jtbd.md, ERRC.md and user-feedback.md. Added coverage as the most common written objection. Round 1 is kept as the audit trail rather than overwritten, because other files cite its n=4 figures.

## 23. The product is named MatchWise
**30 November 2026.** Team decision, recorded by José.

- **Why:** the repository described the product without a name, and the presentation needs one.
- **What we wanted to validate:** nothing. A name is not a test.
- **Result:** MatchWise. The app, the README and every new file use it.
- **Right or wrong:** not testable.
- **Cut or added:** added the name. Nothing cut.

## 24. Rodrigo's IE Trabajo build adopted as MatchWise's code, its vision not adopted
**30 November 2026.** Proposed by José, **to be confirmed by the whole team in the pull request**.

- **Why:** the team zip contained a working app, IE Trabajo, built for IE students in Madrid. It is the only working code the team has. The grading criteria for this stage ask for an end-to-end feature, a remote deployment and two rounds of user testing on a prototype, and we had none of them.
- **What we wanted to validate:** whether that code could be brought in line with our own spec instead of replacing it.
- **Result:** yes. The vision in this repository stays: US undergraduates, four questions, five verified openings. The code was imported exactly as received (first commit on the `matchwise-build` branch) and then changed to meet R1 to R10, so every change is a visible diff. What IE Trabajo had and the spec does not allow was removed, and what the spec needs and IE Trabajo lacked was added:

| IE Trabajo had | Spec says | Now |
|---|---|---|
| IE students in Madrid, Spanish | US undergraduates (entry 7) | English, US |
| 10 questions, including family contacts and pay | 4 questions (R1, privacy.md) | 4 questions |
| Email sign-in, searches saved per person | No account (R2) | No account. Marks stored with no name |
| LinkedIn job pages | Source was TBD | Greenhouse, Lever and Ashby public board APIs, plus hand-checked postings (entry 25) |
| Six weighted factors, including IE alumni and IE's relationship with the employer | One why line, one uncertain line (R8) | Why line and uncertain line |
| Up to 10 jobs | 5 (R10) | 5 |
| Only shows postings it actually opened | Live link first (R4) | Kept |
| No deadline check | Stated deadline, never "open" (R5, R6) | Added |
| No work-authorisation quote | Quote it, E-Verify is not an answer (R7) | Added |
| No fit marking | Fit rate is the only metric | Added, with the decision rule |

- **Right or wrong:** **this reverses the order in [plan.md](../specs/2026-10-08-verified-shortlist/plan.md).** Plan.md says Phase B, the build, starts only after the paper test (run 03) reaches a 70% median fit rate, and run 03 has not been run. The reason for reversing it: the app now does what the paper cards were going to do. It shows the shortlist for the four answers, records "fits me" or "does not fit me" with a reason, and computes the fit rate, so it can be the instrument for run 03 itself. The decision rule is unchanged. If the median fit rate comes back under 70%, the rule applies to the app exactly as it would have to the cards. The team should confirm or reject this reversal in the pull request.
- **Cut or added:** cut the IE market, LinkedIn, sign-in, the 10 questions and the IE factors. Added the R4 to R7 checks, fit marking, the fit-rate report and a ground-truth set.

## 25. LinkedIn dropped as a job source
**30 November 2026.**

- **Why:** IE Trabajo read LinkedIn's public job pages. LinkedIn's User Agreement forbids scraping, and in November 2022 a US court ruled that this term is enforceable (hiQ Labs v. LinkedIn).
- **What we wanted to validate:** whether there is a free source we are allowed to use.
- **Result:** Greenhouse, Lever and Ashby publish each employer's own postings through public board APIs that exist so the postings can be shown on other sites. Employers on Workday, which includes Boeing, Capital One and Allegion from run 01, have no such API, so they go in a hand-checked file, `prototype/matchwise/data/manual-postings.json`, seeded from run 01.
- **Right or wrong:** open. The seed list of boards in `boards.ts` was not opened from the build environment, which had no network, and the boards it names mostly post experienced roles. Before a test session the team has to replace it with US employers that hire undergraduate interns.
- **Cut or added:** cut LinkedIn. Added the three APIs and the manual file. This also answers the tech-stack question "where do job postings come from", which was our biggest open dependency.

## 26. A posting that says nothing about work authorisation is not shown
**30 November 2026.** Proposed, **team to confirm**.

- **Why:** R7 says the line is quoted. It does not say what happens when there is no line. The ERRC Raise row says every listing we show is explicit about work authorisation, and run 01 failed Constellation Brands for exactly that.
- **What we wanted to validate:** which reading the team already committed to.
- **Result:** the Raise row. A posting with no work-authorisation statement, or with only E-Verify, is left out and counted under "posting says nothing about work authorisation".
- **Right or wrong:** costly. It will leave out many postings, especially from tech companies. The "left out, and why" list on the results screen shows how many, so the team can see the cost in the first test session.
- **Cut or added:** added the rule and the count.

## 27. Marks are stored, with no name
**30 November 2026.**

- **Why:** the fit rate cannot be computed if the marks vanish. privacy.md said nothing typed should leave the page, which would make the test impossible to score.
- **What we wanted to validate:** whether the test can be scored while still holding nothing that identifies a student.
- **Result:** each search stores the four answers, the cards shown and the marks, under a random id. No name, email, IP address or cookie. Rejection reasons are stored against the opening, as privacy.md commits to. The report endpoint is closed unless a token is set.
- **Right or wrong:** a change to privacy.md, made in the open. That file is updated in the same pull request.
- **Cut or added:** cut "nothing the student types leaves the page". Added the minimal storage and the closed report.

## 28. Next decision: run round 1 of user testing on the app
**30 November 2026.** Proposed, **team to confirm and assign**.

- **Why:** every test that would tell us whether MatchWise works needs real students, and none has used it yet.
- **What we want to validate:** the riskiest assumption, that students judge the shortlist as accurate. Metric and rule unchanged: median fit rate, 70% to pass.
- **What has to happen first:** deploy the app (prototype/matchwise/DEPLOY.md), replace the seed job boards with US intern employers, re-check the hand-checked postings, then run round 1 with at least 3 real students ([user-testing/round-1.md](user-testing/round-1.md)), change one thing, and retest ([user-testing/round-2.md](user-testing/round-2.md)).
- **The decision it feeds:** the three-branch rule in validation.md. Continue, rewrite the matching rules, or stop.

## 29. Up to 10 jobs per shortlist, not 5
**30 November 2026.** Team decision, taken in the final presentation deck. Replaces R10 (five openings) in [requirements.md](../specs/2026-10-08-verified-shortlist/requirements.md).

- **Why:** the Persona rehearsal flagged that five results may read as a weak search, and the deck commits to up to 10.
- **What we wanted to validate:** nothing yet. No student has seen either size.
- **Result:** `SHORTLIST_SIZE` is 10 and the live-check cap is 20 (`src/lib/match.ts`), each with a test. A search checks at most 20 links one after another, with a 10-second timeout each, so the worst case is longer than before.
- **Right or wrong:** open. "Up to" matters: the first real search, marketing in New York for a junior, returned 4 (see [docs/presentation-numbers.md](../docs/presentation-numbers.md)).
- **Cut or added:** cut the fixed five. Added the larger cap.

## 30. Recent graduates are served, not only current undergraduates
**30 November 2026.** Team decision, taken in the deck. Widens [mission.md](../specs/mission.md) "US undergraduates" to early-career job seekers in the US: students and recent graduates.

- **Why:** the deck's customer is early-career job seekers, and 42% of recent graduates are underemployed (mission.md, New York Fed).
- **What we wanted to validate:** nothing yet. No recent graduate has been interviewed or tested.
- **Result:** "Recent graduate" is a fifth year option. A recent graduate is left out of postings that name a current class year, and shown where the posting names graduates or names no year. Current students are treated as before. Tests in `verify.test.ts` and `match.test.ts`.
- **Right or wrong:** open. All our evidence (survey, interviews, personas) is from students. The non-goal "no experienced hires" still holds.
- **Cut or added:** added the option and the rule.

## 31. The main metric is "saved at least one job I would apply to", pilot target 11 of 15
**30 November 2026.** Team decision, taken in the deck. Replaces the median fit rate of 70% across five students as the one metric in [experiment-card.md](experiment-card.md) v0.2 and [validation.md](../specs/2026-10-08-verified-shortlist/validation.md).

- **Why:** a saved job is a behaviour, closer to what we want students to do than a "fits me" judgement.
- **What we want to validate:** that at least 11 of 15 pilot testers open their shortlist and save at least one job they would apply to. Safety checks alongside it: every link works, no made-up details, shortlist in under 3 minutes.
- **Result:** each card has "Save — I'd apply". The mark stores `saved`, the run stores seconds from the first answer to the shortlist, and `/api/report` gives testers with a saved job, total testers and the median seconds. With no accounts, one search session counts as one tester. The fit rate is still computed and reported. It is no longer the pass rule.
- **Right or wrong:** changed **before** any tester, which is the only honest time to change a pass rule. The 11 of 15 threshold has no evidence behind it yet, and the pilot has not run.
- **Cut or added:** cut the fit rate as the pass rule. Added the save mark, the timing and the report fields.

## 32. Price: $4.99 once, paid by the job seeker, replacing the university licence
**30 November 2026.** Team decision, taken in the deck. Replaces Funnel B's university licence in [market-research.md](market-research.md), which test run 02 had already contradicted (Handshake charges universities about $8,000 against our assumed $18,000).

- **Why:** no careers office has been contacted (0 of 2), and run 02 undercut the licence price.
- **What we want to validate:** whether a job seeker pays $4.99. Nothing in the app charges anyone yet.
- **Right or wrong:** open, and unevidenced. The payment questions were cut from the survey ([survey.md](survey.md)), and the one cost remark came from a single respondent answering "money". **Against it:** 16 of 21 survey respondents (76%) said they would use it through their university, the channel this drops. Paid by the job seeker keeps the non-goal intact: no employer pays to appear.
- **Cut or added:** cut the university licence as the revenue line. No payment is built.

## 33. Real job boards, and the E-Verify rule tightened by the answer key
**30 November 2026.** Claude Code, asked by José. Closes the open point in entry 25.

- **Result:** `boards.ts` now lists 15 US employers whose public board API answered on 30 November with early-career postings. Most of those postings state nothing about work authorisation, so entry 26 leaves them out: see the counts in [docs/presentation-numbers.md](../docs/presentation-numbers.md). Scoring the rules against run 01's 12 verdicts found one miss (Constellation Brands, an E-Verify sentence read as "will not sponsor"). The rule was fixed: [run 05](test-runs/run-05-ground-truth.md), second run.
- **Right or wrong:** entry 26's cost is now visible: most tech-company postings are left out. The team should decide whether to keep it.

## 34. Field and location are picked from lists; the field is matched on the title only
**30 November 2026.** Asked by José; Claude Code built it. Team to confirm.

- **Why:** free text let anything through ("intern", "Madrid"), and search (a) showed the description-matching problem: a marketing search returned a Tax Intern and a Software Engineering Intern because "marketing" appeared somewhere in their descriptions.
- **Result:** the field is one of 10 options and the location one or more of 10, each mapped to keywords or aliases in `src/lib/fields.ts` and `src/lib/locations.ts`. The API refuses any other value. The field's keywords are matched as whole words **on the title only**. Still four questions (R1). Los Angeles no longer matches every ", CA" location (it caught San Mateo and "Toronto, ON, CA"); Austin is new and matches "austin" only.
- **Right or wrong:** the same marketing search now returns 0 cards instead of 4 wrong ones. More honest, and it shows how thin our boards are for marketing. Title-only matching will miss a role whose title hides the field. Bay Area aliases still miss San Mateo (Roblox, Verkada).
- **Cut or added:** cut free text and description matching. Added the two lists and 9 tests.

## 35. Location is free text again; "open to remote" is its own yes/no question
**30 November 2026.** Asked by José; Claude Code built it. Team to confirm. Replaces the location half of entry 34.

- **Why:** a list of ten places ruled out every other city, and putting Remote in the list made it read like a place.
- **Result:** the location is typed (any city, state or region, several separated by commas). Common names map to the known aliases ("NYC", "LA", "DC", "Bay Area", "anywhere in the US"); anything else is matched as a whole word, so "Denver" works and "LA" does not match "Atlanta". A separate question asks "Are you open to remote jobs?". Yes adds remote postings; with yes, the place may be left empty for a remote-only search. "Anywhere in the US" no longer counts remote postings.
- **This changes R1.** The intake now has **five** questions, not four ([requirements.md](../specs/2026-10-08-verified-shortlist/requirements.md) R1, [privacy.md](privacy.md)). The new answer is a yes/no and identifies no one. The field stays a list.
- **Right or wrong:** open. Few postings on our boards are remote: 7 of 267 early-career postings name remote, 3 of them state work authorisation, so a remote-only search will usually be empty.

## 36. A second prototype with a CV scanner becomes the demo version
**1 December 2026.** Built by Rio with Claude; recorded by Linda's Claude session.

- **Why:** the team wanted the product to start from the CV, like Tessera, with no forms first. The first build ([prototype/matchwise](../prototype/matchwise/README.md)) asks five questions.
- **What we want to validate:** that students can drop in a CV and get a useful AI report and shortlist with no extra steps.
- **Result:** live at https://matchwise-rio-efba.vercel.app. Four build rounds in [prototype/matchwise-cv/BUILD_PROCESS.md](../prototype/matchwise-cv/BUILD_PROCESS.md). Jobs are demo data with fictional employers.
- **Right or wrong:** open. The CV version is easier to use, but its jobs are not live. The first build still holds the live boards, the answer key (11 of 12) and the 33 tests.
- **Cut or added:** added the CV scanner and the AI exposure report. Kept the first build as the live-data record. Source files still owed by Rio.

## 37. User testing with 19 students; exposure labels moved to conservative sources
**1 December 2026.** Reported by Linda.

- **Why:** the course asks for at least one real testing round and one change based on it.
- **What we want to validate:** that students can complete the flow and trust what it tells them.
- **Result:** 19 students used the live prototype. 17 had no complaint. 2 said the CV scanner was too harsh: it said tasks in their target jobs would largely be taken over by AI. They checked other sources, which disagreed. [Round 1](user-testing/round-1.md).
- **Right or wrong:** the flow assumption held. Our scanner was wrong in tone for 2 of 19: the labels leaned on the harshest estimates.
- **Cut or added:** changed the exposure labels to draw on less harsh, more conservative sources. Retest owed: [round 2](user-testing/round-2.md).

## 38. Business model: universities 8,000 USD a year, private users 4.99 USD a month
**1 December 2026.** Team decision (Linda). Replaces entry 32 (4.99 USD once, job seeker only).

- **Why:** two customers. Universities buy a yearly licence so all their students use it free; job seekers without a licence pay monthly.
- **What we want to validate:** that a careers office pays 8,000 USD a year, and that private US job seekers pay 4.99 USD a month.
- **Result:** not tested. The university channel has support: 16 of 21 survey respondents would use it through their university. The 8,000 figure is Handshake's reported price (run 02), not a quote from a buyer. The survey did not ask about willingness to pay, so 4.99 a month is a hypothesis, not a survey result.
- **Right or wrong:** open. The mock advisor role-play suggests a second tool should cost well below the main platform.
- **Cut or added:** cut "4.99 USD once". Added the university licence back and a monthly private price. Full model: [pricing-and-metrics.md](pricing-and-metrics.md).

## 39. Mock careers-advisor interview logged as role-play
**1 December 2026.** Interview prepared by Mateo on 30 November; added to the repo by Linda's Claude session.

- **Why:** rehearse the careers-office conversation we still owe (0 of 2).
- **Result:** [interviews/careers-advisor-mock-interview.pdf](interviews/careers-advisor-mock-interview.pdf). The advisor is fictional. Directions to test: verification and the visa line are what an office would buy; free pilot first; price well below the main platform; 4 of 5 cards must fit.
- **Right or wrong:** preparation, not evidence. No assumption status changes because of it (AGENTS.md rule 3).
