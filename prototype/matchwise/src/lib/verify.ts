// Deterministic checks. No model is used anywhere in this file.
// Each check maps to a requirement in specs/2026-10-08-verified-shortlist/requirements.md.

import { sentences } from "./posting";
import type { Year } from "./intake";

// ---------- R4: the link is live ----------

export type Liveness = { live: true; status: number } | { live: false; status: number | null; reason: string };

export function livenessFromStatus(status: number | null): Liveness {
  if (status === null) return { live: false, status, reason: "the page did not answer" };
  if (status >= 200 && status < 300) return { live: true, status };
  if (status === 404) return { live: false, status, reason: "page not found (HTTP 404)" };
  if (status === 410) return { live: false, status, reason: "posting removed (HTTP 410)" };
  return { live: false, status, reason: `the page answered HTTP ${status}` };
}

// ---------- R5 / R6: the stated deadline, never a judgement of "open" ----------

export type Deadline =
  | { state: "stated"; date: string; quote: string; passed: boolean; daysLeft: number }
  | { state: "not_stated" };

export type StatedDeadline = Extract<Deadline, { state: "stated" }>;

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function monthNumber(name: string): number {
  return MONTHS[name.toLowerCase().slice(0, 3)] ?? 0;
}

const MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";

const DATE_PATTERNS: { re: RegExp; pick: (m: RegExpMatchArray) => [number, number, number] }[] = [
  // October 23, 2026 / Oct. 23rd 2026
  { re: new RegExp(`\\b${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, "i"),
    pick: (m) => [Number(m[3]), monthNumber(m[1]!), Number(m[2])] },
  // 23 October 2026
  { re: new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+${MONTH},?\\s+(\\d{4})\\b`, "i"),
    pick: (m) => [Number(m[3]), monthNumber(m[2]!), Number(m[1])] },
  // 2026-10-23
  { re: /\b(\d{4})-(\d{2})-(\d{2})\b/, pick: (m) => [Number(m[1]), Number(m[2]), Number(m[3])] },
  // 10/23/2026 (US order)
  { re: /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/, pick: (m) => [Number(m[3]), Number(m[1]), Number(m[2])] },
];

const DEADLINE_CUE =
  /\b(deadline|apply by|applications? (?:will )?(?:close|are due|due)|closing date|closes? on|accepting applications (?:until|through)|submit (?:your )?application by|posting (?:will )?(?:close|expire)s?|open until)\b/i;

export function parseDate(text: string): string | null {
  for (const { re, pick } of DATE_PATTERNS) {
    const match = text.match(re);
    if (!match) continue;
    const [y, m, d] = pick(match);
    if (!y || !m || !d || m > 12 || d > 31) continue;
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCMonth() !== m - 1) continue; // e.g. 31 February
    return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  return null;
}

export function compareDeadline(date: string, today: string, quote: string): StatedDeadline {
  const ms = Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  const daysLeft = Math.round(ms / 86_400_000);
  // A deadline that is today still counts: the posting's own day is not over.
  return { state: "stated", date, quote, passed: daysLeft < 0, daysLeft };
}

export function extractDeadline(text: string, today: string): Deadline {
  for (const sentence of sentences(text)) {
    if (!DEADLINE_CUE.test(sentence)) continue;
    const date = parseDate(sentence);
    if (date) return compareDeadline(date, today, clip(sentence));
  }
  return { state: "not_stated" };
}

// ---------- R7: work authorisation, quoted, E-Verify is not an answer ----------

export type Stance = "will_not_sponsor" | "us_person_required" | "may_sponsor" | "must_be_authorized" | "mentioned";

export type WorkAuth = { state: "quoted"; quote: string; stance: Stance } | { state: "not_stated" };

const AUTH_CUE =
  /\b(sponsor(?:ship|ing|s)?|visa|work authori[sz]ation|employment authori[sz]ation|authori[sz]ed to (?:work|be employed)|eligible to work|u\.?s\.? person|right to work)\b/i;

const NO_SPONSOR =
  /\b(?:not|no|unable to|won't|will not|does not|do not|cannot|can't|doesn't)\b[^.;]{0,40}\bsponsor|\bwithout (?:the )?(?:need for )?(?:current or future )?(?:visa |employment )?sponsorship|\bsponsorship (?:is )?not (?:available|offered|provided)/i;

const MAY_SPONSOR = /\b(?:will|can|may|able to|happy to)\s+(?:provide\s+)?sponsor|\bsponsorship (?:is )?(?:available|offered|provided)/i;

const US_PERSON = /\bu\.?s\.? person\b/i;

const MUST_BE_AUTHORIZED =
  /\b(?:legally|currently)?\s*(?:eligible|authori[sz]ed) to (?:work|be employed)|\bmust be (?:legally )?authori[sz]ed\b|\bright to work\b/i;

export function classifyWorkAuth(quote: string): Stance {
  if (NO_SPONSOR.test(quote)) return "will_not_sponsor";
  if (US_PERSON.test(quote)) return "us_person_required";
  if (MAY_SPONSOR.test(quote)) return "may_sponsor";
  if (MUST_BE_AUTHORIZED.test(quote)) return "must_be_authorized";
  return "mentioned";
}

export function extractWorkAuth(text: string): WorkAuth {
  const hits = sentences(text).filter((s) => AUTH_CUE.test(s) && !isOnlyEverify(s));
  if (hits.length === 0) return { state: "not_stated" };
  // Prefer the sentence that actually answers sponsorship.
  const ranked = [...hits].sort((a, b) => rankStance(classifyWorkAuth(b)) - rankStance(classifyWorkAuth(a)));
  const quote = clip(ranked[0]!);
  return { state: "quoted", quote, stance: classifyWorkAuth(quote) };
}

export function workAuthFromWording(wording: string | null): WorkAuth {
  if (!wording || isOnlyEverify(wording)) return { state: "not_stated" };
  const quote = clip(wording);
  return { state: "quoted", quote, stance: classifyWorkAuth(quote) };
}

function rankStance(stance: Stance): number {
  return { will_not_sponsor: 5, us_person_required: 4, may_sponsor: 3, must_be_authorized: 2, mentioned: 1 }[stance];
}

// The E-Verify clause (from "E-Verify" to the end of its sentence or
// semicolon) is never read as an answer, about sponsorship or authorisation.
// Answer key run, 30 November 2026: "E-Verify mention only, which is not a
// sponsorship statement" was read as "will not sponsor" because the word
// "sponsor" was looked for in the whole sentence. The cost: "We use E-Verify
// and will not sponsor" in one clause now reads as not stated, so the posting
// is left out rather than shown.
function isOnlyEverify(sentence: string): boolean {
  if (!/e-?verify/i.test(sentence)) return false;
  const outside = sentence.replace(/e-?verify[^.;]*/gi, "");
  return !/\bsponsor/i.test(outside) && !MUST_BE_AUTHORIZED.test(outside);
}

// ---------- Eligibility by class year ----------

export type Eligibility = { state: "named"; years: Year[]; quote: string } | { state: "not_stated" };

const ELIGIBILITY_CUE = /\b(must|currently|only|open to|eligible|standing|enrolled|pursuing|candidates?|applicants?|students?)\b/i;

const YEAR_WORDS: { re: RegExp; year: Year }[] = [
  { re: /\brising (?:sophomore|second[- ]year)s?\b/i, year: "freshman" },
  { re: /\brising (?:junior|third[- ]year)s?\b/i, year: "sophomore" },
  { re: /\brising (?:senior|fourth[- ]year|final[- ]year)s?\b/i, year: "junior" },
  { re: /\b(?:freshm[ae]n|first[- ]year)s?\b/i, year: "freshman" },
  { re: /\b(?:sophomores?|second[- ]year)\b/i, year: "sophomore" },
  { re: /\b(?:juniors?|third[- ]year)\b/i, year: "junior" },
  { re: /\b(?:seniors?|fourth[- ]year|final[- ]year)\b/i, year: "senior" },
  // A posting that names graduates is open to a recent graduate. "Graduation
  // in 2027" or "undergraduates" are not this: they describe current students.
  { re: /\b(?:recent(?:ly)? grad(?:uate)?s?|new grads?|new graduates?|(?:college |university )?graduates|graduated|alumni)\b/i, year: "recent_graduate" },
];

export function yearsNamed(sentence: string): Year[] {
  const found = new Set<Year>();
  let rest = sentence;
  for (const { re, year } of YEAR_WORDS) {
    const global = new RegExp(re.source, "gi");
    if (global.test(rest)) {
      found.add(year);
      rest = rest.replace(global, " ");
    }
  }
  return [...found];
}

// Who may apply, given the years a posting names.
// - Names nothing: everyone.
// - A current student is left out only when the posting names class years
//   and not theirs. A posting that names only graduates does not shut out
//   current students, as before the recent-graduate option existed.
// - A recent graduate is left out when the posting names class years and
//   does not name graduates.
export function eligibleFor(eligibility: Eligibility, year: Year): boolean {
  if (eligibility.state === "not_stated") return true;
  const classYears = eligibility.years.filter((y) => y !== "recent_graduate");
  if (year === "recent_graduate") return eligibility.years.includes("recent_graduate") || classYears.length === 0;
  return classYears.length === 0 || classYears.includes(year);
}

export function extractEligibility(text: string): Eligibility {
  for (const sentence of sentences(text)) {
    if (/\bsenior (?:manager|director|engineer|analyst|associate|vice|vp|leader|leadership|staff|executive)/i.test(sentence)) continue;
    if (!ELIGIBILITY_CUE.test(sentence)) continue;
    const years = yearsNamed(sentence);
    if (years.length > 0) return { state: "named", years, quote: clip(sentence) };
  }
  return { state: "not_stated" };
}

// ---------- helpers ----------

function clip(text: string, max = 240): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}
