// R1: exactly four questions. R2/R3: no account, no email, no upload.
// Nothing here identifies the student. Every answer is picked from a list:
// there is no free text, so nothing typed can reach matching or storage.

import { FIELD_IDS, type FieldId } from "./fields";
import { LOCATION_IDS, LOCATIONS, type LocationId } from "./locations";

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
  locations: LocationId[];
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
    id: "locations",
    prompt: "Where do you want to work?",
    hint: "Pick one or more.",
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
  const { field, locations, year, needsSponsorship } = record;
  if (typeof field !== "string" || !FIELD_IDS.includes(field)) return null;
  if (!Array.isArray(locations) || locations.length === 0 || locations.length > LOCATIONS.length) return null;
  if (!locations.every((id) => typeof id === "string" && LOCATION_IDS.includes(id))) return null;
  if (typeof year !== "string" || !(YEARS as readonly string[]).includes(year)) return null;
  if (typeof needsSponsorship !== "boolean") return null;
  return {
    field: field as FieldId,
    locations: [...new Set(locations as LocationId[])],
    year: year as Year,
    needsSponsorship,
  };
}
