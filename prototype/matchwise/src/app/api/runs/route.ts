import { cookies } from "next/headers";
import { connection } from "next/server";

import { readSession, sessionCookieName } from "@/lib/session";
import { listRuns, storeKind } from "@/lib/store";

export async function GET() {
  await connection();
  const jar = await cookies();
  const email = await readSession(jar.get(sessionCookieName())?.value);
  if (!email) {
    return Response.json({
      connected: false,
      runs: [],
      message: "Inicia sesión con tu correo para ver tus búsquedas.",
    });
  }
  const kind = storeKind();
  if (kind === "none") {
    return Response.json({
      connected: false,
      storage: kind,
      runs: [],
      message: "Supabase no está conectado, así que las búsquedas no se guardan.",
    });
  }
  const runs = await listRuns(email);
  if (!runs) {
    return Response.json({
      connected: false,
      storage: kind,
      runs: [],
      message:
        kind !== "sqlite-local"
          ? "El Supabase local no ha devuelto tus búsquedas."
          : "La base de datos local no ha devuelto tus búsquedas.",
    });
  }
  return Response.json({
    connected: true,
    storage: kind,
    runs,
    message:
      kind !== "sqlite-local"
        ? kind === "supabase-own" ? "Búsquedas guardadas en tu proyecto de Supabase." : "Búsquedas guardadas en el Supabase local de este ordenador."
        : "Búsquedas guardadas en la base de datos local de este ordenador.",
  });
}
