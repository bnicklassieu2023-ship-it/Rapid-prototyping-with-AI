# MatchWise app

Four questions in, up to five verified internships or entry-level jobs out, each marked "fits me" or "does not fit me". Built to [specs/2026-10-08-verified-shortlist](../../specs/2026-10-08-verified-shortlist/requirements.md); how it got here is in [decision log entry 24](../../evidence-log/decision-log.md).

## Run it on your computer

Needs Node 22.13 or newer and pnpm. Docker is optional.

```bash
cd prototype/matchwise
./start.sh
```

Open <http://127.0.0.1:3847>. With Docker, data goes to a local Supabase; without it, to `.data/matchwise.sqlite`. Nothing goes to the cloud.

## Check it

```bash
pnpm test           # 19 rule tests
pnpm ground-truth   # scores the rules against ground-truth/cases.json, writes RESULTS.md
pnpm lint
pnpm build
```

## How a shortlist is made

1. **Collect.** Postings from the public board APIs of the employers in `src/lib/boards.ts` (Greenhouse, Lever, Ashby), plus the hand-checked postings in `data/manual-postings.json`. No LinkedIn.
2. **Filter, by rules only** (`src/lib/match.ts`, `src/lib/verify.ts`), and count every posting left out by reason:
   internship or entry-level title → field in title or text → a place the student named → stated deadline not passed → class year allowed → work-authorisation line present → not "will not sponsor" if the student needs sponsorship.
3. **Rank** by how well field and place match. Never by employer.
4. **Check live** (one request each) in rank order until five pass.
5. **Show** each card with its deadline or "deadline not stated", the work-authorisation line quoted, one why line, one uncertain line.

## Before a test session

- Replace the seed list in `src/lib/boards.ts` with US employers that hire undergraduate interns, and open each board once.
- Re-check every row in `data/manual-postings.json` and update `checkedOn`.
- Set `MATCHWISE_REPORT_TOKEN` to read the fit rate: `curl -H "Authorization: Bearer $MATCHWISE_REPORT_TOKEN" http://127.0.0.1:3847/api/report`.

## Deploy

See [DEPLOY.md](DEPLOY.md).

## Where the parts live

- `src/app/page.tsx`, `src/components/matchwise-app.tsx`: the one screen
- `src/app/api/shortlist`, `api/marks`, `api/report`: the server
- `src/lib/`: rules, sources, storage, fit rate, each with tests next to it
- `supabase/migrations/`: database tables, with row level security
- `ground-truth/`: labelled cases and the latest results
