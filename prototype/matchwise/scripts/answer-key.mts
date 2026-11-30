// pnpm answer-key: score MatchWise's verification rules against the run 01
// human verdicts in ground-truth/answer-key.csv.
// pnpm answer-key --build: first rebuild answer-key.csv from
// evidence-log/test-runs/raw/run-01-candidates.csv (inputs and human labels
// copied, never edited).
//
// Each posting is judged as of its checked_on date and independently of any
// student profile, so class year is reported but does not decide the verdict.
// The rules, in the order the app applies them:
//   R4 the link is live (the HTTP status run 01 recorded; a page run 01 read is live)
//   R5/R6 a stated deadline has not passed (compared with checked_on)
//   R7 + decision 26 the posting states something about work authorisation
// The app has no rule for "is this an individual posting": it only reads job
// board APIs, where every item is one. That check is reported, not applied.
import { readFileSync, writeFileSync } from "node:fs";

import { compareDeadline, livenessFromStatus, parseDate, workAuthFromWording } from "../src/lib/verify";

const RUN01 = "../../evidence-log/test-runs/raw/run-01-candidates.csv";
const KEY = "ground-truth/answer-key.csv";

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell !== "" || row.length > 0) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head!.map((h, i) => [h, r[i] ?? ""])));
}

const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

const COLUMNS = [
  "id", "employer", "role", "source_url", "checked_on", "recorded_http_status", "real_posting", "still_open",
  "stated_deadline", "work_auth_wording", "eligibility", "human_verdict", "human_reason",
] as const;

function build() {
  const run01 = parseCsv(readFileSync(RUN01, "utf8"));
  const lines = [COLUMNS.join(",")];
  for (const r of run01) {
    const status = r.note!.match(/HTTP (\d{3})/)?.[1] ?? "";
    const failed: string[] = [];
    if (r.c1_real_posting === "no") failed.push("not an individual posting");
    if (r.c2_still_open === "no") failed.push("not open");
    if (r.c4_work_auth_stated === "no") failed.push("work authorisation not stated");
    const reason = r.verdict === "PASS"
      ? ["all four run 01 criteria met", r.note].filter(Boolean).join("; ")
      : [...failed, r.note].filter(Boolean).join("; ");
    const out: Record<(typeof COLUMNS)[number], string> = {
      id: `run01-${r.candidate_no}`,
      employer: r.employer!,
      role: r.role!,
      source_url: r.source_url!,
      checked_on: r.checked_on!,
      recorded_http_status: status,
      real_posting: r.c1_real_posting!,
      still_open: r.c2_still_open!,
      stated_deadline: r.c2_stated_deadline!,
      work_auth_wording: r.work_auth_wording!,
      eligibility: r.c3_eligible!,
      human_verdict: r.verdict!,
      human_reason: reason,
    };
    lines.push(COLUMNS.map((c) => csvCell(out[c])).join(","));
  }
  writeFileSync(KEY, lines.join("\n") + "\n");
}

if (process.argv.includes("--build")) build();

const key = parseCsv(readFileSync(KEY, "utf8"));
const results = key.map((r) => {
  const reasons: string[] = [];
  const status = r.recorded_http_status ? Number(r.recorded_http_status) : 200;
  const live = livenessFromStatus(status);
  if (!live.live) reasons.push(`dead link (${live.reason})`);
  const date = parseDate(r.stated_deadline!);
  const deadline = date ? compareDeadline(date, r.checked_on!, r.stated_deadline!) : null;
  if (deadline?.passed) reasons.push(`deadline ${date} passed`);
  const wording = !r.work_auth_wording || r.work_auth_wording === "none" ? null : r.work_auth_wording;
  const auth = workAuthFromWording(wording);
  if (auth.state === "not_stated") reasons.push("work authorisation not stated");
  const verdict = reasons.length === 0 ? "PASS" : "FAIL";
  const closedOrFake = r.real_posting === "no" || r.still_open === "no";
  return {
    id: r.id!, employer: r.employer!, human: r.human_verdict!, rules: verdict,
    agree: verdict === r.human_verdict,
    why: reasons.length ? reasons.join("; ") : `live; deadline ${date ?? "not stated"}; work authorisation: ${auth.state === "quoted" ? auth.stance : "-"}`,
    closedOrFake,
    shownAsGood: closedOrFake && verdict === "PASS",
    humanReason: r.human_reason!,
  };
});

const agree = results.filter((r) => r.agree).length;
const closedOrFake = results.filter((r) => r.closedOrFake);
console.log(`Answer key: ${KEY}, ${results.length} postings. Run ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC.\n`);
console.log("| Posting | Employer | Human (run 01) | Rules | Agree | Rules' reason |");
console.log("|---|---|---|---|---|---|");
for (const r of results) console.log(`| ${r.id} | ${r.employer} | ${r.human} | ${r.rules} | ${r.agree ? "yes" : "**NO**"} | ${r.why} |`);
console.log(`\n**${agree} of ${results.length} agree.**`);
console.log(`Closed or not a real posting (run 01 columns c1/c2): ${closedOrFake.length}. Shown as good by the rules: ${closedOrFake.filter((r) => r.shownAsGood).length}.`);
for (const r of results.filter((x) => !x.agree)) console.log(`Disagreement ${r.id} (${r.employer}): human ${r.human} (${r.humanReason}); rules ${r.rules} (${r.why}).`);
