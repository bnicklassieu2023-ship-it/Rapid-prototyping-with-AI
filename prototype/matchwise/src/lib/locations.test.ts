import assert from "node:assert/strict";
import { test } from "node:test";

import { matchPlace, parsePlaces } from "./locations";

test("common names use the known aliases", () => {
  assert.deepEqual(matchPlace("New York", false, "New York, NY"), { kind: "place", label: "New York" });
  assert.deepEqual(matchPlace("NYC", false, "Hybrid - New York, NY"), { kind: "place", label: "New York" });
  assert.deepEqual(matchPlace("bay area", false, "South San Francisco HQ"), { kind: "place", label: "San Francisco Bay Area" });
  assert.deepEqual(matchPlace("Washington, DC", false, "Washington, D.C."), { kind: "place", label: "Washington DC" });
  assert.deepEqual(matchPlace("Austin, TX", false, "Austin; New York City; San Francisco"), { kind: "place", label: "Austin" });
  assert.equal(matchPlace("Boston", false, "Austin, TX"), null);
  assert.equal(matchPlace("Austin, TX", false, "Dallas, TX"), null, "the state after a city narrows nothing");
});

test("any other place is matched as a whole word, so nothing is ruled out", () => {
  assert.deepEqual(matchPlace("Denver", false, "Denver, Colorado, United States"), { kind: "place", label: "Denver" });
  assert.deepEqual(matchPlace("Costa Mesa or Irvine", false, "Irvine, California"), { kind: "place", label: "Irvine" });
  assert.deepEqual(matchPlace("Madrid", false, "Madrid, Spain"), { kind: "place", label: "Madrid" });
  assert.deepEqual(matchPlace("São Paulo", false, "Sao Paulo, Brazil"), { kind: "place", label: "Sao Paulo" });
  assert.equal(matchPlace("LA", false, "Atlanta, GA"), null, "LA is Los Angeles, not part of Atlanta");
  assert.equal(matchPlace("Denver", false, "Denverton"), null);
});

test("remote is its own answer, not a place", () => {
  assert.deepEqual(matchPlace("Chicago", true, "Remote - US"), { kind: "remote", label: "Remote" });
  assert.equal(matchPlace("Chicago", false, "Remote - US"), null);
  assert.deepEqual(matchPlace("", true, "Remote"), { kind: "remote", label: "Remote" });
  assert.equal(matchPlace("", true, "New York, NY"), null);
  // Typing "remote" in the place box does not count as a place.
  assert.deepEqual(parsePlaces("remote"), []);
  // A place match is preferred over remote when both apply.
  assert.deepEqual(matchPlace("New York", true, "New York, NY or Remote"), { kind: "place", label: "New York" });
});

test("Los Angeles no longer matches every Californian or Canadian location", () => {
  assert.equal(matchPlace("Los Angeles", false, "San Mateo, CA United States"), null);
  assert.equal(matchPlace("LA", false, "Toronto, ON, CA"), null);
  assert.deepEqual(matchPlace("LA", false, "Los Angeles, CA"), { kind: "place", label: "Los Angeles" });
});

test("anywhere in the US matches US cities even when the posting omits the country, and not remote", () => {
  assert.deepEqual(matchPlace("anywhere in the US", false, "New York City"), { kind: "place", label: "Anywhere in the US" });
  assert.deepEqual(matchPlace("USA", false, "Costa Mesa, California, United States"), { kind: "place", label: "Anywhere in the US" });
  assert.equal(matchPlace("anywhere in the US", false, "Paris, France"), null);
  assert.equal(matchPlace("anywhere in the US", false, "Remote"), null);
});
