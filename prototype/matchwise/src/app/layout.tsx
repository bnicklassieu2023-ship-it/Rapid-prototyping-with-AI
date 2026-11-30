import type { Metadata } from "next";
import { Montserrat, PT_Serif } from "next/font/google";

import { SiteHeader } from "@/components/site-header";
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
  title: { default: "MatchWise", template: "%s · MatchWise" },
  description: "A short list of verified internships and entry-level jobs for US undergraduates, with no paid placement.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${ptSerif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border px-4 py-6 text-sm text-muted-foreground sm:px-12">
          <div className="mx-auto w-full max-w-4xl">
            MatchWise is a student prototype built for IE University’s Rapid Prototyping with AI course. Nothing on this site is paid
            placement.
          </div>
        </footer>
      </body>
    </html>
  );
}
