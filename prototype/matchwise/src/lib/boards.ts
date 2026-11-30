// Employer job boards MatchWise reads, through each ATS's official public API.
// These APIs exist so employers can show their own postings on other sites;
// no login, no scraping. LinkedIn is not a source: its User Agreement forbids it.
//
// The token is the last part of the employer's public board URL:
//   greenhouse: job-boards.greenhouse.io/<token>
//   lever:      jobs.lever.co/<token>
//   ashby:      jobs.ashbyhq.com/<token>
//
// TEAM TO DO before a test session: replace this seed list with US employers
// that hire undergraduate interns in the fields testers will ask for, and open
// each board URL once to confirm the token. The seed entries below are boards
// that public developer docs use as examples. They were NOT opened from this
// build environment (no network), and they mostly post experienced roles.
//
// Employers on Workday (Boeing, Capital One, Allegion in run 01) have no public
// board API. Add those by hand to data/manual-postings.json instead.

export type Board = { employer: string; ats: "greenhouse" | "lever" | "ashby"; token: string };

export const BOARDS: Board[] = [
  { employer: "Stripe", ats: "greenhouse", token: "stripe" },
  { employer: "GitLab", ats: "greenhouse", token: "gitlab" },
  { employer: "Coinbase", ats: "greenhouse", token: "coinbase" },
  { employer: "Notion", ats: "ashby", token: "notion" },
];
