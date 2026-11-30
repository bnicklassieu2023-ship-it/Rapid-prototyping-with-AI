import "server-only";

import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { IE_FACTS } from "./ie-facts";
import { linkedinJobPosting, prepareResearch, type RankedJob, type Weight } from "./rank";
import { weightsForStudent } from "./student-weights";
import type { Answers } from "./questions";
import type { ParameterId } from "./parameters";

const AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const execFileAsync = promisify(execFile);

const STOP = new Set([
  "para",
  "como",
  "este",
  "esta",
  "quiero",
  "buscar",
  "trabajo",
  "empleo",
  "unos",
  "unas",
  "sobre",
  "desde",
  "donde",
  "tambien",
  "también",
  "puedo",
  "tiene",
  "tengo",
  "hacer",
  "tipo",
]);

export type LinkedInSearch = {
  code: "ok" | "empty";
  message: string;
  weights: Weight[] | null;
  jobs: RankedJob[];
  citations: string[];
  dropped: number;
  searchNote: string;
};

type OpenedJob = {
  id: string;
  url: string;
  title: string;
  employer: string;
  city: string;
  description: string;
  salaryNote: string;
};

function decodeText(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function field(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  return match?.[1] ? decodeText(match[1]) : "";
}

function usablePage(text: string) {
  return (
    text.length > 800 &&
    !text.includes("authwall") &&
    !text.includes("_0x26bb58") &&
    (text.includes("jobPosting") || text.includes("topcard") || text.includes("jobs/view"))
  );
}

async function getHtml(url: string) {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": AGENT,
        Accept: "text/html",
        "Accept-Language": "es-ES,es;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
    });
    if (response.ok) {
      const text = await response.text();
      if (usablePage(text)) return text;
    }
  } catch {
  }
  try {
    const { stdout } = await execFileAsync(
      "curl",
      [
        "-sL",
        "--max-time",
        "20",
        "-A",
        AGENT,
        "-H",
        "Accept: text/html",
        "-H",
        "Accept-Language: es-ES,es;q=0.9",
        url,
      ],
      { maxBuffer: 2_000_000 },
    );
    return usablePage(stdout) ? stdout : null;
  } catch {
    return null;
  }
}

function keywords(answers: Answers) {
  const words = `${answers.work} ${answers.job_type}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !STOP.has(word));
  const unique = [...new Set(words)].slice(0, 5);
  return unique.length > 0 ? unique.join(" ") : "empleo";
}

function locationQuery(answers: Answers) {
  const city = answers.city.toLowerCase();
  if (city.includes("barcelona")) return "Barcelona";
  if (city.includes("londres") || city.includes("london")) return "London";
  if (city.includes("segovia")) return "Segovia";
  return "Madrid";
}

function words(text: string) {
  return new Set(
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 3 && !STOP.has(word)),
  );
}

function overlap(left: string, right: string) {
  const bag = words(right);
  return [...words(left)].filter((word) => bag.has(word)).slice(0, 6);
}

function scoreFromOverlap(matches: string[], foundLabel: string, missingLabel: string) {
  if (matches.length === 0) {
    return { score: 25, reason: missingLabel };
  }
  return {
    score: Math.min(95, 40 + matches.length * 12),
    reason: `${foundLabel}: ${matches.join(", ")}.`,
  };
}

function blank(reason: string) {
  return { score: null, reason };
}

function buildJob(job: OpenedJob, answers: Answers, weights: Weight[]) {
  const page = `${job.title} ${job.employer} ${job.description}`;
  const role = scoreFromOverlap(
    overlap(`${answers.work} ${answers.skills}`, page),
    "El anuncio abierto repite estas palabras del alumno",
    `El anuncio abierto «${job.title}» no repite las palabras del trabajo que busca.`,
  );
  const person = scoreFromOverlap(
    overlap(`${answers.liked} ${answers.stage}`, page),
    "El anuncio abierto toca lo que contó de la universidad",
    "El anuncio abierto no menciona lo que dijo que le gustó en la universidad.",
  );
  const wanted = answers.city.toLowerCase();
  const place = job.city.toLowerCase();
  const cityHit =
    (wanted.includes("madrid") && place.includes("madrid")) ||
    (wanted.includes("barcelona") && place.includes("barcelona")) ||
    ((wanted.includes("londres") || wanted.includes("london")) &&
      (place.includes("london") || place.includes("londres"))) ||
    (wanted.includes("segovia") && place.includes("segovia"));
  const city = cityHit
    ? {
        score: 92,
        reason: `El anuncio abierto dice la ubicación «${job.city}», y el alumno pidió ${answers.city}.`,
      }
    : {
        score: 20,
        reason: `El anuncio abierto dice «${job.city}». El alumno pidió ${answers.city}.`,
      };
  const salary = job.salaryNote
    ? {
        score: 50,
        reason: `El anuncio abierto menciona el salario: ${job.salaryNote}`,
      }
    : blank("El anuncio de LinkedIn no publica el salario.");
  const fact = IE_FACTS.find(
    (item) =>
      job.employer.length >= 4 &&
      item.text.toLowerCase().includes(job.employer.toLowerCase()),
  );
  const relationship = fact
    ? {
        score: 70,
        reason: `${job.employer} aparece en una página de IE ya consultada: ${fact.sourceUrl}`,
      }
    : blank(
        "Esta empresa no aparece en las páginas de IE que ya tenemos. No se inventa una relación.",
      );
  const alumni = blank(
    "No se ha abierto ningún perfil de LinkedIn de antiguos alumnos en esta empresa.",
  );
  const scores = {
    ie_relationship: relationship,
    ie_alumni: alumni,
    person_fit: person,
    role_fit: role,
    salary,
    city,
  } satisfies Record<ParameterId, { score: number | null; reason: string }>;
  return {
    title: job.title,
    employer: job.employer,
    city: job.city,
    url: job.url,
    salary_note: job.salaryNote,
    summary_reason: `Anuncio abierto en LinkedIn: «${job.title}» en ${job.employer}, ${job.city}.`,
    scores,
    alumni: [],
    weights,
  };
}

export async function searchLinkedIn(answers: Answers): Promise<LinkedInSearch> {
  const weights = weightsForStudent(answers);
  const query = new URL(
    "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search",
  );
  query.searchParams.set("keywords", keywords(answers));
  query.searchParams.set("location", locationQuery(answers));
  query.searchParams.set("start", "0");
  const list = await getHtml(query.toString());
  if (!list) {
    return {
      code: "empty",
      message:
        "LinkedIn no ha dejado abrir la lista de anuncios. No se listan empleos.",
      weights,
      jobs: [],
      citations: [],
      dropped: 0,
      searchNote: "",
    };
  }
  const ids = [
    ...new Set([...list.matchAll(/(?:jobPosting:|\/jobs\/view\/[^"'\s]*?)(\d{6,})/g)].map((match) => match[1])),
  ].slice(0, 8);
  const opened: OpenedJob[] = [];
  for (const id of ids) {
    if (!id) continue;
    await new Promise((resolve) => setTimeout(resolve, 200));
    const url = `https://www.linkedin.com/jobs/view/${id}`;
    const html = await getHtml(url);
    if (!html || !html.includes("topcard")) continue;
    const title =
      field(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i) ||
      field(html, /top-card-layout__title[^>]*>([\s\S]*?)<\//i);
    const employer = field(
      html,
      /topcard__org-name-link[^>]*>([\s\S]*?)<\/a>/i,
    );
    const city = field(html, /topcard__flavor--bullet[^>]*>([\s\S]*?)<\/span>/i);
    const description = field(
      html,
      /show-more-less-html__markup[\s\S]*?>([\s\S]*?)<\/div>/i,
    ).slice(0, 4000);
    const pay = description.match(/[^.]{0,80}(?:€|euros|salario|retribuci[oó]n)[^.]{0,80}/i);
    if (title.length < 2 || employer.length < 2) continue;
    const canonical = linkedinJobPosting(url);
    if (!canonical) continue;
    opened.push({
      id,
      url: canonical,
      title,
      employer,
      city: city || "No figura en la oferta",
      description,
      salaryNote: pay?.[0]?.trim() ?? "",
    });
  }
  if (opened.length === 0) {
    return {
      code: "empty",
      message:
        "Se ha buscado en LinkedIn y no se ha podido abrir ningún anuncio concreto. No se listan empleos.",
      weights,
      jobs: [],
      citations: [],
      dropped: ids.length,
      searchNote: "LinkedIn no ha devuelto un anuncio que se pudiera abrir.",
    };
  }
  const prepared = prepareResearch(
    {
      search_note: `Se han abierto ${opened.length} anuncios públicos de LinkedIn.`,
      weights,
      jobs: opened.map((job) => {
        const shaped = buildJob(job, answers, weights);
        return {
          title: shaped.title,
          employer: shaped.employer,
          city: shaped.city,
          url: shaped.url,
          salary_note: shaped.salary_note,
          summary_reason: shaped.summary_reason,
          scores: shaped.scores,
          alumni: shaped.alumni,
        };
      }),
    },
    opened.map((job) => job.url),
  );
  if (!prepared.ok) {
    return {
      code: "empty",
      message: prepared.message,
      weights,
      jobs: [],
      citations: opened.map((job) => job.url),
      dropped: 0,
      searchNote: "",
    };
  }
  return {
    code: prepared.jobs.length > 0 ? "ok" : "empty",
    message:
      prepared.jobs.length > 0
        ? `Hay ${prepared.jobs.length} anuncios de LinkedIn abiertos y ordenados. No hay otros portales.`
        : "Ningún anuncio de LinkedIn ha pasado la comprobación. No se listan empleos.",
    weights: prepared.weights,
    jobs: prepared.jobs,
    citations: opened.map((job) => job.url),
    dropped: prepared.dropped,
    searchNote: prepared.searchNote,
  };
}
