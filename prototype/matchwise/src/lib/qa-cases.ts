import type { Answers } from "@/lib/questions";

export type QaCase = {
  id: string;
  title: string;
  blurb: string;
  answers: Answers;
};

export const QA_CASES: QaCase[] = [
  {
    id: "about-to-graduate",
    title: "A punto de graduarse",
    blurb: "Termina un máster y busca un primer empleo a tiempo completo.",
    answers: {
      stage:
        "Estoy en el último mes de un máster en dirección internacional en IE, en Madrid. Estoy a punto de graduarme.",
      job_type:
        "Quiero un empleo a tiempo completo. Ahora no tengo prácticas.",
      work: "Trabajo de marca o de marketing en gran consumo.",
      city: "Madrid, en primer lugar. También aceptaría Barcelona.",
      skills:
        "Sé montar una historia en diapositivas, usar Excel y trabajar en español y en inglés. Lideré un proyecto de clase sobre el lanzamiento de un producto.",
      liked: "Me gustaron los casos de marketing y los equipos con gente de otros países.",
      knows: "Conozco a dos compañeros de clase y a un profesor. No conozco a ningún responsable de selección.",
      known_by: "Un profesor conoce un proyecto de grupo. No he tenido jefe.",
      family: "No. Mi familia no trabaja en este sector.",
      pay: "Unos 28.000 a 34.000 euros al año. Puedo flexibilizarlo si el puesto encaja.",
    },
  },
  {
    id: "just-entering",
    title: "Acaba de entrar",
    blurb: "Un alumno de primer año que quiere unas prácticas de verano, no un empleo.",
    answers: {
      stage:
        "Acabo de empezar un grado en IE, en Madrid. Es mi primer año.",
      job_type:
        "Quiero unas prácticas para el verano que viene. Todavía no quiero un empleo a tiempo completo. Nunca he tenido prácticas.",
      work: "No lo tengo claro. Quizá consultoría, o una empresa pequeña.",
      city: "Madrid.",
      skills:
        "Español e inglés. Excel básico. No he tenido un empleo.",
      liked: "Me gustó la primera semana de trabajo en equipo.",
      knows: "Solo compañeros de clase.",
      known_by: "Nadie de fuera de la universidad conoce mi trabajo.",
      family: "No. Mi familia no está en una empresa que contrate alumnos.",
      pay: "Unas prácticas remuneradas normales en Madrid. No sé la cifra.",
    },
  },
  {
    id: "has-internship",
    title: "Tiene prácticas",
    blurb: "Ya está en prácticas y quiere seguir en ese tipo de trabajo.",
    answers: {
      stage: "Estoy en tercero de un grado en IE, en Madrid.",
      job_type:
        "Ahora tengo prácticas, en un equipo de marketing de un banco en Madrid. Quiero una oferta para quedarme u otras prácticas de ese tipo.",
      work: "Marketing dentro de una empresa financiera.",
      city: "Madrid.",
      skills:
        "Escribo textos cortos, uso Excel y trabajo en español y en inglés. Lo hago en las prácticas.",
      liked: "Me gustaron las clases de finanzas y me gusta el equipo de las prácticas.",
      knows: "Mi responsable y compañeros de clase.",
      known_by: "Mi responsable conoce mi trabajo. Un profesor también.",
      family: "No hay puerta familiar. El vínculo que tengo son las prácticas.",
      pay: "El salario de las prácticas me vale. Para un empleo posterior quiero al menos 30.000 euros.",
    },
  },
  {
    id: "no-internship",
    title: "No tiene prácticas",
    blurb: "Quiere unas primeras prácticas y no las tiene.",
    answers: {
      stage: "Estoy en segundo de un grado en IE, en Madrid.",
      job_type: "Quiero mis primeras prácticas. Nunca las he tenido.",
      work: "Operaciones o cadena de suministro.",
      city: "Madrid.",
      skills:
        "Español, inglés y un poco de Python de una asignatura. Todavía no he trabajado en una oficina.",
      liked: "Me gustó una clase de operaciones.",
      knows: "No conozco a nadie en una empresa.",
      known_by: "Solo compañeros de clase.",
      family: "No.",
      pay: "Cualquier salario de prácticas que sea legal.",
    },
  },
  {
    id: "has-network",
    title: "Red familiar importante",
    blurb: "Un familiar puede presentarle en la banca española.",
    answers: {
      stage: "Estoy a punto de terminar un máster de finanzas en IE, en Madrid.",
      job_type: "Quiero un empleo a tiempo completo. Ahora no tengo prácticas.",
      work: "Banca de empresas, o un programa de finanzas para graduados.",
      city: "Madrid. También estoy abierto a Londres.",
      skills: "Modelos financieros en Excel. Español, inglés y francés.",
      liked: "Me gustaron los laboratorios de finanzas.",
      knows: "Un tío es director en un banco español. También conozco a profesores.",
      known_by:
        "Los profesores conocen mi trabajo de clase. Mi tío me conoce a mí, pero no mi trabajo de la universidad.",
      family:
        "Sí. Mi familia puede presentarme en la banca española. Aun así, quiero puestos a los que pudiera llegar sin esa presentación.",
      pay: "Un salario de graduado. No quiero bajar mucho de 40.000 euros.",
    },
  },
  {
    id: "no-network",
    title: "Sin red familiar",
    blurb: "Se gradúa, sin contactos familiares ni de empresa.",
    answers: {
      stage: "Me gradúo de un grado de empresa en IE, en Madrid.",
      job_type: "Quiero un empleo a tiempo completo. No he tenido prácticas.",
      work: "Ventas o customer success en una empresa tecnológica.",
      city: "Madrid.",
      skills: "Español e inglés. Usé un CRM en un club de alumnos.",
      liked: "Me gustó una clase de emprendimiento tecnológico.",
      knows: "No conozco a nadie que trabaje en una empresa tecnológica.",
      known_by: "Un profesor vio una presentación. No he tenido un responsable.",
      family: "No. Nadie de mi familia tiene un vínculo con una empresa.",
      pay: "Soy flexible. Empezaría en torno a 26.000 euros.",
    },
  },
];

export function findQaCase(id: string) {
  return QA_CASES.find((item) => item.id === id) ?? null;
}
