export const PARAMETER_IDS = [
  "ie_relationship",
  "ie_alumni",
  "person_fit",
  "role_fit",
  "salary",
  "city",
] as const;

export type ParameterId = (typeof PARAMETER_IDS)[number];

export const PARAMETERS: {
  id: ParameterId;
  label: string;
  meaning: string;
}[] = [
  {
    id: "ie_relationship",
    label: "Relación con IE",
    meaning: "Qué relación tiene IE con esa empresa.",
  },
  {
    id: "ie_alumni",
    label: "Antiguos alumnos de IE",
    meaning: "Cuántas personas de IE trabajan allí.",
  },
  {
    id: "person_fit",
    label: "Encaje contigo",
    meaning: "Cuánto encaja la empresa con este alumno.",
  },
  {
    id: "role_fit",
    label: "Encaje con el puesto",
    meaning: "Cuánto encaja el texto de la oferta con lo que sabe hacer.",
  },
  {
    id: "salary",
    label: "Salario",
    meaning: "Si el salario publicado encaja con lo que ha pedido.",
  },
  {
    id: "city",
    label: "Ciudad",
    meaning: "Si el empleo está en una ciudad que quiere.",
  },
];

export function parameterLabel(id: ParameterId) {
  return PARAMETERS.find((item) => item.id === id)?.label ?? id;
}
