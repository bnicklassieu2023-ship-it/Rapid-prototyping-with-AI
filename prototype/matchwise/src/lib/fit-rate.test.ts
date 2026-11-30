import assert from "node:assert/strict";
import { test } from "node:test";

import { decide, fitReport, median, saveReport } from "./fit-rate";

const run = (id: string, fits: boolean[]) => ({
  runId: id,
  shown: fits.length,
  marks: fits.map((f, i) => ({ url: `u${i}`, fits: f, reason: f ? null : `reason ${id}${i}` })),
});

test("median of odd and even lists", () => {
  assert.equal(median([0.2, 0.8, 0.6]), 0.6);
  assert.equal(Math.round(median([0.4, 0.8])! * 100), 60);
  assert.equal(median([]), null);
});

test("only sessions where every card was marked count", () => {
  const partial = { runId: "p", shown: 5, marks: [{ url: "u0", fits: true, reason: null }] };
  const report = fitReport([run("a", [true, true, true, true, false]), partial]);
  assert.equal(report.complete.length, 1);
  assert.equal(report.incomplete, 1);
  assert.equal(report.complete[0]!.fitRate, 0.8);
  assert.deepEqual(report.rejectionReasons, ["reason a4"]);
});

test("a later mark on the same card replaces the earlier one", () => {
  const changed = { runId: "c", shown: 1, marks: [{ url: "u0", fits: false, reason: "x" }, { url: "u0", fits: true, reason: null }] };
  assert.equal(fitReport([changed]).complete[0]!.fitRate, 1);
});

test("decision rule follows validation.md, with the five-student stop condition", () => {
  assert.match(decide(0.9, 3), /Stop condition/);
  assert.match(decide(0.7, 5), /Phase B/);
  assert.match(decide(0.6, 5), /concept survives/);
  assert.match(decide(0.4, 7), /rethink/);
});

test("save metric: testers with at least one saved job, total testers, median seconds to shortlist", () => {
  const saver = { runId: "s", shown: 2, secondsToShortlist: 50, marks: [{ url: "u0", fits: true, reason: null, saved: true }, { url: "u1", fits: false, reason: "far", saved: false }] };
  const unsaved = { runId: "n", shown: 1, secondsToShortlist: 200, marks: [{ url: "u0", fits: true, reason: null, saved: false }] };
  // A later mark replaces the earlier one: saved, then unsaved, counts as not saved.
  const changed = { runId: "c", shown: 1, secondsToShortlist: null, marks: [{ url: "u0", fits: true, reason: null, saved: true }, { url: "u0", fits: true, reason: null, saved: false }] };
  const noMarks = { runId: "e", shown: 0, secondsToShortlist: 70, marks: [] };
  const report = saveReport([saver, unsaved, changed, noMarks]);
  assert.equal(report.testersWithSavedJob, 1);
  assert.equal(report.totalTesters, 4);
  assert.equal(report.timedRuns, 3);
  assert.equal(report.medianSecondsToShortlist, 70);
  assert.equal(report.runsUnderThreeMinutes, 2);
  assert.deepEqual(report.pilotTarget, { saved: 11, of: 15 });
  assert.equal(saveReport([]).medianSecondsToShortlist, null);
});
