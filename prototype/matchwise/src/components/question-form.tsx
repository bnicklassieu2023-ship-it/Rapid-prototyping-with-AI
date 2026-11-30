"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { isPublicResult, RESULT_STORAGE_KEY } from "@/lib/public-result";
import { QUESTIONS, emptyAnswers, type Answers } from "@/lib/questions";
import { cn } from "@/lib/utils";

export function QuestionForm() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Answers>(emptyAnswers);
  const [active, setActive] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const question = QUESTIONS[active];
  const filled = QUESTIONS.filter((item) => answers[item.id].trim().length >= 2).length;

  async function search() {
    setError(null);
    if (filled < QUESTIONS.length) {
      const missing = QUESTIONS.findIndex((item) => answers[item.id].trim().length < 2);
      setActive(Math.max(missing, 0));
      setError("Responde las 10 preguntas antes de buscar.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data: unknown = await response.json();
      if (!isPublicResult(data)) {
        setError("El servidor ha enviado una respuesta que esta página no puede leer. No se listan empleos.");
        return;
      }
      sessionStorage.setItem(RESULT_STORAGE_KEY, JSON.stringify(data));
      router.push("/results");
    } catch {
      setError("La petición de búsqueda no ha llegado. No se listan empleos.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
      <ol className="flex flex-col gap-1">
        {QUESTIONS.map((item, index) => {
          const done = answers[item.id].trim().length >= 2;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-current={index === active ? "true" : undefined}
                onClick={() => setActive(index)}
                className={cn(
                  "flex w-full gap-2 rounded-lg px-2 py-2 text-left text-sm leading-5",
                  index === active ? "bg-accent" : "hover:bg-muted",
                )}
              >
                <span className="w-5 shrink-0 text-muted-foreground">{index + 1}</span>
                <span>
                  {item.prompt}
                  {done ? <span className="sr-only"> Respondida.</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Pregunta {active + 1} de {QUESTIONS.length} · {filled} respondidas
        </p>
        <label className="flex flex-col gap-2" htmlFor={question.id}>
          <span className="font-[family-name:var(--font-pt-serif)] text-3xl leading-tight font-normal normal-case">
            {question.prompt}
          </span>
          <span className="text-sm text-muted-foreground">{question.hint}</span>
          <Textarea
            id={question.id}
            value={answers[question.id]}
            minLength={2}
            maxLength={2000}
            className="min-h-32 bg-card"
            onChange={(event) =>
              setAnswers((current) => ({
                ...current,
                [question.id]: event.target.value,
              }))
            }
          />
        </label>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 px-4"
            disabled={active === 0}
            onClick={() => setActive((value) => Math.max(0, value - 1))}
          >
            Atrás
          </Button>
          {active < QUESTIONS.length - 1 ? (
            <Button
              type="button"
              size="lg"
              className="h-10 px-4"
              onClick={() => setActive((value) => value + 1)}
            >
              Siguiente
            </Button>
          ) : null}
          <Button
            type="button"
            size="lg"
            className="h-10 px-4"
            disabled={pending}
            onClick={search}
          >
            {pending ? "Buscando…" : "Buscar empleos reales"}
          </Button>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          La búsqueda abre anuncios públicos de LinkedIn. Un empleo solo aparece
          si se ha abierto su anuncio. Este botón no inventa empleos.
        </p>
      </div>
    </div>
  );
}
