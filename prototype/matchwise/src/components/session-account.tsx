import { cookies } from "next/headers";
import Link from "next/link";

import { readSession, sessionCookieName } from "@/lib/session";

export async function SessionAccount() {
  const jar = await cookies();
  const email = await readSession(jar.get(sessionCookieName())?.value);
  if (!email) {
    return (
      <Link href="/sign-in" className="hover:text-[#809FB7]">
        Iniciar sesión
      </Link>
    );
  }
  return (
    <span className="max-w-40 truncate text-[12px] font-semibold normal-case md:text-[13px]">
      {email}
    </span>
  );
}
