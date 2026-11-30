import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PARAMETERS, parameterLabel } from "@/lib/parameters";
import type { PublicResult } from "@/lib/public-result";
import type { RankedJob, Weight } from "@/lib/rank";

const emptyFields = [
  "Orden",
  "Puesto",
  "Empresa",
  "Ciudad",
  "Enlace",
  "Puntuación",
  "Por qué este puesto",
  "Antiguos alumnos",
];

export function ResultsView({ result }: { result: PublicResult | null }) {
  const hasJobs = Boolean(result && result.jobs.length > 0);
  const hasWeights = Boolean(result?.weights?.length);
  const layoutOnly = !hasJobs;

  return (
    <div className="flex flex-col gap-8">
      {result ? (
        <section className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <p className="text-sm leading-6">{result.message}</p>
          {result.saveMessage ? (
            <p className="mt-2 text-sm text-muted-foreground">{result.saveMessage}</p>
          ) : null}
          {result.qaCase ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Caso de ejemplo: {result.qaCase}. Las respuestas eran un ejemplo.
              Los empleos, si los hay, salen de la búsqueda.
            </p>
          ) : null}
        </section>
      ) : null}

      {layoutOnly ? (
        <section className="rounded-xl border border-dashed border-foreground/30 p-4">
          <p className="font-[family-name:var(--font-montserrat)] text-sm font-extrabold tracking-normal uppercase">
            Solo la maqueta
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-6">
            No hay empleos ordenados en esta página. Las casillas vacías
            muestran dónde iría un resultado real. No son ofertas.
          </p>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="ie-display text-3xl">Pesos para esta persona</h2>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          Cada peso indica cuánto importa ese factor para este alumno. Una
          puntuación en blanco queda fuera del total. No se trata como un cero.
        </p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PARAMETERS.map((item) => {
            const weight = result?.weights?.find((entry) => entry.id === item.id);
            return (
              <li key={item.id} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-medium">{item.label}</p>
                  <p className="font-heading text-2xl">
                    {weight ? weight.weight : "—"}
                  </p>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{item.meaning}</p>
                <p className="mt-3 text-sm leading-6">
                  {weight ? weight.why : "Sin definir. Todavía no se ha ponderado este factor."}
                </p>
              </li>
            );
          })}
        </ul>
        {hasWeights ? <WeightSum weights={result?.weights ?? []} /> : null}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="ie-display text-3xl">Ofertas mejor situadas</h2>
        {hasJobs && result ? (
          <ol className="flex flex-col gap-4">
            {result.jobs.map((job) => (
              <JobCard key={`${job.rank}-${job.url}`} job={job} />
            ))}
          </ol>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="font-[family-name:var(--font-montserrat)] text-2xl font-extrabold uppercase">
                Ficha vacía
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Aquí aparecerían hasta 10 ofertas reales. Ahora no hay ninguna.
              </p>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-3 sm:grid-cols-2">
                {emptyFields.map((field) => (
                  <div key={field}>
                    <dt className="text-xs tracking-wide text-muted-foreground uppercase">
                      {field}
                    </dt>
                    <dd className="text-sm">Vacío</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        )}
      </section>

      {result?.searchNote ? (
        <section className="text-sm leading-6">
          <h2 className="ie-display text-2xl">Nota de la búsqueda</h2>
          <p className="mt-1 text-muted-foreground">{result.searchNote}</p>
          <p className="mt-2">
            Solo las fichas de arriba han superado la comprobación de la fuente.
          </p>
        </section>
      ) : null}
    </div>
  );
}

function WeightSum({ weights }: { weights: Weight[] }) {
  const sum = weights.reduce((total, item) => total + item.weight, 0);
  return (
    <p className="text-sm text-muted-foreground">
      Los pesos suman {sum}. La puntuación los usa como partes de los
      factores que tenían una puntuación real.
    </p>
  );
}

function JobCard({ job }: { job: RankedJob }) {
  let host = "la oferta";
  try {
    host = new URL(job.url).host.replace(/^www\./, "");
  } catch {
    host = "la oferta";
  }
  return (
    <li>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{job.rank}</Badge>
            <Badge variant="outline">Puntuación {job.weightedScore}</Badge>
          </div>
          <CardTitle className="font-heading text-2xl">{job.title}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {job.employer} · {job.city}
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm leading-6">{job.summaryReason}</p>
          <a
            className="text-sm underline-offset-4 hover:underline"
            href={job.url}
            rel="noreferrer"
            target="_blank"
          >
            Oferta en {host}
          </a>
          {job.salaryNote ? (
            <p className="text-sm leading-6">
              <span className="font-medium">Salario en la oferta. </span>
              {job.salaryNote}
            </p>
          ) : null}
          <ul className="grid gap-2 sm:grid-cols-2">
            {PARAMETERS.map((item) => {
              const score = job.scores[item.id];
              return (
                <li key={item.id} className="rounded-lg bg-muted px-3 py-2 text-sm">
                  <p className="font-medium">
                    {parameterLabel(item.id)}
                    {score.used ? ` · ${score.score}` : " · fuera"}
                  </p>
                  <p className="mt-1 leading-5 text-muted-foreground">
                    {score.reason || "No se ha dado un motivo."}
                  </p>
                </li>
              );
            })}
          </ul>
          <div>
            <p className="text-sm font-medium">Antiguos alumnos de IE en esta empresa</p>
            {job.alumni.length === 0 ? (
              <p className="mt-1 text-sm text-muted-foreground">
                No se ha abierto ningún perfil de LinkedIn de antiguos alumnos en esta empresa.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {job.alumni.map((person) => (
                  <li key={person.linkedinUrl} className="text-sm">
                    <a
                      className="underline-offset-4 hover:underline"
                      href={person.linkedinUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {person.name}
                    </a>
                    {person.role ? (
                      <span className="text-muted-foreground"> · {person.role}</span>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </li>
  );
}
