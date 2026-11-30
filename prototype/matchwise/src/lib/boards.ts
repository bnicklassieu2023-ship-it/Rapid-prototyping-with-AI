// Employer job boards MatchWise reads, through each ATS's official public API.
// These APIs exist so employers can show their own postings on other sites;
// no login, no scraping. LinkedIn is not a source: its User Agreement forbids it.
//
// The token is the last part of the employer's public board URL:
//   greenhouse: job-boards.greenhouse.io/<token>
//   lever:      jobs.lever.co/<token>
//   ashby:      jobs.ashbyhq.com/<token>
//
// Chosen 30 November 2026: US employers whose board answered its public API
// that day with internship, co-op, new-grad or early-career postings, across
// software, data, finance and business. Run `pnpm boards` to re-count.
// Marketing internships were scarce on every board checked.
//
// Employers on Workday (Boeing, Capital One, Allegion in run 01) have no public
// board API. Add those by hand to data/manual-postings.json instead.

export type Board = { employer: string; ats: "greenhouse" | "lever" | "ashby"; token: string };

export const BOARDS: Board[] = [
  { employer: "Affirm", ats: "greenhouse", token: "affirm" },
  { employer: "Anduril Industries", ats: "greenhouse", token: "andurilindustries" },
  { employer: "Coinbase", ats: "greenhouse", token: "coinbase" },
  { employer: "Figma", ats: "greenhouse", token: "figma" },
  { employer: "IMC Trading", ats: "greenhouse", token: "imc" },
  { employer: "MongoDB", ats: "greenhouse", token: "mongodb" },
  { employer: "Palantir", ats: "lever", token: "palantir" },
  { employer: "Pinterest", ats: "greenhouse", token: "pinterest" },
  { employer: "Point72", ats: "greenhouse", token: "point72" },
  { employer: "Ramp", ats: "ashby", token: "ramp" },
  { employer: "Roblox", ats: "greenhouse", token: "roblox" },
  { employer: "Samsara", ats: "greenhouse", token: "samsara" },
  { employer: "Sigma Computing", ats: "greenhouse", token: "sigmacomputing" },
  { employer: "Stripe", ats: "greenhouse", token: "stripe" },
  { employer: "Verkada", ats: "greenhouse", token: "verkada" },
];
