import { cookies } from "next/headers";
import { connection } from "next/server";

import { searchLinkedIn } from "@/lib/linkedin-jobs";
import { parseAnswers } from "@/lib/questions";
import { findQaCase } from "@/lib/qa-cases";
import { saveRun } from "@/lib/runs";
import { readSession, sessionCookieName } from "@/lib/session";

export const maxDuration = 300;

const GROK_OFF = {
  code: "grok_not_connected" as const,
  message:
    "No se ha abierto ningún anuncio de LinkedIn. No se listan empleos.",
  model: "grok-4.7",
  weights: null,
  jobs: [],
  citations: [],
  dropped: 0,
  searchNote: "",
  saved: false,
  saveMessage: null,
  qaCase: null,
};

export async function POST(request: Request) {
  await connection();
  const body = (await request.json().catch(() => null)) as {
    answers?: unknown;
    qaCase?: unknown;
  } | null;

  const qaCase =
    body && typeof body.qaCase === "string" ? findQaCase(body.qaCase) : null;
  if (body?.qaCase && !qaCase) {
    return Response.json(
      { ...GROK_OFF, code: "error", message: "Ese alumno de ejemplo no existe." },
      { status: 400 },
    );
  }

  const answers = qaCase ? qaCase.answers : parseAnswers(body?.answers);
  if (!answers) {
    return Response.json(
      {
        ...GROK_OFF,
        code: "error",
        message: "Responde las 10 preguntas antes de una búsqueda. No se listan empleos.",
      },
      { status: 400 },
    );
  }

  const jar = await cookies();
  const email = await readSession(jar.get(sessionCookieName())?.value);
  if (!email) {
    return Response.json(
      {
        ...GROK_OFF,
        code: "sign_in_required",
        message: "Inicia sesión con tu correo antes de buscar anuncios de LinkedIn.",
        qaCase: qaCase?.id ?? null,
      },
      { status: 401 },
    );
  }

  try {
    const found = await searchLinkedIn(answers);
    const run = {
      code: found.code,
      message: found.message,
      weights: found.weights,
      jobs: found.jobs,
      citations: found.citations,
      dropped: found.dropped,
      searchNote: found.searchNote,
    };
    const saved = await saveRun({
      userId: email,
      kind: qaCase ? "qa" : "student",
      qaCase: qaCase?.id ?? null,
      answers,
      run,
    });
    return Response.json({
      ...run,
      model: "linkedin-public",
      saved: saved.saved,
      saveMessage: saved.message,
      qaCase: qaCase?.id ?? null,
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "";
    const message = /timeout|timed out/i.test(detail)
      ? "La búsqueda ha tardado demasiado y se ha detenido. No se listan empleos."
      : "La búsqueda en LinkedIn ha fallado antes de devolver una lista. No se listan empleos.";
    console.error("LinkedIn search failed", detail);
    return Response.json({
      ...GROK_OFF,
      code: "error",
      message,
      qaCase: qaCase?.id ?? null,
    });
  }
}
