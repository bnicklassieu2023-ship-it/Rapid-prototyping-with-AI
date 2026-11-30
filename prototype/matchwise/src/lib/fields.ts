// The field question is one choice from this list. Each option carries the
// keywords a posting's title is matched against; the label is only shown.
// Pure: no I/O, no model.

export const FIELDS = [
  { id: "marketing", label: "Marketing", keywords: ["marketing", "brand", "growth", "social", "content", "communications"] },
  { id: "data_analytics", label: "Data & Analytics", keywords: ["data", "analytics", "analyst", "insights", "BI", "SQL"] },
  { id: "finance", label: "Finance", keywords: ["finance", "financial", "investment", "banking", "accounting", "treasury"] },
  {
    id: "software_engineering",
    label: "Software Engineering",
    keywords: ["software", "engineer", "developer", "backend", "frontend", "full stack"],
  },
  { id: "product_management", label: "Product Management", keywords: ["product", "PM", "product manager"] },
  { id: "consulting_strategy", label: "Consulting & Strategy", keywords: ["consulting", "consultant", "strategy", "business analyst"] },
  {
    id: "sales_bd",
    label: "Sales & Business Development",
    keywords: ["sales", "business development", "account", "partnerships"],
  },
  { id: "design", label: "Design", keywords: ["design", "designer", "UX", "UI"] },
  { id: "operations", label: "Operations", keywords: ["operations", "supply chain", "logistics"] },
  { id: "people_hr", label: "People & HR", keywords: ["HR", "people", "recruiting", "talent"] },
] as const;

export type Field = (typeof FIELDS)[number];
export type FieldId = Field["id"];

export const FIELD_IDS: readonly string[] = FIELDS.map((f) => f.id);

export function fieldById(id: string): Field | null {
  return FIELDS.find((f) => f.id === id) ?? null;
}

function fold(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// A keyword matches as a whole word or phrase, any case, with an optional
// plural "s"/"es". A space in a phrase also matches a hyphen ("full-stack").
// "engineer" does not match "engineering"; "account" does not match "accounting".
function keywordPattern(keyword: string): RegExp {
  const body = fold(keyword)
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("[\\s-]+");
  return new RegExp(`(?<![a-z0-9])${body}(?:s|es)?(?![a-z0-9])`);
}

export function matchKeywords(keywords: readonly string[], text: string): string[] {
  const folded = fold(text);
  return keywords.filter((keyword) => keywordPattern(keyword).test(folded));
}
