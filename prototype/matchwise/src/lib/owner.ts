import "server-only";

import { hasClerk } from "@/lib/env";

export async function currentOwner() {
  if (!hasClerk()) return null;
  const { auth } = await import("@clerk/nextjs/server");
  const session = await auth();
  if (!session.userId) return null;
  const token = await session.getToken();
  if (!token) return null;
  return { userId: session.userId, token };
}
