import assert from "node:assert/strict";
import { test } from "node:test";

import { decide, fitReport, median } from "./fit-rate";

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
