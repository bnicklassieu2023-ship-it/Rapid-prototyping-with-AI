import assert from "node:assert/strict";
import { test } from "node:test";

import type { Intake } from "./intake";
import { parseIntake } from "./intake";
import { evaluate, isEarlyCareer, matchPlace, MAX_LIVE_CHECKS, rankCandidates, SHORTLIST_SIZE } from "./match";
import type { Posting } from "./posting";

const junior: Intake = { field: "marketing", location: "New York, remote", year: "junior", needsSponsorship: false };

function posting(over: Partial<Posting>): Posting {
  return {
    source: "greenhouse",
    id: "x",
    employer: "Acme",
    title: "Marketing Intern, Summer 2027",
    url: "https://example.org/jobs/1",
    location: "New York, NY",
    text: "Apply by November 30, 2026. Candidates must be authorized to work in the United States.",
    ...over,
  };
}

test("R1: intake takes exactly the four answers and rejects anything else", () => {
  assert.deepEqual(parseIntake({ field: "marketing", location: "Boston", year: "junior", needsSponsorship: true }), {
    field: "marketing",
    location: "Boston",
    year: "junior",
    needsSponsorship: true,
  });
  assert.equal(parseIntake({ field: "marketing", location: "Boston", year: "recent_graduate", needsSponsorship: false })?.year, "recent_graduate");
  assert.equal(parseIntake({ field: "marketing", location: "Boston", year: "5th", needsSponsorship: true }), null);
  assert.equal(parseIntake({ field: "m", location: "Boston", year: "junior", needsSponsorship: false }), null);
  assert.equal(parseIntake({ field: "marketing", location: "Boston", year: "junior", needsSponsorship: "yes" }), null);
});

test("only internships and entry-level roles", () => {
  assert.equal(isEarlyCareer("Software Engineering Intern"), true);
  assert.equal(isEarlyCareer("2027 Summer Analyst Program"), true);
  assert.equal(isEarlyCareer("Senior Staff Engineer"), false);
});

test("places: aliases and remote", () => {
  assert.deepEqual(matchPlace("New York", "New York, NY"), { kind: "place", option: "new york" });
  assert.deepEqual(matchPlace("Chicago or remote", "Remote - US"), { kind: "remote", option: "remote" });
  assert.equal(matchPlace("Boston", "Austin, TX"), null);
});

test("a fitting posting becomes a card with a why line and an uncertain line (R8)", () => {
  const result = evaluate(posting({}), junior, "2026-11-01");
  assert.equal(result.kind, "card");
  if (result.kind !== "card") return;
  assert.match(result.card.why, /marketing/);
  assert.match(result.card.uncertain, /no class year/);
  assert.equal(result.card.deadline.state, "stated");
});

test("each exclusion has its own reason", () => {
  const cases: [Partial<Posting>, Partial<Intake>, string][] = [
    [{ title: "Marketing Manager" }, {}, "not_early_career"],
    [{ title: "Finance Intern" }, {}, "field"],
    [{ location: "Austin, TX" }, {}, "location"],
    [{ text: "Apply by October 1, 2026. Must be authorized to work in the US." }, {}, "deadline_passed"],
    [{ text: "Open to sophomores only. Must be authorized to work in the US." }, {}, "year"],
    [{ text: "We will not sponsor visas." }, { needsSponsorship: true }, "sponsorship"],
    [{ text: "We participate in E-Verify." }, {}, "work_auth_not_stated"],
  ];
  for (const [over, intakeOver, reason] of cases) {
    const result = evaluate(posting(over), { ...junior, ...intakeOver }, "2026-11-01");
    assert.equal(result.kind === "out" && result.reason, reason, JSON.stringify(over));
  }
});

test("recent graduate: left out of a class-year posting, shown where graduates or no year are named", () => {
  const grad: Intake = { ...junior, year: "recent_graduate" };
  const classYear = evaluate(posting({ text: "Open to juniors only. Must be authorized to work in the US." }), grad, "2026-11-01");
  assert.equal(classYear.kind === "out" && classYear.reason, "year");
  const named = evaluate(posting({ text: "Open to recent graduates. Must be authorized to work in the US." }), grad, "2026-11-01");
  assert.equal(named.kind, "card");
  const none = evaluate(posting({}), grad, "2026-11-01");
  assert.equal(none.kind, "card");
});

test("R9: ranking ignores who the employer is beyond a stable alphabetical tie-break", () => {
  const a = evaluate(posting({ employer: "Zeta", id: "z" }), junior, "2026-11-01");
  const b = evaluate(posting({ employer: "Alpha", id: "a" }), junior, "2026-11-01");
  const { candidates } = rankCandidates([a, b]);
  assert.deepEqual(candidates.map((c) => c.employer), ["Alpha", "Zeta"]);
  assert.equal(candidates[0]!.score, candidates[1]!.score);
});

test("R10: the shortlist size is ten (deck, 30 November 2026)", () => {
  assert.equal(SHORTLIST_SIZE, 10);
});

test("R4: at most 20 live checks per search, never fewer than the shortlist size", () => {
  assert.equal(MAX_LIVE_CHECKS, 20);
  assert.ok(MAX_LIVE_CHECKS >= SHORTLIST_SIZE);
});
