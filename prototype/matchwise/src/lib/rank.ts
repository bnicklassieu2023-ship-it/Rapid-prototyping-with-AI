import { PARAMETER_IDS, type ParameterId } from "./parameters";

export type Weight = {
  id: ParameterId;
  weight: number;
  why: string;
};

export type ParameterScore = {
  score: number | null;
  reason: string;
  used: boolean;
};

export type AlumniProfile = {
  name: string;
  linkedinUrl: string;
  role: string;
};

export type RankedJob = {
  rank: number;
  title: string;
  employer: string;
  city: string;
  url: string;
  salaryNote: string;
  summaryReason: string;
  weightedScore: number;
  scores: Record<ParameterId, ParameterScore>;
  alumni: AlumniProfile[];
};

export type PrepareOk = {
  ok: true;
  weights: Weight[];
  jobs: RankedJob[];
  dropped: number;
  searchNote: string;
};

export type PrepareResult = PrepareOk | { ok: false; message: string };

const BAD_TEXT =
  /^(unknown|n\/a|na|none|null|tbd|test|sample|example|job|position|role|alumni|john doe|jane doe)$/i;

export function urlKey(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "example.com" || host === "localhost") return null;
  if (
    (host === "google.com" || host.endsWith(".google.com")) &&
    url.pathname.startsWith("/search")
  ) {
    return null;
  }
  const path = url.pathname.replace(/\/$/, "") || "/";
  const params = new URLSearchParams(url.search);
  for (const key of [...params.keys()]) {
    if (key.startsWith("utm_") || key === "ref" || key === "trk") {
      params.delete(key);
    }
  }
  const search = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return `${host}${path}${search ? `?${search}` : ""}`;
}

export function linkedinJobPosting(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host !== "linkedin.com" && !host.endsWith(".linkedin.com")) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts[0] !== "jobs" || parts[1] !== "view" || !parts[2]) return null;
  const last = decodeURIComponent(parts[parts.length - 1] ?? "");
  const id = last.match(/(\d{6,})/);
  if (!id) return null;
  return `https://www.linkedin.com/jobs/view/${id[1]}`;
}

export function linkedinProfile(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (host !== "linkedin.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts[0] !== "in" || !parts[1]) return null;
  const slug = decodeURIComponent(parts[1]).toLowerCase();
  if (!/^[a-z0-9\-_%]+$/.test(slug)) return null;
  if (slug === "example" || slug === "test") return null;
  return `https://www.linkedin.com/in/${slug}`;
}

function sourceIndex(citations: string[]) {
  const pages = new Set<string>();
  const people = new Set<string>();
  for (const citation of citations) {
    const key = urlKey(citation);
    if (key) pages.add(key);
    const profile = linkedinProfile(citation);
    if (profile) people.add(profile);
  }
  return { pages, people };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function usableScore(value: unknown, reason: string): number | null {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < 0 || value > 100) return null;
  if (reason.length < 8) return null;
  return value;
}

export function prepareResearch(
  raw: unknown,
  citations: string[],
): PrepareResult {
  const body = asRecord(raw);
  if (!body || !Array.isArray(body.weights) || !Array.isArray(body.jobs)) {
    return {
      ok: false,
      message:
        "La respuesta no era una lista de empleos. No se muestran empleos.",
    };
  }

  if (body.weights.length !== PARAMETER_IDS.length) {
    return {
      ok: false,
      message:
        "No se ha fijado un peso para cada factor. No se muestran empleos.",
    };
  }

  const weights: Weight[] = [];
  const seen = new Set<string>();
  for (const item of body.weights) {
    const record = asRecord(item);
    if (!record) {
      return {
        ok: false,
        message: "Los pesos estaban incompletos. No se muestran empleos.",
      };
    }
    const id = cleanText(record.id);
    if (!PARAMETER_IDS.includes(id as ParameterId) || seen.has(id)) {
      return {
        ok: false,
        message: "Los pesos no coincidían con los seis factores. No se muestran empleos.",
      };
    }
    const weight = record.weight;
    const why = cleanText(record.why);
    if (typeof weight !== "number" || !Number.isFinite(weight) || weight < 0 || weight > 100) {
      return {
        ok: false,
        message: "Un peso no es una puntuación de 0 a 100. No se muestran empleos.",
      };
    }
    if (why.length < 8) {
      return {
        ok: false,
        message: "Un peso no tiene explicación. No se muestran empleos.",
      };
    }
    seen.add(id);
    weights.push({ id: id as ParameterId, weight, why });
  }

  if (weights.reduce((sum, item) => sum + item.weight, 0) <= 0) {
    return {
      ok: false,
      message: "Todos los pesos están a cero. No se muestran empleos.",
    };
  }

  const sources = sourceIndex(citations);
  let dropped = 0;
  const ranked: Omit<RankedJob, "rank">[] = [];

  for (const item of body.jobs) {
    const record = asRecord(item);
    if (!record) {
      dropped += 1;
      continue;
    }
    const title = cleanText(record.title);
    const employer = cleanText(record.employer);
    const summaryReason = cleanText(record.summary_reason);
    const url = cleanText(record.url);
    const jobUrl = linkedinJobPosting(url);
    const opened =
      jobUrl !== null &&
      citations.some((citation) => linkedinJobPosting(citation) === jobUrl);
    if (
      title.length < 2 ||
      employer.length < 2 ||
      BAD_TEXT.test(title) ||
      BAD_TEXT.test(employer) ||
      summaryReason.length < 20 ||
      !opened ||
      !jobUrl
    ) {
      dropped += 1;
      continue;
    }

    const scoreRecord = asRecord(record.scores);
    if (!scoreRecord) {
      dropped += 1;
      continue;
    }

    const scores = {} as Record<ParameterId, ParameterScore>;
    let scoredWeight = 0;
    let scoredTotal = 0;
    let shapeOk = true;
    for (const id of PARAMETER_IDS) {
      const cell = asRecord(scoreRecord[id]);
      if (!cell) {
        shapeOk = false;
        break;
      }
      const reason = cleanText(cell.reason);
      const score = usableScore(cell.score, reason);
      const weight = weights.find((entry) => entry.id === id)?.weight ?? 0;
      const used = score !== null && weight > 0;
      if (used && score !== null) {
        scoredWeight += weight;
        scoredTotal += score * weight;
      }
      scores[id] = { score, reason, used };
    }
    if (!shapeOk || scoredWeight === 0) {
      dropped += 1;
      continue;
    }

    const alumni: AlumniProfile[] = [];
    const seenPeople = new Set<string>();
    if (Array.isArray(record.alumni)) {
      for (const person of record.alumni) {
        if (alumni.length === 3) break;
        const profile = asRecord(person);
        if (!profile) continue;
        const name = cleanText(profile.name);
        const role = cleanText(profile.role);
        const linkedinUrl = linkedinProfile(cleanText(profile.linkedin_url));
        if (
          name.length < 2 ||
          BAD_TEXT.test(name) ||
          !linkedinUrl ||
          !sources.people.has(linkedinUrl) ||
          seenPeople.has(linkedinUrl)
        ) {
          continue;
        }
        seenPeople.add(linkedinUrl);
        alumni.push({ name, linkedinUrl, role });
      }
    }

    const city = cleanText(record.city);
    ranked.push({
      title,
      employer,
      city: city || "No figura en la oferta",
      url: jobUrl,
      salaryNote: cleanText(record.salary_note),
      summaryReason,
      weightedScore: Math.round((scoredTotal / scoredWeight) * 10) / 10,
      scores,
      alumni,
    });
  }

  ranked.sort((a, b) => {
    if (b.weightedScore !== a.weightedScore) return b.weightedScore - a.weightedScore;
    return a.employer.localeCompare(b.employer);
  });

  return {
    ok: true,
    weights,
    jobs: ranked.slice(0, 10).map((job, index) => ({ ...job, rank: index + 1 })),
    dropped,
    searchNote: cleanText(body.search_note),
  };
}

export function collectSourceUrls(response: unknown): string[] {
  const urls: string[] = [];
  const root = asRecord(response);
  if (!root) return urls;
  if (Array.isArray(root.citations)) {
    for (const citation of root.citations) {
      if (typeof citation === "string") urls.push(citation);
    }
  }
  if (!Array.isArray(root.output)) return urls;
  for (const item of root.output) {
    const record = asRecord(item);
    if (!record) continue;
    if (record.type === "message") {
      if (!Array.isArray(record.content)) continue;
      for (const part of record.content) {
        const content = asRecord(part);
        if (!content || !Array.isArray(content.annotations)) continue;
        for (const annotation of content.annotations) {
          const note = asRecord(annotation);
          if (note && typeof note.url === "string") urls.push(note.url);
        }
      }
      continue;
    }
    harvestHttp(record, urls);
  }
  return urls;
}

function harvestHttp(value: unknown, urls: string[]) {
  if (typeof value === "string") {
    if (value.startsWith("https://") || value.startsWith("http://")) urls.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) harvestHttp(item, urls);
    return;
  }
  const record = asRecord(value);
  if (!record) return;
  for (const nested of Object.values(record)) harvestHttp(nested, urls);
}

export function outputText(response: unknown) {
  const root = asRecord(response);
  if (!root) return "";
  if (typeof root.output_text === "string") return root.output_text;
  if (!Array.isArray(root.output)) return "";
  const chunks: string[] = [];
  for (const item of root.output) {
    const record = asRecord(item);
    if (!record || record.type !== "message" || !Array.isArray(record.content)) continue;
    for (const part of record.content) {
      const content = asRecord(part);
      if (content?.type === "output_text" && typeof content.text === "string") {
        chunks.push(content.text);
      }
    }
  }
  return chunks.join("\n");
}
