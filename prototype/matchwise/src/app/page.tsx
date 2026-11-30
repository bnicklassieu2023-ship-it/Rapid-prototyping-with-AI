import { MatchWiseApp } from "@/components/matchwise-app";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-4 py-12">
      <section className="flex flex-col gap-4">
        <p className="text-[11px] font-extrabold tracking-wide text-[#000066] uppercase">For US undergraduates</p>
        <h1 className="ie-display text-4xl sm:text-5xl">Five openings you can actually act on.</h1>
        <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
          Answer four questions. Every opening we show has a live link, shows the posting’s own deadline, and quotes what the
          employer says about work authorisation. We show fewer jobs on purpose, and no employer can pay to be on the list.
        </p>
      </section>
      <MatchWiseApp />
    </main>
  );
}
