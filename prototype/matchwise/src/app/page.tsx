import Link from "next/link";

import { LandingDemo } from "@/components/landing-demo";
import { OnboardingGate } from "@/components/onboarding-gate";
import { HowItWorks, SixFactors } from "@/components/landing-diagrams";
import { buttonVariants } from "@/components/ui/button";
import { HOME_FACTS } from "@/lib/ie-facts";
import { cn } from "@/lib/utils";

const campusPhotos = [
  {
    src: "/landing/ie-tower-glass.jpg",
    width: 800,
    height: 450,
    caption: "IE Tower, Madrid.",
  },
  {
    src: "/landing/maria-de-molina.jpg",
    width: 2000,
    height: 1297,
    caption: "Campus María de Molina, Madrid.",
  },
  {
    src: "/landing/robotics-lab.jpg",
    width: 2000,
    height: 1324,
    caption: "Laboratorio de robótica, campus de Madrid, IE Tower.",
  },
  {
    src: "/landing/fab-lab.jpg",
    width: 2000,
    height: 1324,
    caption: "Fab Lab, campus de Madrid, IE Tower.",
  },
];

export default function Home() {
  return (
    <main>
      <OnboardingGate />
      <LandingDemo src="/demo.mp4" />
      <figure>
        <img
          src="/landing/tower-madrid.jpg"
          alt="IE Tower, Madrid."
          width={1024}
          height={682}
          className="h-[300px] w-full object-cover sm:h-[420px] lg:h-[480px]"
        />
        <figcaption className="mx-auto w-full max-w-[1680px] px-4 pt-2 text-sm text-muted-foreground sm:px-12">
          IE Tower, Madrid.
        </figcaption>
      </figure>

      <div className="mx-auto flex w-full max-w-[1680px] flex-col gap-16 px-4 py-10 sm:px-12 sm:py-16">
        <section className="flex max-w-3xl flex-col gap-4">
          <p className="font-[family-name:var(--font-montserrat)] text-[11px] font-extrabold tracking-normal text-[#000066] uppercase">
            IE University · Madrid
          </p>
          <h1 className="ie-display text-4xl sm:text-5xl">
            Una lista corta de empleos reales para un alumno.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-muted-foreground">
            Diez preguntas. Se abren anuncios públicos de LinkedIn y se
            ordenan como mucho diez. Un empleo solo aparece si se ha abierto
            su anuncio. No se inventan ofertas.
          </p>
          <p className="max-w-xl text-base leading-7">
            Alumnos y profesores entran con su correo, sin contraseña.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/sign-in"
              className={cn(buttonVariants({ size: "lg" }), "h-10 px-4")}
            >
              Iniciar sesión
            </Link>
            <Link
              href="/questions"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 px-4",
              )}
            >
              Responder 10 preguntas
            </Link>
          </div>
        </section>

        <HowItWorks />
        <SixFactors />

        <section className="flex flex-col gap-4">
          <ul className="grid gap-6 sm:grid-cols-2">
            {campusPhotos.map((photo) => (
              <li key={photo.src}>
                <figure>
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    width={photo.width}
                    height={photo.height}
                    className="aspect-[3/2] w-full object-cover"
                  />
                  <figcaption className="pt-2 text-sm text-muted-foreground">
                    {photo.caption}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">Fotos de IE University.</p>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="ie-display text-3xl">Sobre IE</h2>
          <p className="max-w-2xl text-muted-foreground">
            Estas notas salen de las páginas del propio IE. No son una bolsa de
            empleo. Una empresa no se ordena aquí salvo que una búsqueda en
            directo abra una oferta vigente.
          </p>
          <ul className="flex flex-col gap-6">
            {HOME_FACTS.map((fact) => (
              <li key={fact.sourceUrl + fact.text.slice(0, 24)} className="text-sm leading-6">
                <p>{fact.text}</p>
                <a
                  className="mt-2 inline-block text-muted-foreground underline-offset-4 hover:text-[#809FB7] hover:underline"
                  href={fact.sourceUrl}
                >
                  {fact.sourceLabel}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
