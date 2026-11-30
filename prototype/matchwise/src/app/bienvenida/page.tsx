import type { Metadata } from "next";

import { Onboarding } from "@/components/onboarding";

export const metadata: Metadata = { title: "Bienvenida" };

export default function BienvenidaPage() {
  return <Onboarding />;
}
