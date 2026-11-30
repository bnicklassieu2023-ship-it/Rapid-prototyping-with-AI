import "server-only";

import manualFile from "../../data/manual-postings.json";
import { BOARDS, type Board } from "./boards";
import { fromManualRows, type ManualRow } from "./manual";
import { htmlToText, type Posting } from "./posting";
import { livenessFromStatus, type Liveness } from "./verify";

const TIMEOUT_MS = 10_000;
const UA = "MatchWise student prototype (IE University course project)";

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": UA },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${url} answered HTTP ${response.status}`);
  return response.json();
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function asArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? (value.filter((v) => v && typeof v === "object") as Record<string, unknown>[]) : [];
}

// Field names follow each provider's public job board documentation.
async function readBoard(board: Board): Promise<Posting[]> {
  if (board.ats === "greenhouse") {
    const data = (await getJson(
      `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board.token)}/jobs?content=true`,
    )) as { jobs?: unknown };
    return asArray(data.jobs).map((job) => ({
      source: "greenhouse",
      id: `gh-${board.token}-${String(job.id)}`,
      employer: board.employer,
      title: str(job.title),
      url: str(job.absolute_url),
      location: str((job.location as { name?: unknown } | undefined)?.name),
      text: htmlToText(str(job.content)),
    }));
  }
  if (board.ats === "lever") {
    const data = await getJson(`https://api.lever.co/v0/postings/${encodeURIComponent(board.token)}?mode=json`);
    return asArray(data).map((job) => {
      const categories = (job.categories ?? {}) as { location?: unknown };
      const lists = asArray(job.lists)
        .map((list) => `${str(list.text)}\n${htmlToText(str(list.content))}`)
        .join("\n");
      return {
        source: "lever",
        id: `lv-${board.token}-${str(job.id)}`,
        employer: board.employer,
        title: str(job.text),
        url: str(job.hostedUrl),
        location: str(categories.location),
        text: [str(job.descriptionPlain), lists, str(job.additionalPlain)].join("\n"),
      };
    });
  }
  const data = (await getJson(
    `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(board.token)}?includeCompensation=true`,
  )) as { jobs?: unknown };
  return asArray(data.jobs)
    .filter((job) => job.isListed !== false)
    .map((job) => ({
      source: "ashby",
      id: `ab-${board.token}-${str(job.id)}`,
      employer: board.employer,
      title: str(job.title),
      url: str(job.jobUrl),
      location: str(job.location),
      text: str(job.descriptionPlain) || htmlToText(str(job.descriptionHtml)),
    }));
}

export function manualPostings(): Posting[] {
  return fromManualRows((manualFile as { postings: ManualRow[] }).postings);
}

export type Collected = { postings: Posting[]; failedBoards: string[] };

export async function collectPostings(): Promise<Collected> {
  const results = await Promise.allSettled(BOARDS.map((board) => readBoard(board)));
  const postings: Posting[] = manualPostings();
  const failedBoards: string[] = [];
  results.forEach((result, index) => {
    if (result.status === "fulfilled") postings.push(...result.value.filter((p) => p.title && p.url.startsWith("https://")));
    else failedBoards.push(BOARDS[index]!.employer);
  });
  return { postings, failedBoards };
}

// R4: one request per posting, before it is shown.
export async function checkLive(url: string): Promise<Liveness> {
  try {
    const response = await fetch(url, {
      method: "GET",
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "text/html" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await response.body?.cancel();
    return livenessFromStatus(response.status);
  } catch {
    return livenessFromStatus(null);
  }
}
