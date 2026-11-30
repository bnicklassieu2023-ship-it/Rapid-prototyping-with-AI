import { PARAMETER_IDS } from "@/lib/parameters";

const score = {
  type: "object",
  properties: {
    score: { type: ["number", "null"] },
    reason: { type: "string" },
  },
  required: ["score", "reason"],
  additionalProperties: false,
} as const;

const scoreProperties = Object.fromEntries(
  PARAMETER_IDS.map((id) => [id, score]),
);

export const researchSchema = {
  type: "object",
  properties: {
    search_note: { type: "string" },
    weights: {
      type: "array",
      minItems: 6,
      maxItems: 6,
      items: {
        type: "object",
        properties: {
          id: { type: "string", enum: [...PARAMETER_IDS] },
          weight: { type: "number", minimum: 0, maximum: 100 },
          why: { type: "string" },
        },
        required: ["id", "weight", "why"],
        additionalProperties: false,
      },
    },
    jobs: {
      type: "array",
      maxItems: 10,
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          employer: { type: "string" },
          city: { type: "string" },
          url: { type: "string" },
          salary_note: { type: "string" },
          summary_reason: { type: "string" },
          scores: {
            type: "object",
            properties: scoreProperties,
            required: [...PARAMETER_IDS],
            additionalProperties: false,
          },
          alumni: {
            type: "array",
            maxItems: 3,
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                linkedin_url: { type: "string" },
                role: { type: "string" },
              },
              required: ["name", "linkedin_url", "role"],
              additionalProperties: false,
            },
          },
        },
        required: [
          "title",
          "employer",
          "city",
          "url",
          "salary_note",
          "summary_reason",
          "scores",
          "alumni",
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["search_note", "weights", "jobs"],
  additionalProperties: false,
} as const;
