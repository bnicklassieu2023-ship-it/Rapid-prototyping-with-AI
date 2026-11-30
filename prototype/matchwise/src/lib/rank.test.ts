import assert from "node:assert/strict";
import test from "node:test";

import { PARAMETER_IDS } from "./parameters";
import { collectSourceUrls, prepareResearch } from "./rank";

const posting = "https://www.linkedin.com/jobs/view/4482877831";
const otherPosting = "https://es.linkedin.com/jobs/view/finance-intern-at-other-4463343713";
const person = "https://www.linkedin.com/in/ie-alumna";

function scores(overrides: Record<string, number | null> = {}) {
  return Object.fromEntries(
    PARAMETER_IDS.map((id) => [
      id,
      {
        score: overrides[id] ?? null,
        reason:
          overrides[id] === undefined || overrides[id] === null
            ? "Not found on the pages opened."
            : "The opened posting supports this score.",
      },
    ]),
  );
}

function weights(values: number[]) {
  return PARAMETER_IDS.map((id, index) => ({
    id,
    weight: values[index],
    why: `This student makes ${id} matter at this level.`,
  }));
}

function job(partial: Record<string, unknown> = {}) {
  return {
    title: "Marketing intern",
    employer: "Example Co",
    city: "Madrid",
    url: posting,
    salary_note: "",
    summary_reason:
      "The opened posting is a marketing internship in Madrid and matches the student.",
    scores: scores({ role_fit: 80, city: 90 }),
    alumni: [],
    ...partial,
  };
}

test("keeps an opened LinkedIn job and ranks by the weights", () => {
  const result = prepareResearch(
    {
      search_note: "Anuncios de LinkedIn abiertos.",
      weights: weights([10, 10, 10, 40, 0, 30]),
      jobs: [
        job(),
        job({
          title: "Finance intern",
          employer: "Other Co",
          url: otherPosting,
          summary_reason:
            "The opened posting is finance work in Madrid, a weaker role match.",
          scores: scores({ role_fit: 40, city: 90 }),
        }),
      ],
    },
    [posting, otherPosting],
  );

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.jobs.length, 2);
  assert.equal(result.jobs[0]?.employer, "Example Co");
  assert.equal(result.jobs[0]?.rank, 1);
  assert.equal(result.jobs[0]?.weightedScore, 84.3);
  assert.equal(result.jobs[1]?.weightedScore, 61.4);
  assert.equal(result.jobs[0]?.scores.salary.used, false);
});

test("drops a non-LinkedIn URL and an invented LinkedIn job", () => {
  const result = prepareResearch(
    {
      search_note: "",
      weights: weights([20, 20, 20, 20, 10, 10]),
      jobs: [
        job({ url: "https://jobs.ashbyhq.com/exampleco/role-1" }),
        job({ url: "https://www.linkedin.com/jobs/view/9999999999" }),
        job({ url: "https://www.linkedin.com/jobs/search/?keywords=marketing" }),
        job({ url: "https://www.linkedin.com/in/someone" }),
      ],
    },
    [
      "https://jobs.ashbyhq.com/exampleco/role-1",
      "https://www.linkedin.com/jobs/search/?keywords=marketing",
      "https://www.linkedin.com/in/someone",
      posting,
    ],
  );
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.jobs, []);
  assert.equal(result.dropped, 4);
});

test("drops an invented LinkedIn person and keeps a cited one", () => {
  const result = prepareResearch(
    {
      search_note: "",
      weights: weights([10, 10, 10, 40, 0, 30]),
      jobs: [
        job({
          alumni: [
            {
              name: "Invented Person",
              linkedin_url: "https://www.linkedin.com/in/invented-person",
              role: "Manager",
            },
            {
              name: "A Real Alum",
              linkedin_url: person,
              role: "Brand manager",
            },
          ],
        }),
      ],
    },
    [posting, person],
  );
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.jobs[0]?.alumni.length, 1);
  assert.equal(result.jobs[0]?.alumni[0]?.name, "A Real Alum");
});

test("rejects a run that does not explain weights", () => {
  const result = prepareResearch(
    {
      search_note: "",
      weights: weights([10, 10, 10, 40, 0, 30]).map((item) => ({
        ...item,
        why: "short",
      })),
      jobs: [],
    },
    [],
  );
  assert.equal(result.ok, false);
});

test("source collection ignores a URL that appears only in the final answer", () => {
  const urls = collectSourceUrls({
    citations: [posting],
    output: [
      {
        type: "message",
        content: [
          {
            type: "output_text",
            text: "https://jobs.ashbyhq.com/invented/only-in-the-answer",
            annotations: [{ type: "url_citation", url: person }],
          },
        ],
      },
    ],
  });
  assert.deepEqual(urls.sort(), [person, posting].sort());
});
