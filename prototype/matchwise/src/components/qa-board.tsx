"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isPublicResult, RESULT_STORAGE_KEY } from "@/lib/public-result";
import { QA_CASES } from "@/lib/qa-cases";
import { QUESTIONS } from "@/lib/questions";
import { useRouter } from "next/navigation";

export function QaBoard() {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function runCase(id: string) {
    setNotice(null);
    setPendingId(id);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qaCase: id }),
      });
      const data: unknown = await response.json();
      if (!isPublicResult(data)) {
        setNotice("El servidor ha enviado una respuesta que esta página no puede leer. Este caso no se ha ejecutado.");
        return;
      }
      if (data.code !== "ok" && data.code !== "empty") {
        setNotice(data.message);
        return;
      }
      sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(data));
      router.push("/results");
    } catch {
      setNotice("La petición no ha llegado. Este caso no se ha ejecutado y no se listan empleos.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {notice ? (
        <p className="bg-[#f1f1f1] p-4 text-sm leading-6">{notice}</p>
      ) : (
        <p className="text-sm leading-6 text-muted-foreground">
          Pulsa un botón para enviar ese ejemplo por la misma búsqueda de
          LinkedIn que un alumno con la sesión iniciada. Si no se abre ningún
          anuncio, la lista se queda vacía.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {QA_CASES.map((item) => (
          <Card key={item.id}>
            <CardHeader>
              <CardTitle className="font-heading text-2xl">{item.title}</CardTitle>
              <p className="text-sm text-muted-foreground">{item.blurb}</p>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <details className="rounded-lg bg-muted px-3 py-2">
                <summary className="cursor-pointer text-sm font-medium">
                  Respuestas de ejemplo, no es un alumno real
                </summary>
                <dl className="mt-3 flex flex-col gap-2">
                  {QUESTIONS.map((question) => (
                    <div key={question.id}>
                      <dt className="text-sm font-medium">{question.prompt}</dt>
                      <dd className="text-sm leading-5 text-muted-foreground">
                        {item.answers[question.id]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
              <Button
                type="button"
                size="lg"
                className="h-10"
                disabled={pendingId !== null}
                onClick={() => runCase(item.id)}
              >
                {pendingId === item.id ? "Abriendo anuncios…" : "Ejecutar este caso"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
