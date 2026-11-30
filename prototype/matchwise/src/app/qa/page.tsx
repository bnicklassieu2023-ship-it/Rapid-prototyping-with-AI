import type { Metadata } from "next";

import { QaBoard } from "@/components/qa-board";

export const metadata: Metadata = { title: "Casos de prueba" };

export default function QaPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="ie-display text-4xl">Casos de prueba</h1>
        <p className="max-w-2xl text-muted-foreground">
          Seis alumnos de ejemplo. Las respuestas están marcadas como ejemplo.
          Los empleos no están guardados aquí. Solo aparecen si se abre un
          anuncio de LinkedIn.
        </p>
      </div>
      <QaBoard />
    </main>
  );
}
