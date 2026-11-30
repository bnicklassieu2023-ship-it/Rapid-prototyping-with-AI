import "server-only";

import type { Answers } from "@/lib/questions";
import type { GrokRun } from "@/lib/grok";
import { insertRun, storeKind } from "@/lib/store";

export async function saveRun(input: {
  userId: string;
  kind: "student" | "qa";
  qaCase: string | null;
  answers: Answers;
  run: GrokRun;
}) {
  if (input.run.code === "error" || !input.run.weights) {
    return {
      saved: false,
      message: "Este intento no se ha guardado porque no ha devuelto una búsqueda utilizable.",
    };
  }

  const kind = storeKind();
  if (kind === "none") {
    return {
      saved: false,
      message: "Supabase no está conectado, así que esta búsqueda no se ha guardado.",
    };
  }

  const ok = await insertRun({
    owner_id: input.userId,
    kind: input.kind,
    qa_case: input.qaCase,
    answers: input.answers,
    status: input.run.code === "ok" ? "ok" : "empty",
    weights: input.run.weights,
    jobs: input.run.jobs,
    citations: input.run.citations,
    dropped_unsourced: input.run.dropped,
    search_note: input.run.searchNote,
    model: "linkedin-public",
  });

  if (!ok) {
    return {
      saved: false,
      message:
        kind !== "sqlite-local"
          ? "La búsqueda ha terminado, pero el Supabase local no la ha guardado."
          : "La búsqueda ha terminado, pero la base de datos local no la ha guardado.",
    };
  }

  return {
    saved: true,
    message:
      kind !== "sqlite-local"
        ? kind === "supabase-own" ? "Guardada en tu proyecto de Supabase." : "Guardada en el Supabase local de este ordenador."
        : "Guardada en la base de datos local de este ordenador.",
  };
}
