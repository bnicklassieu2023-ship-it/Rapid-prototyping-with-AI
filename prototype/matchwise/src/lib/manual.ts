// Postings a team member checked by hand (data/manual-postings.json).
// Used for employers with no public board API, such as Workday sites.

import type { Posting } from "./posting";

export type ManualRow = {
  id: string;
  employer: string;
  title: string;
  url: string;
  location: string;
  checkedOn: string;
  checkedBy: string;
  deadline: string | null;
  workAuthWording: string | null;
  eligibilityNote: string | null;
};

export function fromManualRows(rows: ManualRow[]): Posting[] {
  return rows.map((row) => ({
    source: "manual",
    id: row.id,
    employer: row.employer,
    title: row.title,
    url: row.url,
    location: row.location,
    text: "",
    manual: {
      checkedOn: row.checkedOn,
      checkedBy: row.checkedBy,
      deadline: row.deadline,
      workAuthWording: row.workAuthWording,
      eligibilityNote: row.eligibilityNote,
    },
  }));
}
