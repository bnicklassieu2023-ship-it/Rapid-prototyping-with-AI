# Security and safety

What MatchWise protects, against what, and how. Every row says whether it is **built** (in the code, with the file) or **not built**. Updated 30 November 2026.

## What there is to protect

- **Students' answers and marks.** Four answers (field, location, year, sponsorship need) and "fits me" / "does not fit me" with a reason. No name, email, IP address, cookie or CV is collected.
- **Keys.** The Supabase service role key and the report token, if set.
- **Students' trust.** A wrong card (a dead job, a passed deadline, a misquoted sponsorship line) is the main harm the product can do.

## Controls

| Risk | Control | Status |
|---|---|---|
| A key is committed to GitHub | `.gitignore` at the root and in `prototype/matchwise` ignores `.env*` except `.env.example`, which has empty values. Keys are only read from the environment | **Built** |
| The database key reaches the browser | The service role key is read only in `src/lib/store.ts`, which imports `server-only`. No `NEXT_PUBLIC_` variable holds a secret | **Built** |
| The public reads or writes the database directly | Row level security on, and all access revoked from the public roles, in `supabase/migrations/20261130190000_runs_and_marks.sql`. Only the server, with the service key, reads or writes | **Built** |
| Someone reads all test data | `/api/report` returns 404 unless `MATCHWISE_REPORT_TOKEN` is set (16+ characters) and sent as a bearer token, compared in constant time | **Built** |
| Bad input | Every API route validates its body: four answers of fixed shape, a UUID run id, a mark only for a card that run actually showed, reasons capped at 300 characters | **Built** |
| Someone makes the server fetch job boards in a loop | 6 searches and 60 marks per minute per address, in memory (`src/lib/rate-limit.ts`). Resets on restart; on Vercel each instance counts separately | **Built, weak** |
| The app scrapes a site against its terms | LinkedIn removed. Only Greenhouse, Lever and Ashby public board APIs and hand-checked postings (decision log entry 25) | **Built** |
| A model invents or misjudges a fact on a card | No model is used. Deadline, work authorisation and class year are read by rules and quoted. A card with no work-authorisation line is not shown | **Built** |
| A student is identified from stored data | Nothing identifying is stored. Rejection reasons are free text and a student could type something personal: they are only readable through the closed report | **Partly**: free text cannot be prevented |
| A student asks for their data to be deleted | No way to find "their" data, because nothing links it to them | Not built; by design there is nothing to find |
| Dependencies with known holes | `pnpm audit` before each deploy | **Not built**: not yet run |

## Reporting a problem

Tell a team member directly. Do not open a public issue with details of a weakness.
