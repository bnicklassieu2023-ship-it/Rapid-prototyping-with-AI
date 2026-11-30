# Reviewing a build commit

The build arrives as small commits on the `matchwise-build` branch and is merged through a pull request. At least one team member who did not write the commit reviews it against this list before merging. Approving the pull request on GitHub is the record of the review.

1. **Spec.** Does the commit do what its brief in [briefs.md](briefs.md) says, and nothing the brief rules out?
2. **Tests.** Does `pnpm test` pass on your machine? Did a test change only because the behaviour was meant to change?
3. **Build.** Does `pnpm build` pass?
4. **Secrets.** Does `git diff` show any key, token, password or `.env` file? It must not.
5. **Privacy.** Does the commit store anything that could identify a student? Compare with [../../evidence-log/privacy.md](../../evidence-log/privacy.md).
6. **Claims.** Does any file now claim something was tested or validated that was not? Check against [test-cases.md](test-cases.md).
7. **Log.** Is the decision in the decision log and the AI use in the AI usage log?

## Reviews so far

| Pull request | Reviewer | Date | Result |
|---|---|---|---|
| matchwise-build | | | **Not yet reviewed** |
