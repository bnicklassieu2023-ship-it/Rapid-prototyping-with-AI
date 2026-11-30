// R1: exactly four questions. R2/R3: no account, no email, no upload.
// Nothing here identifies the student.

export const YEARS = ["freshman", "sophomore", "junior", "senior", "recent_graduate"] as const;
export type Year = (typeof YEARS)[number];

export const YEAR_LABELS: Record<Year, string> = {
  freshman: "Freshman",
  sophomore: "Sophomore",
  junior: "Junior",
  senior: "Senior",
  recent_graduate: "Recent graduate",
};

export type Intake = {
  field: string;
  location: string;
  year: Year;
  needsSponsorship: boolean;
};

export const QUESTIONS = [
  {
    id: "field",
    prompt: "What field do you want to work in?",
    hint: "For example: marketing, data analytics, software engineering.",
  },
  {
    id: "location",
    prompt: "Where do you want to work?",
    hint: "A city or state, or “remote”. Separate options with commas.",
  },
  {
    id: "year",
    prompt: "What year of study are you in, or have you graduated?",
    hint: "Your standing right now, not next year. Pick “Recent graduate” if you have finished your degree.",
  },
  {
    id: "needsSponsorship",
    prompt: "Will you need visa sponsorship to work in the US?",
    hint: "If you are not sure, answer yes. We use it to leave out employers that say they will not sponsor.",
  },
] as const;

function cleanText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.replace(/\s+/g, " ").trim();
  if (trimmed.length < 2 || trimmed.length > max) return null;
  return trimmed;
}

export function parseIntake(input: unknown): Intake | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  const field = cleanText(record.field, 120);
  const location = cleanText(record.location, 120);
  const year = record.year;
  const needs = record.needsSponsorship;
  if (!field || !location) return null;
  if (typeof year !== "string" || !(YEARS as readonly string[]).includes(year)) return null;
  if (typeof needs !== "boolean") return null;
  return { field, location, year: year as Year, needsSponsorship: needs };
}
