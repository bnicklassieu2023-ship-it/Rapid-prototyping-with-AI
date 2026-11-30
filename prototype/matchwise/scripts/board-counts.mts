// pnpm boards: read every board in src/lib/boards.ts through the app's own
// pipeline and count, per employer, all postings, early-career postings
// (isEarlyCareer) and early-career postings that state work authorisation
// (only those can reach a shortlist, decision log entry 26).
import { BOARDS } from "../src/lib/boards";
import { isEarlyCareer } from "../src/lib/match";
import { collectPostings } from "../src/lib/sources";
import { extractWorkAuth } from "../src/lib/verify";

const started = Date.now();
const { postings, failedBoards } = await collectPostings();
const seconds = ((Date.now() - started) / 1000).toFixed(1);
const rows = BOARDS.map((b) => {
  const mine = postings.filter((p) => p.source !== "manual" && p.employer === b.employer);
  const early = mine.filter((p) => isEarlyCareer(p.title));
  const stated = early.filter((p) => extractWorkAuth(p.text).state === "quoted");
  return `| ${b.employer} | ${b.ats} | ${b.token} | ${failedBoards.includes(b.employer) ? "FAILED" : "yes"} | ${mine.length} | ${early.length} | ${stated.length} |`;
});
const sum = (f: (p: (typeof postings)[number]) => boolean) => postings.filter((p) => p.source !== "manual" && f(p)).length;
console.log(`Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC, read in ${seconds} s.\n`);
console.log("| Employer | ATS | Token | API answered | Postings | Early-career | Early-career, work authorisation stated |");
console.log("|---|---|---|---|---|---|---|");
console.log(rows.join("\n"));
console.log(
  `| **Total, ${BOARDS.length - failedBoards.length} of ${BOARDS.length} boards** | | | | ${sum(() => true)} | ${sum((p) => isEarlyCareer(p.title))} | ${sum((p) => isEarlyCareer(p.title) && extractWorkAuth(p.text).state === "quoted")} |`,
);
console.log(`\nPlus ${postings.filter((p) => p.source === "manual").length} hand-checked postings from data/manual-postings.json.`);
