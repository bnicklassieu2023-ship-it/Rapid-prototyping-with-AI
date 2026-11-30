import assert from "node:assert/strict";
import { test } from "node:test";

import { LOCATIONS, matchPlace } from "./locations";

test("ten locations with unique ids", () => {
  assert.equal(LOCATIONS.length, 10);
  assert.equal(new Set(LOCATIONS.map((l) => l.id)).size, 10);
});

test("places: aliases and remote", () => {
  assert.deepEqual(matchPlace(["new_york"], "New York, NY"), { kind: "place", label: "New York" });
  assert.deepEqual(matchPlace(["new_york"], "Hybrid - New York, NY"), { kind: "place", label: "New York" });
  assert.deepEqual(matchPlace(["chicago", "remote"], "Remote - US"), { kind: "remote", label: "Remote" });
  assert.deepEqual(matchPlace(["sf_bay_area"], "South San Francisco HQ"), { kind: "place", label: "San Francisco Bay Area" });
  assert.deepEqual(matchPlace(["washington_dc"], "Washington, D.C."), { kind: "place", label: "Washington DC" });
  assert.deepEqual(matchPlace(["austin"], "Austin; New York City; San Francisco"), { kind: "place", label: "Austin" });
  assert.equal(matchPlace(["boston"], "Austin, TX"), null);
  assert.equal(matchPlace(["austin"], "Dallas, TX"), null);
});

test("Los Angeles no longer matches every Californian or Canadian location", () => {
  assert.equal(matchPlace(["los_angeles"], "San Mateo, CA United States"), null);
  assert.equal(matchPlace(["los_angeles"], "Toronto, ON, CA"), null);
  assert.deepEqual(matchPlace(["los_angeles"], "Los Angeles, CA"), { kind: "place", label: "Los Angeles" });
});

test("anywhere in the US matches US cities even when the posting omits the country", () => {
  assert.deepEqual(matchPlace(["anywhere_us"], "New York City"), { kind: "place", label: "Anywhere in the US" });
  assert.deepEqual(matchPlace(["anywhere_us"], "Costa Mesa, California, United States"), { kind: "place", label: "Anywhere in the US" });
  assert.equal(matchPlace(["anywhere_us"], "Paris, France"), null);
  assert.equal(matchPlace(["anywhere_us"], "Madrid"), null);
});
