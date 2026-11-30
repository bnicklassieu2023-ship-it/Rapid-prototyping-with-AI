// pnpm ground-truth: score the rules against ground-truth/cases.json and
// write ground-truth/RESULTS.md. Exits 1 if any case misses.
import { readFileSync, writeFileSync } from "node:fs";

import { report, runGroundTruth, type Cases } from "../src/lib/ground-truth";
import { fromManualRows, type ManualRow } from "../src/lib/manual";

const cases = JSON.parse(readFileSync("ground-truth/cases.json", "utf8")) as Cases;
const manual = JSON.parse(readFileSync("data/manual-postings.json", "utf8")) as { postings: ManualRow[] };
const rows = runGroundTruth(cases, fromManualRows(manual.postings));
const text = report(rows, new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC");
writeFileSync("ground-truth/RESULTS.md", text);
console.log(text);
process.exit(rows.every((r) => r.ok) ? 0 : 1);
