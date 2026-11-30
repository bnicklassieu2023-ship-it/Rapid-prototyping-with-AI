import type { Answers } from "./questions";
import { PARAMETER_IDS, type ParameterId } from "./parameters";
import type { Weight } from "./rank";

const WHY: Record<ParameterId, string> = {
  ie_relationship: "La relación de IE con la empresa pesa según la red y el momento de este alumno.",
  ie_alumni: "Los antiguos alumnos pesan más si la red personal abre puertas, y menos si no hay esa red.",
  person_fit: "El encaje con la persona sale de lo que estudia y de lo que le gustó en la universidad.",
  role_fit: "El puesto pesa por el tipo de trabajo y por lo que ya sabe hacer.",
  salary: "El salario pesa si ha puesto una cifra, y pesa poco si dice que no lo sabe.",
  city: "La ciudad pesa porque ha dicho dónde quiere trabajar.",
};

export function weightsForStudent(answers: Answers): Weight[] {
  const stage = answers.stage.toLowerCase();
  const jobType = answers.job_type.toLowerCase();
  const family = answers.family.toLowerCase();
  const pay = answers.pay.toLowerCase();
  let role = 28;
  let city = 18;
  let person = 18;
  let salary = 12;
  let relationship = 12;
  let alumni = 12;

  if (/\d/.test(pay)) {
    salary += 10;
    role -= 4;
  }
  if (/no s[eé]|no lo s[eé]/.test(pay)) salary = 4;
  const starting = /primer a[nñ]o|acabo de empezar|acabo de entrar/.test(stage);
  const internship =
    /pr[aá]cticas/.test(jobType) && !/tiempo completo/.test(jobType);
  if (starting || internship) {
    salary = Math.min(salary, 6);
    role += 8;
    relationship += 4;
  }
  if (/a punto|último mes|ultimo mes|me grad[uú]o/.test(stage)) {
    role += 4;
    salary += 4;
  }
  const familyYes =
    /\bs[ií]\b|t[ií]o|presentarme|puede present/.test(family) &&
    !family.trim().startsWith("no");
  const familyNo =
    family.trim().startsWith("no") ||
    /no hay puerta|nadie de mi familia|no\. mi familia/.test(family);
  if (familyYes) {
    alumni += 10;
    relationship += 6;
    person += 4;
    role -= 4;
  }
  if (familyNo) {
    alumni = Math.max(4, alumni - 6);
    role += 6;
  }
  if (/madrid|barcelona|londres|london|segovia/.test(answers.city.toLowerCase())) {
    city += 6;
  }

  const raw: Record<ParameterId, number> = {
    ie_relationship: relationship,
    ie_alumni: alumni,
    person_fit: person,
    role_fit: role,
    salary,
    city,
  };
  const sum = PARAMETER_IDS.reduce((total, id) => total + raw[id], 0);
  const weights = PARAMETER_IDS.map((id) => ({
    id,
    weight: Math.max(1, Math.round((raw[id] / sum) * 100)),
    why: WHY[id],
  }));
  const drift = 100 - weights.reduce((total, item) => total + item.weight, 0);
  const last = weights[weights.length - 1];
  if (last) last.weight = Math.max(1, last.weight + drift);
  return weights;
}
