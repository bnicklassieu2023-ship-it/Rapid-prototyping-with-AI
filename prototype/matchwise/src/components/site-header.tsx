import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="bg-[#000066] text-white">
      <div className="mx-auto flex h-16 w-full max-w-4xl items-center px-4">
        <Link href="/" className="font-[family-name:var(--font-montserrat)] text-xl font-extrabold tracking-tight">
          MatchWise
        </Link>
        <p className="ml-auto text-xs font-semibold tracking-wide uppercase opacity-80">Prototype</p>
      </div>
    </header>
  );
}
