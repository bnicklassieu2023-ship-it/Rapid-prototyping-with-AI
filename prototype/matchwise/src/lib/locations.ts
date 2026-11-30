// The location answer is free text: any city, state or region, several
// separated by commas, "or", "/" or ";". Remote is its own yes/no question,
// not a place. Pure: no I/O, no model.
//
// Common names map to the aliases match.ts used for typed places before
// 30 November 2026, so "NYC" also finds "New York, NY". Anything else is
// matched as a whole word, so "Denver" or "Madrid" work and "LA" does not
// match "Atlanta". Two departures from the old aliases, on purpose:
// - Los Angeles no longer matches ", ca": that matched every Californian city
//   and "Toronto, ON, CA".
// - Austin matches "austin" only (", tx" would add Dallas and Houston).

type Known = { label: string; names: string[]; aliases: string[] };

const KNOWN: Known[] = [
  { label: "New York", names: ["new york", "new york city", "nyc", "ny"], aliases: ["new york", "nyc", ", ny", " ny"] },
  {
    label: "San Francisco Bay Area",
    names: ["san francisco", "sf", "bay area", "san francisco bay area", "sf bay area"],
    aliases: ["san francisco", "sf", "bay area", "oakland", "san jose", "palo alto"],
  },
  { label: "Boston", names: ["boston"], aliases: ["boston", ", ma"] },
  { label: "Chicago", names: ["chicago"], aliases: ["chicago", ", il"] },
  { label: "Seattle", names: ["seattle"], aliases: ["seattle", ", wa"] },
  { label: "Los Angeles", names: ["los angeles", "la"], aliases: ["los angeles"] },
  { label: "Austin", names: ["austin"], aliases: ["austin"] },
  {
    label: "Washington DC",
    names: ["washington dc", "washington d.c.", "dc", "d.c."],
    aliases: ["washington, dc", "washington dc", "d.c."],
  },
];

const ANYWHERE_US = new Set(["anywhere in the us", "anywhere in the united states", "anywhere", "us", "usa", "united states"]);
const US_WORDS = /united states|\busa?\b/;
const ALL_CITY_ALIASES = KNOWN.flatMap((k) => k.aliases);

export type Place = { label: string; matches: (postingLocation: string) => boolean };

function fold(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

function wholeWord(term: string): RegExp {
  const body = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
  return new RegExp(`(?<![a-z0-9])${body}(?![a-z0-9])`);
}

// Turns what the job seeker typed into places to look for.
export function parsePlaces(location: string): Place[] {
  const text = fold(location).replace(/washington,\s*d\.?c\.?/g, "washington dc");
  const parts = text
    .split(/,|\bor\b|\/|;/)
    .map((part) => part.trim())
    .filter((part) => part.length >= 2);
  const places: Place[] = [];
  parts.forEach((part, index) => {
    // Remote is its own question; the word here adds nothing.
    if (/^(?:fully )?remote$/.test(part)) return;
    const known = KNOWN.find((k) => k.names.includes(part));
    if (known) {
      places.push({ label: known.label, matches: (where) => known.aliases.some((alias) => ` ${where.toLowerCase()} `.includes(alias)) });
      return;
    }
    if (ANYWHERE_US.has(part)) {
      places.push({
        label: "Anywhere in the US",
        matches: (where) => {
          const w = ` ${where.toLowerCase()} `;
          return US_WORDS.test(w) || ALL_CITY_ALIASES.some((alias) => w.includes(alias));
        },
      });
      return;
    }
    // "Austin, TX": a two-letter state after a city narrows nothing, skip it.
    if (/^[a-z]{2}$/.test(part) && index > 0) return;
    const re = wholeWord(part);
    const label = part.replace(/\b[a-z]/g, (c) => c.toUpperCase());
    places.push({ label, matches: (where) => re.test(fold(where)) });
  });
  return places;
}

export type PlaceMatch = { kind: "place" | "remote"; label: string } | null;

export function matchPlace(location: string, remote: boolean, postingLocation: string): PlaceMatch {
  for (const place of parsePlaces(location)) {
    if (place.matches(postingLocation)) return { kind: "place", label: place.label };
  }
  if (remote && /\bremote\b/i.test(postingLocation)) return { kind: "remote", label: "Remote" };
  return null;
}
