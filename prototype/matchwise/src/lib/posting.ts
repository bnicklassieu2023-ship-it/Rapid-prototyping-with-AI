// One job posting, whatever source it came from.

export type Source = "greenhouse" | "lever" | "ashby" | "manual";

export type Posting = {
  source: Source;
  id: string;
  employer: string;
  title: string;
  url: string;
  location: string;
  // Plain text of the posting. Empty for manual postings, which carry
  // their checked facts in `manual` instead.
  text: string;
  manual?: ManualFacts;
};

// Facts a team member copied from the posting by hand (see data/manual-postings.json).
export type ManualFacts = {
  checkedOn: string; // YYYY-MM-DD
  checkedBy: string;
  deadline: string | null; // YYYY-MM-DD as stated on the posting, or null if none stated
  workAuthWording: string | null; // exact words from the posting, or null if none
  eligibilityNote: string | null; // class-year rule as recorded by the checker, not always verbatim
};

export function htmlToText(html: string): string {
  return decodeEntities(
    decodeEntities(html)
      .replace(/<\s*(br|\/p|\/li|\/h\d|\/div)\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\f\v\r]+/g, " ")
    .replace(/\n\s*/g, "\n")
    .trim();
}

function decodeEntities(value: string): string {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&");
}

export function sentences(text: string): string[] {
  return text
    .replace(/([.!?;])\s+/g, "$1\n")
    .split(/\n+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}
