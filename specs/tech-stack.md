# Tech stack

Version 0.1, 6 October 2026. Status: preliminary. **The team has not answered the five stack questions yet**, so every row below is either a constraint we already know or an explicit TBD. No tool appears without a reason.

| Layer | Choice | Why | Status |
|---|---|---|---|
| How the user interacts | TBD | Needs the team's answer to question 1 below | Missing |
| Where job postings come from | TBD. Our hardest dependency | A live posting source is required for Step 1 of the roadmap and we have no free route yet | Missing |
| Trend data for the shift view | Indeed Hiring Lab open data, sector level | Free under Creative Commons Attribution 4.0, refreshed weekly | Evidence-supported: evidence-log/spike-shift-monitor.md |
| Occupation reference data | BLS Employment Projections and O*NET | Free and public, occupation level, needed to map a field to adjacent roles | Evidence-supported: same spike |
| Where data lives | TBD, local files or a free hosted database | Prototype scale only, a handful of test users | Missing |
| What processes it | TBD | Depends on whether matching is rules-based or model-based | Missing |

## AI role

Our Job is to show fewer, better-verified matches. The deterministic checks (does this posting exist, is it still open, does it state work authorisation, does it match the stated field and location) should be rules, not a model. AI earns its place reading messy posting text and writing the plain reason a role fits. When it is wrong the result is a bad match, which is exactly what breaks trust, so every AI output needs a check before a student sees it. [Team decision pending]

## Accounts and keys

- Job posting source: TBD, free route unknown. Biggest technical dependency
- Indeed Hiring Lab data: free, CC BY 4.0, attribution required wherever it appears
- BLS and O*NET: free, public

## Questions the team still has to answer

1. What must the first prototype let a student do, end to end, in one sentence?
2. Which layers do we actually need for that, and which can we skip?
3. For each layer we keep, what is the simplest thing we already know or can learn this week?
4. Where does AI belong, and what happens when it is wrong?
5. Which accounts, keys or paid services would we depend on, and is there a free route?

## Answers from the build, 30 November 2026

**Status: answered by what was built, team to confirm.** The table above is kept as written on 6 October.

| Layer | Choice | Why |
|---|---|---|
| How the user interacts | One web page: four questions, five cards, a "fits me" button on each | R1 to R3, and it is the test instrument for run 03 |
| Where job postings come from | Greenhouse, Lever and Ashby public board APIs, plus a hand-checked file for Workday employers | Free, published by employers to be shown elsewhere. LinkedIn forbids scraping (decision log entry 25) |
| Where data lives | Local SQLite or a local Supabase on a laptop; a free hosted Supabase project when deployed | €0. Row level security on |
| What processes it | Next.js 16 on Node 22: TypeScript rules, no model | "Still open" must never be a model judgement (R5) |
| Hosting | Vercel, free tier, root directory `prototype/matchwise` | Rodrigo's IE Trabajo already ran there |

### The five questions

1. **What must the first prototype let a student do, end to end?** Answer four questions, see up to five openings that passed every check, and mark each one as fitting or not, with a reason.
2. **Which layers do we need?** The page, the job sources, the rules, and a small database for marks. Not accounts, not a model, not an employer side.
3. **Simplest thing for each layer?** A single page; public board APIs plus a hand-checked file; rules in TypeScript; SQLite on a laptop.
4. **Where does AI belong, and what happens when it is wrong?** Nowhere in the running product yet. AI was used to build it, and the AI usage log records where. The places a model could later help, such as writing the why line, are the places where a wrong answer costs least.
5. **Which accounts or paid services do we depend on, and is there a free route?** Vercel and Supabase, both free tiers. No paid API. No key is needed for the job sources.
