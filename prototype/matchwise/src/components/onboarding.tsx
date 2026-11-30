"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { IeUniversityLogo } from "@/components/ie-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ONBOARDING_KEY, writeLocal } from "@/lib/onboarding";

type LocalConfig =
  | { local: true; grok: "ok" | "missing" | "invalid" | "unreachable"; storage: string; saving: boolean }
  | { local: false; message: string };

const STORAGE_LABEL: Record<string, string> = {
  "supabase-local": "Supabase local, en este ordenador (Docker).",
  "sqlite-local": "Un archivo SQLite en este ordenador (.data/ie-trabajo.sqlite).",
  "supabase-own": "Tu propio proyecto de Supabase.",
  none: "No se guardan. Ejecuta ./start.sh para guardar en tu ordenador.",
};

const GROK_LABEL: Record<string, string> = {
  ok: "Conectado. xAI ha aceptado tu clave.",
  missing: "No conectado. Es opcional: la app funciona igual.",
  invalid: "La clave guardada no funciona. La app sigue funcionando sin Grok.",
  unreachable: "No se ha podido comprobar ahora (sin conexión con xAI).",
};

const MINIMUM = [
  <>Abre una terminal en la carpeta de la app.</>,
  <>
    Escribe <code className="bg-[#f1f1f1] px-1">./start.sh</code> y pulsa Intro.
  </>,
  <>
    Abre <code className="bg-[#f1f1f1] px-1">http://127.0.0.1:3847</code> en el navegador.
  </>,
  <>Ya está. Si ves esta pantalla, lo mínimo está hecho.</>,
];

function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, reduce ? 50 : 3050);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      data-testid="onboarding-intro"
      className="ie-intro fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-[#000066] px-6 text-center text-white"
    >
      <IeUniversityLogo className="ie-intro-logo block h-[84px] w-auto" />
      <p className="ie-intro-title font-[family-name:var(--font-pt-serif)] text-4xl sm:text-5xl">
        IE Trabajo
      </p>
      <div className="h-[3px] w-56 overflow-hidden bg-white/15">
        <div className="ie-intro-bar h-full w-full bg-[#46beff]" />
      </div>
      <ol className="ie-intro-sub flex items-center gap-3 font-[family-name:var(--font-montserrat)] text-[11px] font-extrabold tracking-normal uppercase">
        {["Correo", "10 preguntas", "LinkedIn"].map((step, index) => (
          <li key={step} className="flex items-center gap-2">
            <span
              className="ie-intro-dot block size-2"
              style={{ animationDelay: `${1100 + index * 350}ms` }}
            />
            {step}
          </li>
        ))}
      </ol>
      <button
        type="button"
        onClick={onDone}
        className="absolute right-4 bottom-4 font-[family-name:var(--font-montserrat)] text-[12px] font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline"
      >
        Saltar animación
      </button>
    </div>
  );
}

function Message({ text, ok }: { text: string | null; ok: boolean }) {
  if (!text) return null;
  return (
    <p role="status" className={ok ? "text-sm text-[#000066]" : "text-sm text-destructive"}>
      {text}
    </p>
  );
}

export function Onboarding() {
  const router = useRouter();
  const [phase, setPhase] = useState<"intro" | "panel">("intro");
  const [config, setConfig] = useState<LocalConfig | null>(null);
  const [grokKey, setGrokKey] = useState("");
  const [grokMsg, setGrokMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [sb, setSb] = useState({ url: "", anon: "", service: "" });
  const [sbMsg, setSbMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const endIntro = useCallback(() => setPhase("panel"), []);

  async function load() {
    try {
      const response = await fetch("/api/local-config", { cache: "no-store" });
      setConfig((await response.json()) as LocalConfig);
    } catch {
      setConfig(null);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/local-config", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: LocalConfig) => {
        if (active) setConfig(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  async function send(body: Record<string, string>) {
    setBusy(true);
    try {
      const response = await fetch("/api/local-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as { ok?: boolean; message?: string };
      await load();
      return { ok: Boolean(data.ok), text: data.message ?? "No se ha podido guardar." };
    } catch {
      return { ok: false, text: "No se ha podido guardar." };
    } finally {
      setBusy(false);
    }
  }

  function finish() {
    writeLocal(ONBOARDING_KEY, "hecho");
    router.push("/");
  }

  const local = config?.local === true ? config : null;

  return (
    <>
      {phase === "intro" ? <Intro onDone={endIntro} /> : null}
      <main
        data-testid="onboarding"
        className="ie-panel-in mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 py-10 sm:py-14"
      >
        <section className="flex flex-col gap-3">
          <p className="font-[family-name:var(--font-montserrat)] text-[11px] font-extrabold tracking-normal text-[#000066] uppercase">
            Puesta en marcha
          </p>
          <h1 className="ie-display text-4xl sm:text-5xl">Bienvenido a IE Trabajo</h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Esto es para quien pone la app en marcha en su ordenador. Primero,
            lo mínimo. Después, cosas opcionales.
          </p>
        </section>

        <section className="flex flex-col gap-4 border-l-4 border-[#46beff] pl-4" aria-labelledby="minimo">
          <h2 id="minimo" className="ie-display text-3xl">
            Lo mínimo
          </h2>
          <ol data-testid="minimum-steps" className="flex list-decimal flex-col gap-2 pl-5 text-base leading-7">
            {MINIMUM.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
          <ul className="flex flex-col gap-1 text-base leading-7">
            <li>No tienes que crear Supabase.</li>
            <li>No tienes que pagar nada.</li>
            <li>No tienes que conectar Grok.</li>
          </ul>
          <p className="text-sm leading-6 text-muted-foreground">
            Necesitas Node 22 o más nuevo. Docker es opcional: con Docker,
            <code className="px-1">./start.sh</code> usa Supabase local; sin
            Docker, guarda las búsquedas en un archivo de tu ordenador.
          </p>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="estado">
          <h2 id="estado" className="ie-display text-2xl">
            Cómo está ahora
          </h2>
          {local ? (
            <dl data-testid="status" className="grid gap-2 text-sm leading-6 sm:grid-cols-[180px_1fr]">
              <dt className="font-semibold">Búsquedas guardadas en</dt>
              <dd>{local.saving ? STORAGE_LABEL[local.storage] : STORAGE_LABEL.none}</dd>
              <dt className="font-semibold">Grok (opcional)</dt>
              <dd>{GROK_LABEL[local.grok]}</dd>
              <dt className="font-semibold">Empleos</dt>
              <dd>Solo anuncios públicos de LinkedIn que se han abierto. Si LinkedIn no deja abrirlos, la lista sale vacía.</dd>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">
              {config && config.local === false ? config.message : "Comprobando…"}
            </p>
          )}
        </section>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="button" size="lg" className="h-11 px-5" onClick={finish}>
            Continuar a la app
          </Button>
          <Button type="button" size="lg" variant="outline" className="h-11 px-5" onClick={finish}>
            Saltar
          </Button>
        </div>

        <section className="flex flex-col gap-6 border-t border-border pt-8" aria-labelledby="mas">
          <div className="flex flex-col gap-2">
            <h2 id="mas" className="ie-display text-3xl">
              Si quieres más (opcional)
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Las claves se guardan solo en este ordenador, en
              <code className="px-1">.env.local</code>. No van al zip ni a GitHub.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-[family-name:var(--font-montserrat)] text-base font-bold">
              Clave de Grok (XAI_API_KEY)
            </h3>
            <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm leading-6">
              <li>
                Entra en{" "}
                <a className="underline underline-offset-4" href="https://console.x.ai" target="_blank" rel="noreferrer">
                  console.x.ai
                </a>{" "}
                con tu cuenta.
              </li>
              <li>Ve a «API Keys» y crea una clave.</li>
              <li>Cópiala y pégala aquí. Se comprueba con xAI antes de guardarla.</li>
            </ol>
            <p className="text-sm leading-6">
              Ojo: xAI puede cobrar por usar la clave. Si no quieres gastar
              dinero, déjalo vacío. Hoy la búsqueda de empleos no la necesita:
              usa solo anuncios públicos de LinkedIn. Modelo previsto: grok-4.7.
            </p>
            {local ? (
              <form
                className="flex flex-col gap-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const result = await send({ action: "grok", xaiApiKey: grokKey });
                  setGrokMsg(result);
                  setGrokKey("");
                }}
              >
                <Label htmlFor="xai">XAI_API_KEY</Label>
                <Input
                  id="xai"
                  type="password"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="xai-…"
                  value={grokKey}
                  onChange={(event) => setGrokKey(event.target.value)}
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" disabled={busy || !grokKey.trim()}>
                    Comprobar y guardar
                  </Button>
                  {local.grok !== "missing" ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={async () => setGrokMsg(await send({ action: "grok-remove" }))}
                    >
                      Borrar la clave
                    </Button>
                  ) : null}
                </div>
                <Message text={grokMsg?.text ?? null} ok={grokMsg?.ok ?? false} />
              </form>
            ) : null}
          </div>

          <details className="flex flex-col gap-3">
            <summary className="cursor-pointer font-[family-name:var(--font-montserrat)] text-base font-bold">
              Avanzado: tu propio proyecto de Supabase
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              <p className="text-sm leading-6">
                No hace falta. Por defecto todo se guarda en tu ordenador. Usa
                esto solo si quieres guardar en un proyecto tuyo.
              </p>
              <ol className="flex list-decimal flex-col gap-1 pl-5 text-sm leading-6">
                <li>
                  Crea un proyecto en{" "}
                  <a className="underline underline-offset-4" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">
                    supabase.com
                  </a>{" "}
                  con el plan gratuito (Free).
                </li>
                <li>
                  En «SQL Editor», ejecuta el archivo
                  <code className="px-1">supabase/migrations/20261130120000_runs.sql</code>.
                </li>
                <li>En «Project Settings → API», copia la URL, la clave anon y la clave service_role.</li>
                <li>Pégalas aquí. Se comprueban antes de guardarlas.</li>
              </ol>
              {local ? (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={async (event) => {
                    event.preventDefault();
                    const result = await send({
                      action: "supabase-own",
                      supabaseUrl: sb.url,
                      supabaseAnonKey: sb.anon,
                      supabaseServiceRoleKey: sb.service,
                    });
                    setSbMsg(result);
                    setSb({ url: "", anon: "", service: "" });
                  }}
                >
                  <Label htmlFor="sb-url">URL del proyecto</Label>
                  <Input
                    id="sb-url"
                    type="url"
                    autoComplete="off"
                    placeholder="https://xxxx.supabase.co"
                    value={sb.url}
                    onChange={(event) => setSb({ ...sb, url: event.target.value })}
                  />
                  <Label htmlFor="sb-anon">Clave anon</Label>
                  <Input
                    id="sb-anon"
                    type="password"
                    autoComplete="off"
                    value={sb.anon}
                    onChange={(event) => setSb({ ...sb, anon: event.target.value })}
                  />
                  <Label htmlFor="sb-service">Clave service_role</Label>
                  <Input
                    id="sb-service"
                    type="password"
                    autoComplete="off"
                    value={sb.service}
                    onChange={(event) => setSb({ ...sb, service: event.target.value })}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={busy}>
                      Comprobar y guardar
                    </Button>
                    {local.storage === "supabase-own" ? (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy}
                        onClick={async () => setSbMsg(await send({ action: "supabase-local" }))}
                      >
                        Volver a guardar en mi ordenador
                      </Button>
                    ) : null}
                  </div>
                  <Message text={sbMsg?.text ?? null} ok={sbMsg?.ok ?? false} />
                </form>
              ) : null}
            </div>
          </details>
        </section>

        <section className="flex flex-col gap-2 border-t border-border pt-8" aria-labelledby="despues">
          <h2 id="despues" className="ie-display text-2xl">
            Más tarde (no es parte de lo mínimo)
          </h2>
          <p className="text-sm leading-6">
            Subir el código a GitHub, por partes, con ayuda de Claude. Las
            instrucciones están en <code className="px-1">PARA-CLAUDE.md</code>,
            dentro del zip.
          </p>
        </section>
      </main>
    </>
  );
}
