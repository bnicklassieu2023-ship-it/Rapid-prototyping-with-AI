import assert from "node:assert/strict";
import { test } from "node:test";

import cases from "../../ground-truth/cases.json";
import manual from "../../data/manual-postings.json";
import { runGroundTruth, type Cases } from "./ground-truth";
import { fromManualRows, type ManualRow } from "./manual";

test("every ground-truth case matches its label", () => {
  const rows = runGroundTruth(cases as unknown as Cases, fromManualRows((manual as { postings: ManualRow[] }).postings));
  const misses = rows.filter((r) => !r.ok);
  assert.deepEqual(misses, [], misses.map((m) => `${m.check} ${m.id}: expected ${m.expected}, got ${m.got}`).join("\n"));
});
