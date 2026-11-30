import Link from "next/link";

import { IeUniversityLogo } from "@/components/ie-logo";

const links = [
  { href: "/questions", label: "Preguntas" },
  { href: "/results", label: "Resultados" },
  { href: "/qa", label: "Casos" },
  { href: "/bienvenida", label: "Configurar" },
];

const navLink =
  "font-[family-name:var(--font-montserrat)] text-[12px] leading-4 font-extrabold text-white uppercase hover:text-[#809FB7] md:text-[13px] md:leading-[25px]";

export function SiteHeader({ account }: { account: React.ReactNode }) {
  return (
    <header className="bg-[#000066] text-white">
      <div className="mx-auto flex h-20 w-full max-w-[1680px] items-center px-4 pt-2 pb-2 sm:px-12 md:h-24">
        <Link href="/" className="block shrink-0 pb-2">
          <IeUniversityLogo className="block h-[60px] w-auto" />
        </Link>
        <p className="ml-4 hidden font-[family-name:var(--font-montserrat)] text-[11px] leading-4 font-extrabold tracking-normal text-white uppercase sm:block">
          IE University · Madrid
        </p>
        <nav className="ml-auto flex flex-wrap items-center justify-end gap-4">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={navLink}>
              {link.label}
            </Link>
          ))}
          <div className="[&_a]:font-[family-name:var(--font-montserrat)] [&_a]:text-[12px] [&_a]:font-extrabold [&_a]:text-white [&_a]:uppercase [&_a]:hover:text-[#809FB7] md:[&_a]:text-[13px]">
            {account}
          </div>
        </nav>
      </div>
    </header>
  );
}
