# Deploying MatchWise

**Status: not deployed yet.** The old IE Trabajo deploy on Vercel is a different app and does not count.

Time: about 30 minutes the first time. Cost: €0 on the free tiers of Vercel and Supabase.

## 1. Database (needed to save marks)

1. Create a free project at supabase.com.
2. In its SQL editor, run `supabase/migrations/20261130190000_runs_and_marks.sql`.
3. Copy the project URL and the service role key (Project settings → API). The service role key is a secret.

## 2. Vercel

1. In Vercel, "Add New Project" → import this GitHub repository.
2. Set **Root Directory** to `prototype/matchwise`.
3. Environment variables:
   - `SUPABASE_URL`: the project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: the service role key
   - `MATCHWISE_REPORT_TOKEN`: a random string of at least 16 characters (`openssl rand -hex 24`)
4. Deploy.

Without the two Supabase variables the app still works, but marks are not saved and the report has nothing to read.

## 3. Check it

1. Open the deployed address. Answer the four questions. Mark every card.
2. Run `curl -H "Authorization: Bearer <token>" https://<your-app>.vercel.app/api/report`. It should show one complete session.
3. Write the address and the date in the README's grading table, and tick "Deployed app works" in `specs/2026-11-30-matchwise-build/test-cases.md`.
