import "server-only";

import type { Intake } from "./intake";
import { evaluate, rankCandidates, SHORTLIST_SIZE, type Card, type OutReason } from "./match";
import { checkLive, collectPostings } from "./sources";

// At most this many live checks per search, so a search stays under ~30 s.
const MAX_LIVE_CHECKS = 15;

export type ShortlistResult = {
  cards: Card[];
  considered: number;
  leftOut: Partial<Record<OutReason, number>>;
  failedBoards: string[];
  today: string;
};

export function todayUtc(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export async function buildShortlist(intake: Intake, today = todayUtc()): Promise<ShortlistResult> {
  const { postings, failedBoards } = await collectPostings();
  const { candidates, leftOut } = rankCandidates(postings.map((posting) => evaluate(posting, intake, today)));
  const cards: Card[] = [];
  let checks = 0;
  for (const card of candidates) {
    if (cards.length === SHORTLIST_SIZE || checks === MAX_LIVE_CHECKS) break;
    checks += 1;
    const live = await checkLive(card.url);
    if (live.live) cards.push(card);
    else leftOut.dead_link = (leftOut.dead_link ?? 0) + 1;
  }
  return { cards, considered: postings.length, leftOut, failedBoards, today };
}
