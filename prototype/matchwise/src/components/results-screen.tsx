"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { ResultsView } from "@/components/results-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { isPublicResult, RESULT_STORAGE_KEY, type PublicResult } from "@/lib/public-result";
import type { RankedJob, Weight } from "@/lib/rank";

function subscribeToStorage(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function readStoredResult() {
  return sessionStorage.getItem(RESULT_STORAGE_KEY);
}

function parseStored(raw: string | null): PublicResult | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isPublicResult(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

type SavedRun = {
  id: string;
  created_at: string;
  kind: string;
  qa_case: string | null;
  status: "ok" | "empty";
  weights: Weight[] | null;
  jobs: RankedJob[];
  search_note: string | null;
  model: string;
  dropped_unsourced: number;
};

export function ResultsScreen() {
  const stored = useSyncExternalStore(subscribeToStorage, readStoredResult, () => null);
  const storedResult = parseStored(stored);
  const [picked, setPicked] = useState<PublicResult | null>(null);
  const result = picked ?? storedResult;
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [runs, setRuns] = useState<SavedRun[]>([]);

  useEffect(() => {
    fetch("/api/runs")
      .then((response) => response.json())
      .then((data: { message?: string | null; runs?: SavedRun[] }) => {
        setSavedMessage(data.message ?? null);
        setRuns(Array.isArray(data.runs) ? data.runs : []);
      })
      .catch(() => {
        setSavedMessage("No se han podido cargar las búsquedas guardadas.");
      });
  }, []);

  return (
    <div className="flex flex-col gap-10">
      <ResultsView result={result} />
      <section className="flex flex-col gap-3">
        <h2 className="ie-display text-3xl">Búsquedas guardadas</h2>
        {savedMessage ? (
          <p className="text-sm leading-6 text-muted-foreground">{savedMessage}</p>
        ) : null}
        {runs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay búsquedas guardadas en esta cuenta.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {runs.map((run) => (
              <li key={run.id}>
                <Button
                  type="button"
                  variant="outline"
                  className="h-auto w-full justify-between px-3 py-3 text-left"
                  onClick={() =>
                    setPicked({
                      code: run.status,
                      message:
                        run.status === "ok"
                          ? `Búsqueda guardada con ${run.jobs.length} ${run.jobs.length === 1 ? "oferta" : "ofertas"}.`
                          : "Búsqueda guardada. La búsqueda no conservó ninguna oferta.",
                      model: run.model,
                      weights: run.weights,
                      jobs: run.jobs,
                      dropped: run.dropped_unsourced,
                      searchNote: run.search_note ?? "",
                      saved: true,
                      saveMessage: "Cargada desde tu cuenta.",
                      qaCase: run.qa_case,
                    })
                  }
                >
                  <span>
                    {new Date(run.created_at).toLocaleString("es-ES")} · {run.kind === "qa" ? "caso" : "alumno"}
                    {run.qa_case ? ` · ${run.qa_case}` : ""}
                  </span>
                  <Badge variant="secondary">{run.jobs?.length ?? 0} empleos</Badge>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
