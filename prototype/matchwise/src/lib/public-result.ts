import type { RankedJob, Weight } from "@/lib/rank";

export type PublicResult = {
  code: "grok_not_connected" | "sign_in_required" | "ok" | "empty" | "error";
  message: string;
  model: string;
  weights: Weight[] | null;
  jobs: RankedJob[];
  dropped: number;
  searchNote: string;
  saved: boolean;
  saveMessage: string | null;
  qaCase: string | null;
};

export const RESULT_STORAGE_KEY = "ie-trabajo-result";

export function isPublicResult(value: unknown): value is PublicResult {
  if (!value || typeof value !== "object") return false;
  const record = value as { code?: unknown; jobs?: unknown; message?: unknown };
  return typeof record.code === "string" && typeof record.message === "string" && Array.isArray(record.jobs);
}
