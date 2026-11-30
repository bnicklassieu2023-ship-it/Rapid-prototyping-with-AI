"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-16">
      <h1 className="ie-display text-4xl">Esta página se ha roto</h1>
      <p className="text-sm leading-6 text-muted-foreground">{error.message}</p>
      <Button type="button" size="lg" className="h-10 w-fit px-4" onClick={reset}>
        Reintentar
      </Button>
    </main>
  );
}
