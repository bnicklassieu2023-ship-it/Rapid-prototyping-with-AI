import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function AuthHeader() {
  const { userId } = await auth();
  if (!userId) {
    return (
      <Link
        href="/sign-in"
        className={cn(buttonVariants({ size: "lg" }), "px-3")}
      >
        Iniciar sesión
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2 pl-2">
      <span className="text-sm text-white">Sesión iniciada</span>
      <UserButton />
    </div>
  );
}
