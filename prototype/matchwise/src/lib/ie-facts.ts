export type IeFact = {
  text: string;
  sourceLabel: string;
  sourceUrl: string;
  showOnHome: boolean;
};

export const IE_FACTS: IeFact[] = [
  {
    text: "Talento y carreras de IE recibe a las empresas en la calle Velázquez 130, planta 8, 28006 Madrid; en IE Tower, paseo de la Castellana 259, planta 15, despacho 05; y en Segovia, en la calle Cardenal Zúñiga 12. Los correos publicados son recruit@ie.edu y careers.online@ie.edu. El teléfono publicado es +34 915 689 622.",
    sourceLabel: "Talento y carreras de IE",
    sourceUrl: "https://www.ie.edu/talent-careers/recruit-at-ie/",
    showOnHome: true,
  },
  {
    text: "En esa misma página, IE dice que cuenta con más de 80.000 antiguos alumnos en más de 165 países, más de 85.000 profesionales de IE en el mundo, y que el 25 % de los antiguos alumnos de IE University acaban creando su propia empresa.",
    sourceLabel: "Talento y carreras de IE",
    sourceUrl: "https://www.ie.edu/talent-careers/recruit-at-ie/",
    showOnHome: true,
  },
  {
    text: "Las preguntas frecuentes de antiguos alumnos nombran los campus de IE Tower, María de Molina y Segovia. Alumni House está en la calle María de Molina 11-13-15, en Madrid. Los antiguos alumnos pueden usar las bibliotecas de María de Molina 31 Bis y del campus principal de Segovia.",
    sourceLabel: "Preguntas frecuentes de antiguos alumnos",
    sourceUrl: "https://www.ie.edu/alumni/frequently-asked-questions/",
    showOnHome: true,
  },
  {
    text: "The IE Alumni Madrid Club page lists 1,302 members. Its address is Calle María de Molina 11, Madrid 28006. Its email is madrid.alumni.club@ie.edu.",
    sourceLabel: "IE Alumni Madrid Club",
    sourceUrl: "https://ieconnects.ie.edu/ieamadrid/home/",
    showOnHome: false,
  },
  {
    text: "Los antiguos alumnos conservan un correo de por vida @alumni.ie.edu, el directorio de IE Connects, Ask IE Alumni y el IE Career Portal. IE indica que el acompañamiento está disponible hasta dos años después de graduarse para los de grado y de máster.",
    sourceLabel: "Beneficios para antiguos alumnos",
    sourceUrl: "https://www.ie.edu/alumni/ie-for-life/",
    showOnHome: true,
  },
  {
    text: "El 24 de octubre de 2025, IE escribió que el IE Careers Forum en IE Tower reunió a alumnos y graduados de 185 países con responsables de selección de 100 multinacionales. Las empresas citadas en esa noticia son Amazon, Bain & Company, LVMH, L'Oréal, Roche, PwC, EY, Salesforce, Celonis, Santander, BBVA, Intesa Sanpaolo, Bertelsmann y BMC.",
    sourceLabel: "IE Careers Forum 2025",
    sourceUrl:
      "https://www.ie.edu/university/news-events/news/ie-university-brings-together-100-multinationals-ie-careers-forum-2025/",
    showOnHome: true,
  },
  {
    text: "IE's Diversified Industries report, June 2026, says that sector was 35.2% of 2025 placements, and Spain was 41% of MBA hires in it. Top consumer recruiters by 2025 volume in that report: L'Oréal 21, Estée Lauder 11, LVMH and Loewe 11, Radisson 10, Philip Morris 8, P&G 8. Strategic partnerships named there: Uniqlo, Siemens, Suntory, Emerson, Cemex, Signify. Other employers named in the report's sector lists include AB InBev, Carrefour, Danone, Emma, Ferrero, Leroy Merlin, Mondelez, Nestlé, Red Bull, Armani, Chalhoub, Luxottica, Richemont, Acciona, Airbus, BASF, Iberdrola, Louis Dreyfus, Qatar Airways, Repsol, Shell, TotalEnergies, Eli Lilly, GSK, Johnson & Johnson, Novartis, Sandoz, Roche, WPP, Marriott, and Meliá. These are placement and partnership notes, not open jobs.",
    sourceLabel: "IE Diversified Industries report, June 2026",
    sourceUrl: "https://static.ie.edu/T%26C/Industry%20Report_Diversified_2026.pdf",
    showOnHome: false,
  },
  {
    text: "IE's Finance report, June 2026, says finance was 17.7% of 2025 placements (397). It names BBVA, Santander, and CaixaBank as anchor recruiters for Madrid and Spain. Highest-volume finance employers in that report: Revolut 12, BBVA 10, Banco Santander 8, UBS 7, JP Morgan 5, BNP Paribas 5, Rothschild & Co 5. Also named with smaller counts: Aon, Marsh & McLennan, Visa, Alter Domus, American Express, Mastercard, Deutsche Bank, and Arcano. These counts are placements tracked by Talent & Careers, not a current headcount and not open jobs.",
    sourceLabel: "IE Finance report, June 2026",
    sourceUrl: "https://static.ie.edu/T%26C/Industry%20Report_Finance_2026.pdf",
    showOnHome: false,
  },
  {
    text: "IE's Technology report, June 2026, says IE recorded 310 technology placements in 2025, and 179 of them (58%) were in Spain. Cities named include Madrid, Barcelona, London, Amsterdam, Berlin, and New York. The report does not, in the pages used here, give a top-employer list, so this app does not add tech employer names from that report.",
    sourceLabel: "IE Technology report, June 2026",
    sourceUrl: "https://static.ie.edu/T%26C/Industry%20Report_Tech_2026.pdf",
    showOnHome: false,
  },
];

export const HOME_FACTS = IE_FACTS.filter((fact) => fact.showOnHome);

export function factsForPrompt() {
  return IE_FACTS.map(
    (fact) => `- ${fact.text} Source: ${fact.sourceUrl}`,
  ).join("\n");
}
