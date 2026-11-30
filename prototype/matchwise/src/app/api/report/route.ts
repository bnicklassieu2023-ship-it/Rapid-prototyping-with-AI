import { timingSafeEqual } from "node:crypto";

import { connection } from "next/server";

import { fitReport, saveReport } from "@/lib/fit-rate";
import { allRunMarks } from "@/lib/store";

// Fit-rate and save-metric report for the team. Closed unless MATCHWISE_REPORT_TOKEN is set,
// and then only with that token in the Authorization header:
//   curl -H "Authorization: Bearer $MATCHWISE_REPORT_TOKEN" http://127.0.0.1:3847/api/report

function authorised(request: Request): boolean {
  const token = process.env.MATCHWISE_REPORT_TOKEN?.trim();
  if (!token || token.length < 16) return false;
  const given = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  await connection();
  if (!authorised(request)) return Response.json({ message: "Not available." }, { status: 404 });
  const runs = await allRunMarks();
  if (!runs) return Response.json({ message: "No database is connected." }, { status: 503 });
  return Response.json({ ...fitReport(runs), ...saveReport(runs) });
}
