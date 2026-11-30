// The one metric (specs/2026-10-08-verified-shortlist/validation.md):
// fit rate = share of the cards shown to a student that the student marks "fits me".
// Pass: median fit rate of at least 70% across at least five students.

export type RunMarks = {
  runId: string;
  shown: number;
  marks: { url: string; fits: boolean; reason: string | null; saved?: boolean }[];
  // Seconds from the tester's first answer to the shortlist (null if not recorded).
  secondsToShortlist?: number | null;
};

export type FitReport = {
  complete: { runId: string; fitRate: number }[];
  incomplete: number;
  median: number | null;
  decision: string;
  rejectionReasons: string[];
};

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

export function decide(medianRate: number | null, students: number): string {
  if (medianRate === null || students === 0) return "No complete sessions yet.";
  if (students < 5) {
    return `Only ${students} complete ${students === 1 ? "session" : "sessions"}. Stop condition: report each fit rate as a case, do not take a median.`;
  }
  if (medianRate >= 0.7) return "70% or above: Phase B of plan.md starts.";
  if (medianRate >= 0.5) return "50% to 69%: the concept survives, the matching rule does not. Rewrite the rules from the rejection reasons and re-run.";
  return "Below 50%: stop and rethink the venture. Do not build further.";
}

export function fitReport(runs: RunMarks[]): FitReport {
  const complete: { runId: string; fitRate: number }[] = [];
  const rejectionReasons: string[] = [];
  let incomplete = 0;
  for (const run of runs) {
    // Count each card once, using the latest mark for it.
    const latest = new Map<string, { fits: boolean; reason: string | null }>();
    for (const mark of run.marks) latest.set(mark.url, mark);
    for (const mark of latest.values()) if (!mark.fits && mark.reason) rejectionReasons.push(mark.reason);
    if (run.shown === 0 || latest.size < run.shown) {
      incomplete += 1;
      continue;
    }
    const fits = [...latest.values()].filter((m) => m.fits).length;
    complete.push({ runId: run.runId, fitRate: fits / run.shown });
  }
  const med = median(complete.map((c) => c.fitRate));
  return { complete, incomplete, median: med, decision: decide(med, complete.length), rejectionReasons };
}

// The deck's main metric (decision log, 30 November 2026): testers who save at
// least one job they would apply to. Pilot target: 11 of 15.
// Safety check: the shortlist arrives in under 3 minutes.
// There are no accounts, so one run (one search session) counts as one tester.

export const PILOT_TARGET = { saved: 11, of: 15 } as const;
export const SHORTLIST_SECONDS_LIMIT = 180;

export type SaveReport = {
  testersWithSavedJob: number;
  totalTesters: number;
  pilotTarget: typeof PILOT_TARGET;
  medianSecondsToShortlist: number | null;
  timedRuns: number;
  runsUnderThreeMinutes: number;
};

export function saveReport(runs: RunMarks[]): SaveReport {
  let testersWithSavedJob = 0;
  const seconds: number[] = [];
  for (const run of runs) {
    const latest = new Map<string, boolean>();
    for (const mark of run.marks) latest.set(mark.url, Boolean(mark.saved));
    if ([...latest.values()].some(Boolean)) testersWithSavedJob += 1;
    if (typeof run.secondsToShortlist === "number" && Number.isFinite(run.secondsToShortlist)) seconds.push(run.secondsToShortlist);
  }
  return {
    testersWithSavedJob,
    totalTesters: runs.length,
    pilotTarget: PILOT_TARGET,
    medianSecondsToShortlist: median(seconds),
    timedRuns: seconds.length,
    runsUnderThreeMinutes: seconds.filter((s) => s < SHORTLIST_SECONDS_LIMIT).length,
  };
}
