"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { ONBOARDING_KEY, readLocal, subscribeLocal } from "@/lib/onboarding";

export function OnboardingGate() {
  const router = useRouter();
  const state = useSyncExternalStore(
    subscribeLocal,
    () => (readLocal(ONBOARDING_KEY) ? "done" : "todo"),
    () => "unknown",
  );

  useEffect(() => {
    if (state === "todo") router.replace("/bienvenida");
  }, [state, router]);

  if (state !== "todo") return null;
  return <div aria-hidden className="fixed inset-0 z-[60] bg-[#000066]" />;
}
