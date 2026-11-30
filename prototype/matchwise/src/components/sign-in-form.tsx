"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignInForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string };
      if (!response.ok) {
        setError(data.message ?? "No se ha podido iniciar la sesión.");
        setPending(false);
        return;
      }

      window.location.assign("/questions");
    } catch {
      setError("No se ha podido iniciar la sesión.");
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="ie-display text-3xl">Iniciar sesión</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            Escribe tu correo y continúa. La primera vez, ese correo crea la
            sesión. No hace falta contraseña y no se envía ningún correo. Esto
            no es Clerk. Alumnos y profesores entran igual, con su correo.
          </p>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" size="lg" className="h-10" disabled={pending}>
              {pending ? "Entrando…" : "Continuar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
