import { NextResponse, type NextRequest } from "next/server";

import { readSession, sessionCookieName } from "@/lib/session";

const PROTECTED = ["/questions", "/results", "/qa", "/api/research", "/api/runs"];

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const needsSession = PROTECTED.some(
    (item) => path === item || path.startsWith(`${item}/`),
  );
  if (!needsSession) return NextResponse.next();
  const email = await readSession(request.cookies.get(sessionCookieName())?.value);
  if (email) return NextResponse.next();
  if (path.startsWith("/api/")) {
    return NextResponse.json(
      { message: "Inicia sesión con tu correo antes de seguir." },
      { status: 401 },
    );
  }
  const signIn = new URL("/sign-in", request.url);
  return NextResponse.redirect(signIn);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|mp4|webm|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
