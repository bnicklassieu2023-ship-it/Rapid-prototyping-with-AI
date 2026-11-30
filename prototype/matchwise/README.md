# IE Trabajo

A short list of real jobs for IE University students in Madrid. Students and
professors sign in with their email (no password). They answer 10 questions,
and the app shows public LinkedIn job postings that were actually opened. If
LinkedIn returns nothing, the list is empty.

IE Trabajo is not IE's official job portal.

## Run

```bash
./start.sh
```

Open <http://127.0.0.1:3847>.

Needs Node 22.13+ and pnpm. Docker is optional: with Docker, searches are saved
in a local Supabase; without it, in a local SQLite file (`.data/`). The Grok key
(`XAI_API_KEY`) is optional and can be added on the welcome page.

## Frontend and backend

It is one Next.js app. The two parts live in these folders:

**Frontend** (what people see)

- `src/app/**/page.tsx`, `src/app/layout.tsx`, `src/app/error.tsx` — pages
- `src/components/` — UI components
- `src/app/globals.css` — styles
- `public/` — photos (`public/landing/`) and the demo video (`public/demo.mp4`)
- `src/lib/onboarding.ts`, `src/lib/utils.ts`, `src/lib/questions.ts`, `src/lib/public-result.ts` — shared by the pages

**Backend** (server and database)

- `src/app/api/` — API routes (`session`, `research`, `runs`, `status`, `local-config`)
- `src/lib/` server code — LinkedIn search, ranking, session cookie, storage (`store.ts`, `runs.ts`, `linkedin-jobs.ts`, `rank.ts`, `session.ts`, `grok*.ts`, `local-env.ts`, …)
- `src/proxy.ts` — protects the signed-in pages
- `supabase/` — local Supabase config and migrations
- `start.sh` — starts the database and the app

Config at the root (`package.json`, `pnpm-lock.yaml`, `next.config.ts`,
`tsconfig.json`, `eslint.config.mjs`, `components.json`) is needed by both.

The app ships with no data. The first run starts with an empty database.

## Checks

```bash
pnpm lint
pnpm test
pnpm build
```
