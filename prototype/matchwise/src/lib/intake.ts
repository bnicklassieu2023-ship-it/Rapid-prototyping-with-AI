// Five questions (R1 had four; decision log entry 35 added "open to remote").
// R2/R3: no account, no email, no upload. Nothing here identifies the job
// seeker. The field is picked from a list; the location is free text so no
// place is ruled out; remote is its own yes/no, not a place.

import { FIELD_IDS, type FieldId } from "./fields";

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
  field: FieldId;
  location: string; // may be empty only when remote is true
  remote: boolean;
  year: Year;
  needsSponsorship: boolean;
};

export const QUESTIONS = [
  {
    id: "field",
    prompt: "What field do you want to work in?",
    hint: "Pick the one closest to what you want.",
  },
  {
    id: "location",
    prompt: "Where do you want to work?",
    hint: "Any city, state or region. Separate several with commas. Remote is the next question.",
  },
  {
    id: "remote",
    prompt: "Are you open to remote jobs?",
    hint: "Yes adds remote jobs to the places above. If you only want remote, answer yes and leave the place empty.",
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

export function parseIntake(input: unknown): Intake | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  const { field, location, remote, year, needsSponsorship } = record;
  if (typeof field !== "string" || !FIELD_IDS.includes(field)) return null;
  if (typeof remote !== "boolean") return null;
  if (typeof location !== "string") return null;
  const place = location.replace(/\s+/g, " ").trim();
  if (place.length > 120) return null;
  if (place.length < 2 && !(remote && place.length === 0)) return null;
  if (typeof year !== "string" || !(YEARS as readonly string[]).includes(year)) return null;
  if (typeof needsSponsorship !== "boolean") return null;
  return { field: field as FieldId, location: place, remote, year: year as Year, needsSponsorship };
}
