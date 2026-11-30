import { connection } from "next/server";

import { connectionStatus } from "@/lib/env";
import { grokStatus } from "@/lib/grok-check";
import { storeHealth } from "@/lib/store";

export async function GET() {
  await connection();
  const [store, grok] = await Promise.all([storeHealth(), grokStatus()]);
  return Response.json({
    ...connectionStatus(),

    grok: grok === "ok",
    grokCheck: grok,

    supabase: store.kind.startsWith("supabase") && store.ok,
    saving: store.ok,
    storage: store.kind,
  });
}
