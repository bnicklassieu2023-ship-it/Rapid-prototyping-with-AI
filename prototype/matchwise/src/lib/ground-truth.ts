// Scores MatchWise's rules against hand-labelled cases (ground-truth/cases.json).

import type { Intake, Year } from "./intake";
import { evaluate, rankCandidates, SHORTLIST_SIZE } from "./match";
import type { Posting } from "./posting";
import { compareDeadline, eligibleFor, workAuthFromWording, yearsNamed, type Eligibility } from "./verify";

type Labelled = { id: string; confirmedBy: string | null };
export type Cases = {
  workAuth: (Labelled & { wording: string | null; expected: string })[];
  deadline: (Labelled & { stated: string | null; checkedOn: string; expected: string })[];
  eligibility: (Labelled & { note: string; studentYear: Year; expected: string })[];
  shortlist: (Labelled & { intake: Intake; today: string; expectedShown: string[] })[];
};

export type Row = { check: string; id: string; expected: string; got: string; ok: boolean; confirmed: boolean };

export function runGroundTruth(cases: Cases, postings: Posting[]): Row[] {
  const rows: Row[] = [];
  const push = (check: string, c: Labelled, expected: string, got: string) =>
    rows.push({ check, id: c.id, expected, got, ok: expected === got, confirmed: Boolean(c.confirmedBy) });

  for (const c of cases.workAuth) {
    const auth = workAuthFromWording(c.wording);
    push("work authorisation (R7)", c, c.expected, auth.state === "quoted" ? auth.stance : "not_stated");
  }
  for (const c of cases.deadline) {
    const got = c.stated
      ? compareDeadline(c.stated, c.checkedOn, "").passed
        ? "stated_passed"
        : "stated_open"
      : "not_stated";
    push("deadline (R5, R6)", c, c.expected, got);
  }
  for (const c of cases.eligibility) {
    const years = yearsNamed(c.note);
    const named: Eligibility = years.length > 0 ? { state: "named", years, quote: c.note } : { state: "not_stated" };
    const got = eligibleFor(named, c.studentYear) ? "eligible" : "not_eligible";
    push("class year", c, c.expected, got);
  }
  for (const c of cases.shortlist) {
    const { candidates } = rankCandidates(postings.map((p) => evaluate(p, c.intake, c.today)));
    const shown = candidates
      .slice(0, SHORTLIST_SIZE)
      .map((card) => postings.find((p) => p.url === card.url)?.id ?? card.url)
      .sort();
    push("shortlist, before live check", c, [...c.expectedShown].sort().join(", "), shown.join(", "));
  }
  return rows;
}

export function report(rows: Row[], when: string): string {
  const checks = [...new Set(rows.map((r) => r.check))];
  const lines = [
    "# Ground-truth results",
    "",
    `Run ${when}. Written by \`pnpm ground-truth\`. Do not edit by hand.`,
    "",
    "| Check | Cases | Correct | Labels confirmed by a person |",
    "|---|---|---|---|",
    ...checks.map((check) => {
      const set = rows.filter((r) => r.check === check);
      return `| ${check} | ${set.length} | ${set.filter((r) => r.ok).length} | ${set.filter((r) => r.confirmed).length} of ${set.length} |`;
    }),
    "",
    `**Total: ${rows.filter((r) => r.ok).length} of ${rows.length} correct. ${rows.filter((r) => r.confirmed).length} of ${rows.length} labels confirmed by a person.**`,
    "",
    "Unconfirmed labels were proposed by Claude from run 01 data. A result only counts as validation once a team member has confirmed the label.",
    "",
    "| Check | Case | Expected | Got | |",
    "|---|---|---|---|---|",
    ...rows.map((r) => `| ${r.check} | ${r.id} | ${r.expected} | ${r.got} | ${r.ok ? "correct" : "**MISS**"} |`),
    "",
  ];
  return lines.join("\n");
}
