import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignInCard({ mode = "sign-in" }: { mode?: "sign-in" | "sign-up" }) {
  const title = mode === "sign-in" ? "Iniciar sesión" : "Crear una cuenta";
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="ie-display text-3xl">{title}</CardTitle>
          <p className="text-sm leading-6 text-muted-foreground">
            Basta el correo. Clerk Hobby es gratis. No se ha creado una
            aplicación de Clerk para esta copia, así que este formulario está
            apagado.
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Correo electrónico</Label>
            <Input
              id="email"
              type="email"
              placeholder="tu@student.ie.edu"
              disabled
              autoComplete="email"
            />
          </div>
          <Button type="button" size="lg" disabled className="h-10">
            {title}
          </Button>
          <p className="text-sm leading-6">
            El inicio de sesión todavía no está conectado. Añade tus propias
            claves de Clerk en <code>.env.local</code>. No reutilices las claves
            de otro proyecto.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
