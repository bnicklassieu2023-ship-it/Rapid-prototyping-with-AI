import { PARAMETERS } from "@/lib/parameters";

const steps = [
  "Inicia sesión con tu correo.",
  "Responde 10 preguntas breves sobre el trabajo que buscas.",
  "Se abren anuncios públicos de LinkedIn y se fija el peso de cada factor a partir de tus respuestas.",
  "Ves como mucho 10 empleos de LinkedIn, con una puntuación, un motivo y, si se han abierto, hasta tres perfiles.",
];

function StepNumber({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 36 48" className="h-12 w-9 shrink-0" aria-hidden="true">
      <text
        x="0"
        y="34"
        fill="#000066"
        style={{
          fontFamily: "var(--font-pt-serif), 'PT Serif', serif",
          fontSize: 36,
        }}
      >
        {n}
      </text>
      <line x1="0" y1="46" x2="24" y2="46" stroke="#46beff" strokeWidth="2" />
    </svg>
  );
}

function StepLink({ vertical }: { vertical?: boolean }) {
  if (vertical) {
    return (
      <svg viewBox="0 0 2 24" className="my-2 h-6 w-0.5 md:hidden" aria-hidden="true">
        <line x1="1" y1="0" x2="1" y2="24" stroke="#000066" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 2" className="mt-6 hidden h-0.5 w-8 shrink-0 md:block" aria-hidden="true">
      <line x1="0" y1="1" x2="32" y2="1" stroke="#000066" strokeWidth="2" />
    </svg>
  );
}

export function HowItWorks() {
  return (
    <section className="flex flex-col gap-8">
      <h2 className="ie-display text-3xl">Cómo funciona</h2>
      <ol className="flex flex-col md:flex-row md:items-start md:gap-4">
        {steps.map((step, index) => (
          <li key={step} className="flex flex-1 flex-col md:flex-row md:items-start md:gap-4">
            <div className="flex flex-1 gap-4">
              <StepNumber n={index + 1} />
              <p className="font-[family-name:var(--font-montserrat)] text-sm leading-6">
                {step}
              </p>
            </div>
            {index < steps.length - 1 ? (
              <>
                <StepLink vertical />
                <StepLink />
              </>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SixFactors() {
  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <h2 className="ie-display text-3xl">Seis factores</h2>
        <p className="max-w-2xl text-muted-foreground">
          Tus respuestas fijan el peso de cada factor. Una puntuación solo se
          usa si el anuncio abierto de LinkedIn da algo que puntuar.
        </p>
      </div>
      <div>
        <svg
          viewBox="0 0 1200 40"
          className="hidden h-10 w-full lg:block"
          aria-hidden="true"
          preserveAspectRatio="none"
        >
          <line
            x1="0"
            y1="6"
            x2="1200"
            y2="6"
            stroke="#46beff"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="0"
            y1="14"
            x2="1200"
            y2="14"
            stroke="#000066"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {PARAMETERS.map((item, index) => {
            const x = ((index + 0.5) / PARAMETERS.length) * 1200;
            return (
              <line
                key={item.id}
                x1={x}
                y1="14"
                x2={x}
                y2="40"
                stroke="#000066"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6 lg:gap-4">
          {PARAMETERS.map((item) => (
            <li key={item.id} className="border-l-2 border-[#000066] pl-4 lg:border-l-0 lg:pl-0">
              <p className="font-[family-name:var(--font-montserrat)] text-sm font-extrabold uppercase">
                {item.label}
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.meaning}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
