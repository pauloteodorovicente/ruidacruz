import type { AppLocale } from "@/i18n/routing";

// Empreendimentos em Portugal (reunião com o Rui, 10/12): saem da lista de
// imóveis e ficam numa página própria.
const PT_DEVELOPMENT_REFERENCES = ["onegreenway", "verdelago", "verdelago6"];

export function isPortugalDevelopment(property: { reference: string }): boolean {
  return PT_DEVELOPMENT_REFERENCES.includes(property.reference);
}

type PortugalUi = { properties: string; title: string; subtitle: string };

const UI: Record<AppLocale, PortugalUi> = {
  "pt-PT": { properties: "Imóveis", title: "Empreendimentos em Portugal", subtitle: "Verdelago, no Algarve, e One Green Way, na Quinta do Lago." },
  "pt-BR": { properties: "Imóveis", title: "Empreendimentos em Portugal", subtitle: "Verdelago, no Algarve, e One Green Way, na Quinta do Lago." },
  en: { properties: "Properties", title: "Developments in Portugal", subtitle: "Verdelago, in the Algarve, and One Green Way, in Quinta do Lago." },
  es: { properties: "Inmuebles", title: "Promociones en Portugal", subtitle: "Verdelago, en el Algarve, y One Green Way, en Quinta do Lago." },
  fr: { properties: "Biens", title: "Programmes au Portugal", subtitle: "Verdelago, en Algarve, et One Green Way, à Quinta do Lago." },
  it: { properties: "Immobili", title: "Complessi in Portogallo", subtitle: "Verdelago, in Algarve, e One Green Way, a Quinta do Lago." },
  de: { properties: "Immobilien", title: "Neubauprojekte in Portugal", subtitle: "Verdelago an der Algarve und One Green Way in Quinta do Lago." },
};

export function portugalUi(locale: string): PortugalUi {
  return UI[locale as AppLocale] ?? UI["pt-PT"];
}
