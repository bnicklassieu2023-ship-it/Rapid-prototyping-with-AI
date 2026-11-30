import { connection } from "next/server";

import { allow, clientKey } from "@/lib/rate-limit";
import { runCardUrls, upsertMark } from "@/lib/store";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  await connection();
  if (!allow(clientKey(request), 60)) {
    return Response.json({ message: "Too many requests. Wait a moment." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const runId = typeof body?.runId === "string" ? body.runId : "";
  const url = typeof body?.url === "string" ? body.url : "";
  const fits = body?.fits;
  // "Save — I'd apply". Absent means not saved, so older clients still work.
  const saved = body?.saved === undefined ? false : body.saved;
  const reason = typeof body?.reason === "string" ? body.reason.replace(/\s+/g, " ").trim() : "";

  if (!UUID.test(runId) || typeof fits !== "boolean" || typeof saved !== "boolean") {
    return Response.json({ message: "That mark could not be read." }, { status: 400 });
  }
  // The spec asks for one line of reasoning on every rejection.
  if (!fits && (reason.length < 3 || reason.length > 300)) {
    return Response.json({ message: "Say in a few words why it does not fit (up to 300 characters)." }, { status: 400 });
  }
  if (saved && !fits) {
    return Response.json({ message: "A job you would apply to cannot also be marked as not fitting." }, { status: 400 });
  }
  const urls = await runCardUrls(runId);
  if (!urls || !urls.includes(url)) {
    return Response.json({ message: "That card is not part of this shortlist." }, { status: 404 });
  }
  const ok = await upsertMark({ run_id: runId, url, fits, reason: fits ? null : reason, saved });
  return Response.json({ saved: ok }, { status: ok ? 200 : 500 });
}
