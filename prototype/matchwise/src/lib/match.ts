// Turns verified postings into a shortlist of at most ten cards (R10, revised 30 Nov 2026),
// each with one line on why it is there and one on what is uncertain (R8).
// Rules only. Ranking never depends on who the employer is (R9).

import type { Intake } from "./intake";
import type { Posting } from "./posting";
import {
  compareDeadline,
  extractDeadline,
  extractEligibility,
  extractWorkAuth,
  workAuthFromWording,
  yearsNamed,
  type Deadline,
  type Eligibility,
  type WorkAuth,
} from "./verify";

export const SHORTLIST_SIZE = 10;
// At most this many live checks (R4) per search, so a search stays bounded.
export const MAX_LIVE_CHECKS = 20;

export type Card = {
  source: Posting["source"];
  employer: string;
  title: string;
  url: string;
  location: string;
  deadline: Deadline;
  workAuth: WorkAuth;
  eligibility: Eligibility;
  why: string;
  uncertain: string;
  score: number;
};

export type OutReason =
  | "not_early_career"
  | "field"
  | "location"
  | "deadline_passed"
  | "year"
  | "sponsorship"
  | "work_auth_not_stated"
  | "dead_link";

export const OUT_LABELS: Record<OutReason, string> = {
  not_early_career: "not an internship or entry-level role",
  field: "outside your field",
  location: "outside the places you named",
  deadline_passed: "stated deadline has passed",
  year: "posting names a different class year",
  sponsorship: "employer says it will not sponsor",
  work_auth_not_stated: "posting says nothing about work authorisation",
  dead_link: "link is dead",
};

export type Evaluation = { kind: "card"; card: Card } | { kind: "out"; reason: OutReason };

const STOP = new Set([
  "and", "the", "for", "with", "role", "roles", "job", "jobs", "work", "team", "intern", "internship",
  "internships", "summer", "program", "programme", "position", "early", "career", "entry", "level",
  "any", "other", "something", "like", "want", "would", "maybe",
]);

const EARLY_CAREER =
  /\b(intern(?:ship)?s?|co-?op|summer (?:analyst|associate|program(?:me)?)|new grad(?:uate)?|entry[- ]level|graduate (?:program(?:me)?|scheme|analyst)|university (?:grad|graduate|program)|campus|apprentice(?:ship)?|early career|student)\b/i;

export function isEarlyCareer(title: string): boolean {
  return EARLY_CAREER.test(title);
}

export function words(text: string): string[] {
  return [
    ...new Set(
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .split(/[^a-z0-9+#]+/)
        .filter((word) => word.length >= 3 && !STOP.has(word)),
    ),
  ];
}

function sameWord(a: string, b: string): boolean {
  if (a === b) return true;
  const stem = (w: string) => w.replace(/(ing|ers|er|ics|ic|s)$/, "");
  if (stem(a) === stem(b)) return true;
  return a.length >= 5 && b.length >= 5 && a.slice(0, 5) === b.slice(0, 5);
}

export function overlap(wanted: string[], text: string): string[] {
  const have = words(text);
  return wanted.filter((w) => have.some((h) => sameWord(w, h)));
}

const PLACE_ALIASES: Record<string, string[]> = {
  "new york": ["new york", "nyc", ", ny", " ny"],
  nyc: ["new york", "nyc", ", ny"],
  "san francisco": ["san francisco", "sf", "bay area"],
  "bay area": ["san francisco", "bay area", "oakland", "san jose", "palo alto"],
  boston: ["boston", ", ma"],
  chicago: ["chicago", ", il"],
  seattle: ["seattle", ", wa"],
  "los angeles": ["los angeles", ", ca"],
  "washington dc": ["washington, dc", "washington dc", "d.c."],
  texas: ["texas", ", tx"],
  california: ["california", ", ca"],
  illinois: ["illinois", ", il"],
  massachusetts: ["massachusetts", ", ma"],
};

export function placeOptions(location: string): string[] {
  return location
    .toLowerCase()
    .split(/,|\bor\b|\/|;/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2);
}

export type PlaceMatch = { kind: "place" | "remote"; option: string } | null;

export function matchPlace(studentLocation: string, postingLocation: string): PlaceMatch {
  const where = ` ${postingLocation.toLowerCase()} `;
  for (const option of placeOptions(studentLocation)) {
    if (/\bremote|anywhere\b/.test(option)) {
      if (/\bremote\b/.test(where)) return { kind: "remote", option };
      continue;
    }
    if (/^(us|usa|united states|anywhere in the us)$/.test(option)) {
      if (/united states|\busa?\b|remote/.test(where)) return { kind: "place", option };
      continue;
    }
    const aliases = PLACE_ALIASES[option] ?? [option];
    if (aliases.some((alias) => where.includes(alias))) return { kind: "place", option };
  }
  return null;
}

export function evaluate(posting: Posting, intake: Intake, today: string): Evaluation {
  if (!isEarlyCareer(posting.title)) return { kind: "out", reason: "not_early_career" };

  const wanted = words(intake.field);
  const inTitle = overlap(wanted, posting.title);
  const inText = inTitle.length > 0 ? [] : overlap(wanted, posting.text);
  if (inTitle.length === 0 && inText.length === 0) return { kind: "out", reason: "field" };

  const place = matchPlace(intake.location, posting.location);
  if (!place) return { kind: "out", reason: "location" };

  const deadline = posting.manual
    ? posting.manual.deadline
      ? compareDeadline(posting.manual.deadline, today, `Deadline stated on the posting: ${posting.manual.deadline}`)
      : ({ state: "not_stated" } as const)
    : extractDeadline(posting.text, today);
  if (deadline.state === "stated" && deadline.passed) return { kind: "out", reason: "deadline_passed" };

  const eligibility: Eligibility = posting.manual
    ? posting.manual.eligibilityNote
      ? namedYears(posting.manual.eligibilityNote)
      : { state: "not_stated" }
    : extractEligibility(posting.text);
  if (eligibility.state === "named" && !eligibility.years.includes(intake.year)) {
    return { kind: "out", reason: "year" };
  }

  const workAuth = posting.manual ? workAuthFromWording(posting.manual.workAuthWording) : extractWorkAuth(posting.text);
  // ERRC Raise row and run 01 criterion 4: a card is only shown when the
  // posting is explicit about work authorisation. E-Verify alone is not.
  if (workAuth.state === "not_stated") return { kind: "out", reason: "work_auth_not_stated" };
  if (
    intake.needsSponsorship &&
    workAuth.state === "quoted" &&
    (workAuth.stance === "will_not_sponsor" || workAuth.stance === "us_person_required")
  ) {
    return { kind: "out", reason: "sponsorship" };
  }

  const score =
    inTitle.length * 3 +
    inText.length +
    (place.kind === "place" ? 2 : 1) +
    (deadline.state === "stated" ? 1 : 0);

  const matched = inTitle.length > 0 ? inTitle : inText;
  const why =
    `${inTitle.length > 0 ? "The title" : "The description"} matches “${matched.join(", ")}” from your field, ` +
    `and ${place.kind === "remote" ? "it is remote" : `“${posting.location}” matches “${place.option}”`}.`;

  return {
    kind: "card",
    card: {
      source: posting.source,
      employer: posting.employer,
      title: posting.title,
      url: posting.url,
      location: posting.location,
      deadline,
      workAuth,
      eligibility,
      why,
      uncertain: uncertainLine({ deadline, workAuth, eligibility, inTitle: inTitle.length > 0, intake }),
      score,
    },
  };
}

function namedYears(wording: string): Eligibility {
  const years = yearsNamed(wording);
  return years.length > 0 ? { state: "named", years, quote: wording } : { state: "not_stated" };
}

function uncertainLine(input: {
  deadline: Deadline;
  workAuth: WorkAuth;
  eligibility: Eligibility;
  inTitle: boolean;
  intake: Intake;
}): string {
  const flags: string[] = [];
  if (input.deadline.state === "not_stated") flags.push("the posting states no deadline");
  if (input.workAuth.state === "quoted" && input.intake.needsSponsorship && input.workAuth.stance !== "may_sponsor") {
    flags.push("it does not say it will sponsor");
  }
  if (input.eligibility.state === "not_stated") flags.push("it names no class year");
  if (!input.inTitle) flags.push("your field is in the description, not the title");
  if (flags.length === 0) return "Nothing flagged on the posting itself.";
  const two = flags.slice(0, 2);
  const text = two.join(", and ");
  return `Uncertain: ${text}.`;
}

export type Shortlist = {
  cards: Card[];
  considered: number;
  leftOut: Partial<Record<OutReason, number>>;
};

// Candidates are ranked, then checked live in that order (R4) until SHORTLIST_SIZE pass.
export function rankCandidates(evaluations: Evaluation[]): { candidates: Card[]; leftOut: Partial<Record<OutReason, number>> } {
  const leftOut: Partial<Record<OutReason, number>> = {};
  const candidates: Card[] = [];
  for (const item of evaluations) {
    if (item.kind === "out") leftOut[item.reason] = (leftOut[item.reason] ?? 0) + 1;
    else candidates.push(item.card);
  }
  candidates.sort((a, b) => b.score - a.score || a.employer.localeCompare(b.employer) || a.title.localeCompare(b.title));
  return { candidates, leftOut };
}
