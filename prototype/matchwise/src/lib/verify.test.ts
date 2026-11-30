import assert from "node:assert/strict";
import { test } from "node:test";

import {
  classifyWorkAuth,
  eligibleFor,
  extractDeadline,
  extractEligibility,
  extractWorkAuth,
  livenessFromStatus,
  parseDate,
  workAuthFromWording,
} from "./verify";

test("R4: 404 and 410 are dead, 200 is live, no answer is not live", () => {
  assert.equal(livenessFromStatus(200).live, true);
  assert.equal(livenessFromStatus(404).live, false);
  assert.equal(livenessFromStatus(410).live, false);
  assert.equal(livenessFromStatus(403).live, false);
  assert.equal(livenessFromStatus(null).live, false);
});

test("dates in the formats postings use", () => {
  assert.equal(parseDate("Apply by October 23, 2026."), "2026-10-23");
  assert.equal(parseDate("Deadline: Oct. 7th 2026"), "2026-10-07");
  assert.equal(parseDate("Applications close 23 October 2026"), "2026-10-23");
  assert.equal(parseDate("closing date 2026-11-02"), "2026-11-02");
  assert.equal(parseDate("submit by 11/2/2026"), "2026-11-02");
  assert.equal(parseDate("Sept 30, 2026"), "2026-09-30");
  assert.equal(parseDate("February 31, 2026"), null);
});

test("R5: a stated deadline is compared with today, and today still counts", () => {
  const text = "Great role. Applications close on October 7, 2026 at 11:59 PM ET.";
  const onDay = extractDeadline(text, "2026-10-07");
  assert.equal(onDay.state, "stated");
  if (onDay.state === "stated") {
    assert.equal(onDay.passed, false);
    assert.equal(onDay.daysLeft, 0);
  }
  const after = extractDeadline(text, "2026-10-08");
  assert.equal(after.state === "stated" && after.passed, true);
});

test("R6: no deadline cue means not stated, never open", () => {
  assert.deepEqual(extractDeadline("Join our summer 2027 program in New York.", "2026-10-07"), { state: "not_stated" });
  // A date that is not a deadline (a start date) does not count.
  assert.deepEqual(extractDeadline("The internship starts June 1, 2027.", "2026-10-07"), { state: "not_stated" });
});

test("R7: work authorisation is quoted and classified", () => {
  assert.equal(classifyWorkAuth("We will not sponsor applicants for employment visa status."), "will_not_sponsor");
  assert.equal(classifyWorkAuth("Candidates must be able to work without current or future sponsorship."), "will_not_sponsor");
  assert.equal(classifyWorkAuth("Must be legally eligible to work in the U.S."), "must_be_authorized");
  assert.equal(classifyWorkAuth("Visa sponsorship is available for this role."), "may_sponsor");
  assert.equal(classifyWorkAuth("This role requires a U.S. Person."), "us_person_required");

  const auth = extractWorkAuth("About us. We are hiring interns. We will not sponsor visas for this role. Apply now.");
  assert.equal(auth.state, "quoted");
  if (auth.state === "quoted") assert.equal(auth.quote, "We will not sponsor visas for this role.");
});

test("R7: E-Verify on its own is treated as not stated", () => {
  assert.deepEqual(extractWorkAuth("We participate in E-Verify. We value diversity."), { state: "not_stated" });
  assert.deepEqual(workAuthFromWording("This employer participates in E-Verify."), { state: "not_stated" });
  assert.deepEqual(workAuthFromWording(null), { state: "not_stated" });
  // Answer key run01-6: words about sponsorship inside the E-Verify clause are not an answer.
  assert.deepEqual(workAuthFromWording("E-Verify mention only, which is not a sponsorship statement"), { state: "not_stated" });
  // A sponsorship answer outside the E-Verify clause still counts.
  const both = extractWorkAuth("We participate in E-Verify; we will not sponsor visas for this role.");
  assert.equal(both.state === "quoted" && both.stance, "will_not_sponsor");
  const before = workAuthFromWording("Must be authorized to work in the US. We participate in E-Verify");
  assert.equal(before.state === "quoted" && before.stance, "must_be_authorized");
});

test("class year: rising senior means a current junior", () => {
  const rising = extractEligibility("Open to rising seniors graduating in 2028.");
  assert.deepEqual(rising.state === "named" && rising.years, ["junior"]);
  const soph = extractEligibility("Applicants must have sophomore standing.");
  assert.deepEqual(soph.state === "named" && soph.years, ["sophomore"]);
  // "Senior Manager" is a job title, not a class year.
  assert.deepEqual(extractEligibility("You will report to a Senior Manager. Students welcome."), { state: "not_stated" });
});

test("recent graduate: graduates named, or no year named, is allowed; a current class year is not", () => {
  const grads = extractEligibility("Open to seniors and recent graduates.");
  assert.deepEqual(grads.state === "named" && grads.years, ["senior", "recent_graduate"]);
  assert.equal(eligibleFor(grads, "recent_graduate"), true);
  assert.equal(eligibleFor(grads, "senior"), true);
  assert.equal(eligibleFor(grads, "junior"), false);

  assert.equal(eligibleFor(extractEligibility("Candidates must have junior standing."), "recent_graduate"), false);
  assert.equal(eligibleFor(extractEligibility("Open to rising seniors graduating in 2028."), "recent_graduate"), false);
  assert.equal(eligibleFor({ state: "not_stated" }, "recent_graduate"), true);

  // "Undergraduates" and a graduation date describe current students, not graduates.
  assert.deepEqual(extractEligibility("Open to undergraduates graduating in May 2028."), { state: "not_stated" });

  // A posting that names only graduates does not newly shut out current students.
  const newGrads = extractEligibility("This program is open to new graduates.");
  assert.deepEqual(newGrads.state === "named" && newGrads.years, ["recent_graduate"]);
  assert.equal(eligibleFor(newGrads, "recent_graduate"), true);
  assert.equal(eligibleFor(newGrads, "senior"), true);
});
