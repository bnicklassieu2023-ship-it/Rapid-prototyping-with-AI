export const QUESTIONS = [
  {
    id: "stage",
    prompt: "¿En qué punto de la carrera estás y qué estudias?",
    hint: "Di si acabas de empezar, si vas por la mitad o si estás a punto de terminar.",
  },
  {
    id: "job_type",
    prompt: "¿Buscas unas prácticas, un empleo a tiempo completo o cualquiera de los dos?",
    hint: "Di si ya tienes prácticas o si no las tienes.",
  },
  {
    id: "work",
    prompt: "¿Qué tipo de trabajo quieres hacer?",
    hint: "Un puesto, un sector o una tarea en la que quieras pasar el día.",
  },
  {
    id: "city",
    prompt: "¿En qué ciudad quieres trabajar?",
    hint: "Di tu primera opción y cualquier otra ciudad que aceptarías.",
  },
  {
    id: "skills",
    prompt: "¿Qué sabes hacer ya?",
    hint: "Herramientas, idiomas y tareas reales. No incluyas lo que no hayas hecho.",
  },
  {
    id: "liked",
    prompt: "¿Qué es lo que más te gustó en la universidad?",
    hint: "Una clase, un proyecto o un tipo de trabajo. No una nota.",
  },
  {
    id: "knows",
    prompt: "¿A quién conoces que pueda ayudarte a encontrar trabajo?",
    hint: "El nombre es opcional. Si no conoces a nadie, dilo.",
  },
  {
    id: "known_by",
    prompt: "¿Quién conoce ya tu trabajo?",
    hint: "Un jefe, un profesor, un compañero de clase o todavía nadie.",
  },
  {
    id: "family",
    prompt: "¿Tu familia o tu red cercana abre alguna puerta en una empresa?",
    hint: "Si es que sí, di el sector. Si es que no, di que no. No inventes un vínculo.",
  },
  {
    id: "pay",
    prompt: "¿Qué salario aceptarías y cuánto puedes flexibilizarlo?",
    hint: "Basta un rango. Si no lo sabes, dilo.",
  },
] as const;

export type QuestionId = (typeof QUESTIONS)[number]["id"];
export type Answers = Record<QuestionId, string>;

export function emptyAnswers(): Answers {
  return {
    stage: "",
    job_type: "",
    work: "",
    city: "",
    skills: "",
    liked: "",
    knows: "",
    known_by: "",
    family: "",
    pay: "",
  };
}

export function parseAnswers(input: unknown): Answers | null {
  if (!input || typeof input !== "object") return null;
  const record = input as Record<string, unknown>;
  const answers = emptyAnswers();
  for (const question of QUESTIONS) {
    const value = record[question.id];
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    if (trimmed.length < 2 || trimmed.length > 2000) return null;
    answers[question.id] = trimmed;
  }
  return answers;
}
