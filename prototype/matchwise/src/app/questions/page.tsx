import type { Metadata } from "next";

import { QuestionForm } from "@/components/question-form";

export const metadata: Metadata = { title: "Preguntas" };

export default function QuestionsPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-2">
        <h1 className="ie-display text-4xl">10 preguntas</h1>
        <p className="max-w-2xl text-muted-foreground">
          Basta una respuesta breve. Sirven para saber qué trabajo, qué
          ciudad, qué salario y qué red hay que ponderar en tu caso.
        </p>
      </div>
      <QuestionForm />
    </main>
  );
}
