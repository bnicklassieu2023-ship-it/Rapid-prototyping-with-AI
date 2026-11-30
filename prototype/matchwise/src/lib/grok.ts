import "server-only";

import OpenAI from "openai";

import { GROK_MODEL, XAI_BASE_URL, hasGrok } from "@/lib/env";
import { factsForPrompt } from "@/lib/ie-facts";
import { PARAMETERS } from "@/lib/parameters";
import { QUESTIONS, type Answers } from "@/lib/questions";
import { researchSchema } from "@/lib/research-schema";
import {
  collectSourceUrls,
  outputText,
  prepareResearch,
  type RankedJob,
  type Weight,
} from "@/lib/rank";

const SYSTEM = `You research current job openings for one IE University student. Use the web search tool. Open the pages. Then return JSON that matches the schema.

Rules:
- Return at most 10 openings that are posted now. Fewer is correct. Zero is correct.
- Every job url must be a page you opened in this search. Use the posting itself when you can find it: company career pages, Ashby, Greenhouse, Lever, public job boards in Madrid or Spain, or the employer's own site.
- Do not invent a job, a salary, a person, a headcount, or a URL.
- Do not use a search-results page as the job url.
- salary.score is null when the posting does not list pay, or when the student did not name a pay range. Say that in the reason. Do not guess a number.
- For every parameter, score from 0 to 100 only when the pages you opened support it. Use null when you did not find the fact. Null is not zero.
- ie_relationship is how close IE's own recruiting relationship with that employer looks, from pages you opened. A name in an old IE report is a lead, not a current job, and not a high score by itself.
- ie_alumni is how many people from IE appear to work there, from pages you opened. If you cannot find a count, use null. Do not invent a count.
- person_fit is the student against the employer. role_fit is the student against the posting text. city is the job city against the cities they named.
- weights are the importance of the six parameters for THIS student. Read their answers and what the search actually found. A student with no network, a student who is just starting, and a student whose family can make an introduction should not get the same weights. The six weights should add up to 100. why is one or two sentences.
- alumni is up to 3 people who went to IE and work at that employer. Include someone only if you opened a public LinkedIn profile URL that starts with https://www.linkedin.com/in/ and that page supports the IE link and the employer. If you find none, return an empty array.
- summary_reason is two or three sentences grounded in pages you opened.
- Write in plain English.`;

export type GrokRun = {
  code: "ok" | "empty" | "error";
  message: string;
  weights: Weight[] | null;
  jobs: RankedJob[];
  citations: string[];
  dropped: number;
  searchNote: string;
};

export async function researchWithGrok(answers: Answers): Promise<GrokRun> {
  if (!hasGrok()) {
    throw new Error("Grok no está conectado.");
  }

  const client = new OpenAI({
    apiKey: process.env.XAI_API_KEY,
    baseURL: XAI_BASE_URL,
    timeout: 180_000,
  });

  const student = QUESTIONS.map(
    (question, index) => `${index + 1}. ${question.prompt}\n${answers[question.id]}`,
  ).join("\n\n");

  const factors = PARAMETERS.map(
    (item) => `- ${item.id}: ${item.meaning}`,
  ).join("\n");

  const response = await client.responses.create({
    model: GROK_MODEL,
    reasoning: { effort: "medium" },
    tools: [{ type: "web_search" }],
    input: [
      { role: "system", content: SYSTEM },
      {
        role: "user",
        content: `Student answers:\n\n${student}\n\nFactors to weight and score:\n${factors}\n\nBackground from IE's own pages. This is not a live job list. Do not score from it unless your search opens a page that supports the point.\n\n${factsForPrompt()}`,
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "job_ranking",
        strict: true,
        schema: researchSchema,
      },
    },
  });

  const citations = collectSourceUrls(response);
  const text = outputText(response);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      code: "error",
      message: "Grok ha respondido, pero no era un JSON utilizable. No se muestran empleos.",
      weights: null,
      jobs: [],
      citations,
      dropped: 0,
      searchNote: "",
    };
  }

  const prepared = prepareResearch(parsed, citations);
  if (!prepared.ok) {
    return {
      code: "error",
      message: prepared.message,
      weights: null,
      jobs: [],
      citations,
      dropped: 0,
      searchNote: "",
    };
  }

  if (prepared.jobs.length === 0) {
    const extra =
      prepared.dropped > 0
        ? ` ${prepared.dropped} ${prepared.dropped === 1 ? "oferta citada se ha quedado" : "ofertas citadas se han quedado"} fuera porque el enlace no estaba en las páginas que Grok abrió, o porque las puntuaciones estaban vacías.`
        : "";
    return {
      code: "empty",
      message: `Grok ha buscado. Ninguna oferta ha superado la comprobación de la fuente.${extra}`,
      weights: prepared.weights,
      jobs: [],
      citations,
      dropped: prepared.dropped,
      searchNote: prepared.searchNote,
    };
  }

  const droppedNote =
    prepared.dropped > 0
      ? ` ${prepared.dropped} ${prepared.dropped === 1 ? "oferta más se ha quedado" : "ofertas más se han quedado"} fuera porque el enlace no estaba en las páginas que Grok abrió, o porque las puntuaciones estaban vacías.`
      : "";

  return {
    code: "ok",
    message: `Grok ha ordenado ${prepared.jobs.length} ${prepared.jobs.length === 1 ? "oferta cuyo enlace estaba" : "ofertas cuyos enlaces estaban"} en las páginas que abrió.${droppedNote}`,
    weights: prepared.weights,
    jobs: prepared.jobs,
    citations,
    dropped: prepared.dropped,
    searchNote: prepared.searchNote,
  };
}
