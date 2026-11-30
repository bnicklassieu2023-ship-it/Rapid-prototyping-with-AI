import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import {
  createSession,
  isEmail,
  readSession,
  sessionCookieMaxAge,
  sessionCookieName,
} from "@/lib/session";

export async function GET() {
  const jar = await cookies();
  const email = await readSession(jar.get(sessionCookieName())?.value);
  return Response.json({ email });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(email)) {
    return Response.json({ message: "Escribe un correo válido." }, { status: 400 });
  }
  const token = await createSession(email);
  if (!token) {
    return Response.json(
      { message: "El inicio de sesión no está listo en el servidor." },
      { status: 500 },
    );
  }
  const response = NextResponse.json({ ok: true, email });
  response.cookies.set(sessionCookieName(), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: sessionCookieMaxAge(),
  });
  return response;
}
