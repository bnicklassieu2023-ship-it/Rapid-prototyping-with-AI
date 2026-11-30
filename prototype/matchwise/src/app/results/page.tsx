import type { Metadata } from "next";

import { ResultsScreen } from "@/components/results-screen";

export const metadata: Metadata = { title: "Resultados" };

export default function ResultsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="ie-display text-4xl">Resultados</h1>
        <p className="max-w-2xl text-muted-foreground">
          Un puesto solo aparece si se ha abierto su anuncio de LinkedIn. No
          entran otros portales. Los perfiles de antiguos alumnos, como mucho
          tres, solo aparecen si se ha abierto ese perfil.
        </p>
      </div>
      <ResultsScreen />
    </main>
  );
}
