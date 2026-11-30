import assert from "node:assert/strict";
import { test } from "node:test";

import { FIELDS, fieldById, matchKeywords } from "./fields";

test("ten fields, unique ids, each with keywords", () => {
  assert.equal(FIELDS.length, 10);
  assert.equal(new Set(FIELDS.map((f) => f.id)).size, 10);
  for (const f of FIELDS) assert.ok(f.keywords.length > 0, f.id);
  assert.equal(fieldById("intern"), null);
  assert.equal(fieldById("marketing")?.label, "Marketing");
});

test("keywords match whole words and phrases, any case, with a plural", () => {
  const kw = (id: string) => fieldById(id)!.keywords;
  assert.deepEqual(matchKeywords(kw("marketing"), "Digital Marketing Intern"), ["marketing"]);
  assert.deepEqual(matchKeywords(kw("software_engineering"), "Analyst, Early Career (Full-Stack)"), ["full stack"]);
  assert.deepEqual(matchKeywords(kw("sales_bd"), "Business Development Representative"), ["business development"]);
  assert.deepEqual(matchKeywords(kw("people_hr"), "HR Intern"), ["HR"]);
  assert.deepEqual(matchKeywords(kw("design"), "UX/UI Design Intern"), ["design", "UX", "UI"]);
  assert.deepEqual(matchKeywords(kw("data_analytics"), "Data Analysts Program"), ["data", "analyst"]);
});

test("keywords do not match inside other words", () => {
  const kw = (id: string) => fieldById(id)!.keywords;
  assert.deepEqual(matchKeywords(kw("software_engineering"), "Electrical Engineering Co-Op"), []);
  assert.deepEqual(matchKeywords(kw("sales_bd"), "Accounting Intern"), []);
  assert.deepEqual(matchKeywords(kw("people_hr"), "Chrome Extension Intern"), []);
  assert.deepEqual(matchKeywords(kw("design"), "Build Tools Intern"), []);
});

test("matching uses the keywords, not the label text", () => {
  // "Management" is in the label "Product Management" but is not a keyword.
  assert.deepEqual(matchKeywords(fieldById("product_management")!.keywords, "Management Trainee"), []);
  // "Analytics" is in the label "Data & Analytics" and is a keyword; "&" is not.
  assert.deepEqual(matchKeywords(fieldById("data_analytics")!.keywords, "R&D Intern"), []);
});
