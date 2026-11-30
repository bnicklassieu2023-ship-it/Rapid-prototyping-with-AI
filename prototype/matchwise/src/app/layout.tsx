import type { Metadata } from "next";
import { Montserrat, PT_Serif } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";

import { ConnectionBanner } from "@/components/connection-banner";
import { SessionAccount } from "@/components/session-account";
import { SiteHeader } from "@/components/site-header";
import { hasClerk } from "@/lib/env";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-montserrat",
});

const ptSerif = PT_Serif({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-pt-serif",
});

export const metadata: Metadata = {
  title: {
    default: "IE Trabajo",
    template: "%s · IE Trabajo",
  },
  description:
    "Una lista breve de ofertas de empleo reales para un alumno de IE University en Madrid.",
};

function signInLink() {
  return (
    <Link href="/sign-in" className="hover:text-[#809FB7]">
      Iniciar sesión
    </Link>
  );
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const clerk = hasClerk();
  const account = (
    <Suspense fallback={signInLink()}>
      <SessionAccount />
    </Suspense>
  );

  const page = (
    <>
      <SiteHeader account={account} />
      <ConnectionBanner />
      <div className="flex-1">{children}</div>
      <footer className="border-t border-border px-4 py-6 text-sm text-muted-foreground sm:px-12">
        <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p>IE Trabajo no es el portal oficial de empleo de IE.</p>
          <a
            className="underline-offset-4 hover:text-[#809FB7] hover:underline"
            href="https://www.ie.edu/talent-careers/"
          >
            Talento y carreras de IE
          </a>
        </div>
      </footer>
    </>
  );

  const html = (
    <html
      lang="es"
      className={`${montserrat.variable} ${ptSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{page}</body>
    </html>
  );

  if (!clerk) return html;

  const { ClerkProvider } = await import("@clerk/nextjs");
  return <ClerkProvider>{html}</ClerkProvider>;
}
