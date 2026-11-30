// The location question is one or more choices from this list. Each option
// carries the aliases a posting's location is matched against, the ones
// match.ts used for typed places before 30 November 2026. Pure.
//
// Two departures from those aliases, both on purpose:
// - Los Angeles no longer matches ", ca": that matched every Californian city
//   and "Toronto, ON, CA".
// - Austin had no alias before; it matches "austin" only (", tx" would add
//   Dallas and Houston).

export const LOCATIONS = [
  { id: "remote", label: "Remote", aliases: [] },
  { id: "new_york", label: "New York", aliases: ["new york", "nyc", ", ny", " ny"] },
  {
    id: "sf_bay_area",
    label: "San Francisco Bay Area",
    aliases: ["san francisco", "sf", "bay area", "oakland", "san jose", "palo alto"],
  },
  { id: "boston", label: "Boston", aliases: ["boston", ", ma"] },
  { id: "chicago", label: "Chicago", aliases: ["chicago", ", il"] },
  { id: "seattle", label: "Seattle", aliases: ["seattle", ", wa"] },
  { id: "los_angeles", label: "Los Angeles", aliases: ["los angeles"] },
  { id: "austin", label: "Austin", aliases: ["austin"] },
  { id: "washington_dc", label: "Washington DC", aliases: ["washington, dc", "washington dc", "d.c."] },
  { id: "anywhere_us", label: "Anywhere in the US", aliases: [] },
] as const;

export type Location = (typeof LOCATIONS)[number];
export type LocationId = Location["id"];

export const LOCATION_IDS: readonly string[] = LOCATIONS.map((l) => l.id);

export function locationById(id: string): Location | null {
  return LOCATIONS.find((l) => l.id === id) ?? null;
}

const REMOTE = /\bremote\b/;
const US_WORDS = /united states|\busa?\b|remote/;
const ALL_CITY_ALIASES: readonly string[] = LOCATIONS.flatMap((l) => l.aliases);

export type PlaceMatch = { kind: "place" | "remote"; label: string } | null;

export function matchPlace(ids: readonly LocationId[], postingLocation: string): PlaceMatch {
  const where = ` ${postingLocation.toLowerCase()} `;
  for (const id of ids) {
    const option = locationById(id);
    if (!option) continue;
    if (option.id === "remote") {
      if (REMOTE.test(where)) return { kind: "remote", label: option.label };
      continue;
    }
    if (option.id === "anywhere_us") {
      if (US_WORDS.test(where) || ALL_CITY_ALIASES.some((alias) => where.includes(alias))) {
        return { kind: "place", label: option.label };
      }
      continue;
    }
    if (option.aliases.some((alias) => where.includes(alias))) return { kind: "place", label: option.label };
  }
  return null;
}
