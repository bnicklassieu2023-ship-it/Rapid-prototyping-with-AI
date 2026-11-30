"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-16">
      <h1 className="ie-display text-4xl">Something broke on this page</h1>
      <p className="text-sm leading-6 text-muted-foreground">Nothing was shown, so nothing on it can be wrong. Try again.</p>
      <Button type="button" size="lg" className="h-10 w-fit px-4" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
