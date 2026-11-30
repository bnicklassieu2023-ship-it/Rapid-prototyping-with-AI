import type { Metadata } from "next";

import { SignInForm } from "@/components/sign-in-form";

export const metadata: Metadata = { title: "Crear una cuenta" };

export default function SignUpPage() {
  return <SignInForm />;
}
