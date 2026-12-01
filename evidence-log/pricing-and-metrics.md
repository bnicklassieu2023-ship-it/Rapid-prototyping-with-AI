# Business model, pricing and metrics

**Version 1.0, 1 December 2026.** Replaces the "4.99 USD once" model in decision log entry 32. See entry 38.

## Two ways to pay (all prices in US dollars)

| Customer | Price | What they get | Why this price | Evidence status |
|---|---|---|---|---|
| **Universities** | **8,000 USD a year** | Every student at that university uses MatchWise free, all year | Benchmarked on Handshake, about 8,000 USD a year ([test run 02](test-runs/run-02-does-this-already-exist.md)). Replaces our earlier 18,000 USD assumption, which run 02 contradicted | **Channel supported, price not tested.** 16 of 21 survey respondents (76%) would use it if their university offered it free ([survey.md](survey.md), Q9). No university has been asked to pay. The mock advisor role-play ([interviews/careers-advisor-mock-interview.pdf](interviews/careers-advisor-mock-interview.pdf)) warned that a second tool must cost well below the main platform, so 8,000 is a ceiling |
| **Private users** | **4.99 USD a month** | Job seekers whose university has no licence; cancel any time | Far below the alternatives: LinkedIn Premium Career 29.99 to 39.99 USD a month, Jobright Turbo 39.99 USD a month. A search lasts weeks, so a monthly price fits it | **Not tested.** Our survey did not ask about willingness to pay: those questions were cut before it went out ([survey.md](survey.md), "What we cut"). One respondent named "money" as a reason not to use it. The US price test decides |

No employer can pay to be shown or ranked higher, in either model.

## Unit economics (estimate)

| Item | Value | Basis |
|---|---|---|
| Hosting | 45 USD a month | Vercel Pro 20 + Supabase Pro 25 (list prices) |
| Successful searches | about 110 a month | Planning assumption |
| Cost per successful search | about 0.41 USD | 45 / 110 |
| Card fee per private payment | 0.44 USD | Stripe 2.9% + 0.30 on 4.99 |
| Kept per private payment | 4.55 USD | 4.99 minus card fee |
| Break-even on hosting | about 10 private subscribers a month, or 1 university licence covers about 14 years of hosting | 45 / 4.55; 8,000 / 540 |
| AI cost per search | 0 | Checks are fixed rules, no paid model |

## Main metric and safety checks

- **Main metric:** pilot testers who save a job they would apply to. IE pilot target 11 of 15, fixed before the pilot.
- **Safety checks (must never get worse):** every link works; no made-up job details; shortlist in under 3 minutes.
- **So far:** user testing round 1, 19 students, 17 with no complaint ([user-testing/round-1.md](user-testing/round-1.md)). Save rate not yet measured.

## Path

1. Free IE pilot (15 job seekers).
2. One university licence conversation (careers office, 0 of 2 contacted so far).
3. US price test for private users at 4.99 USD a month.
4. Launch decision.
