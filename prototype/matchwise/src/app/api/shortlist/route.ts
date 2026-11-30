import { connection } from "next/server";

import { parseIntake } from "@/lib/intake";
import { OUT_LABELS, type OutReason } from "@/lib/match";
import { allow, clientKey } from "@/lib/rate-limit";
import { buildShortlist } from "@/lib/shortlist";
import { insertRun, storeKind } from "@/lib/store";

export const maxDuration = 60;

export async function POST(request: Request) {
  await connection();
  if (!allow(clientKey(request), 6)) {
    return Response.json({ message: "Too many searches in a minute. Wait a moment and try again." }, { status: 429 });
  }
  const started = performance.now();
  const body = (await request.json().catch(() => null)) as { intake?: unknown; secondsBeforeSearch?: unknown } | null;
  const intake = parseIntake(body?.intake);
  if (!intake) {
    return Response.json({ message: "Answer all four questions first." }, { status: 400 });
  }

  try {
    const result = await buildShortlist(intake);
    const runId = crypto.randomUUID();
    const saved =
      storeKind() !== "none" &&
      (await insertRun({
        id: runId,
        intake,
        cards: result.cards,
        left_out: result.leftOut,
        considered: result.considered,
        today: result.today,
        seconds_to_shortlist: secondsToShortlist(body?.secondsBeforeSearch, started),
      }));
    const leftOut = (Object.entries(result.leftOut) as [OutReason, number][]).map(([reason, count]) => ({
      reason,
      label: OUT_LABELS[reason],
      count,
    }));
    return Response.json({
      runId: saved ? runId : null,
      cards: result.cards,
      considered: result.considered,
      leftOut,
      failedBoards: result.failedBoards,
      today: result.today,
      saved,
    });
  } catch (error) {
    console.error("shortlist failed", error instanceof Error ? error.message : error);
    return Response.json({ message: "The search failed before it could build a list. Nothing is shown." }, { status: 502 });
  }
}

// Seconds from the tester's first answer to the shortlist: the time the client
// measured from the first answer to pressing search, plus the time this server
// took to build the list. Network transfer and drawing the cards are not
// included. Null when the client sent no usable time.
function secondsToShortlist(beforeSearch: unknown, started: number): number | null {
  if (typeof beforeSearch !== "number" || !Number.isFinite(beforeSearch) || beforeSearch < 0 || beforeSearch > 3600) return null;
  return Math.round((beforeSearch + (performance.now() - started) / 1000) * 10) / 10;
}
