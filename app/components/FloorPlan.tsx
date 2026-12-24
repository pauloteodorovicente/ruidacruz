"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLanguage } from "@/lib/language-context";
import { Reveal } from "./Reveal";
import { ZoomableImage } from "./ZoomableImage";
import { trackEvent } from "@/lib/track-event";
import { useDialog } from "@/lib/use-dialog";
import { usePageImage } from "@/lib/page-images-context";

const floors = [
  {
    id: "rc",
    src: "/images/leca-do-balio/planta/res-do-chao.jpg",
    label: { "pt-PT": "Rés-do-Chão", "pt-BR": "Térreo", en: "Ground Floor", es: "Planta Baja", fr: "Rez-de-chaussée", it: "Piano Terra", de: "Erdgeschoss" },
  },
  {
    id: "piso1",
    src: "/images/leca-do-balio/planta/piso1-andar.jpg",
    label: { "pt-PT": "1º Andar", "pt-BR": "1º Andar", en: "1st Floor", es: "1ª Planta", fr: "1er Étage", it: "1° Piano", de: "1. Etage" },
  },
] as const;

const COPY = {
  "pt-PT": { eyebrow: "Planta", title: "Plantas do Imóvel", cta: "Ver Plantas (2 Pisos)" },
  "pt-BR": { eyebrow: "Planta", title: "Plantas do Imóvel", cta: "Ver Plantas (2 Andares)" },
  en: { eyebrow: "Floor Plan", title: "Property Floor Plans", cta: "View Plans (2 Floors)" },
  es: { eyebrow: "Plano", title: "Planos de la Propiedad", cta: "Ver Planos (2 Plantas)" },
  fr: { eyebrow: "Plan", title: "Plans de la Propriété", cta: "Voir les Plans (2 Étages)" },
  it: { eyebrow: "Planimetria", title: "Planimetrie della Proprietà", cta: "Vedi Planimetrie (2 Piani)" },
  de: { eyebrow: "Grundriss", title: "Grundrisse der Immobilie", cta: "Grundrisse ansehen (2 Etagen)" },
} as const;

export function FloorPlan() {
  const plantas = { rc: usePageImage("leca.planta-rc"), piso1: usePageImage("leca.planta-piso1") };
  const { locale } = useLanguage();
  const tFloorPlan = useTranslations("property.floorPlan");
  const [active, setActive] = useState<(typeof floors)[number]["id"]>("rc");
  const [open, setOpen] = useState(false);
  const dialogRef = useDialog(open, () => setOpen(false));
  const current = floors.find((f) => f.id === active)!;

  const copy = { ...COPY[locale], credit: "Manuel Ventura Arquitecto" };

  return (
    <section className="bg-background-raised px-6 py-10 md:px-12 md:py-14 border-y border-border">
      <Reveal className="mx-auto max-w-4xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="eyebrow text-xs tracking-[0.25em] uppercase text-accent mb-1">{copy.eyebrow}</p>
          <p className="font-display text-xl md:text-2xl">{copy.title}</p>
        </div>
        <button
          onClick={() => {
            trackEvent("floorplan_view", "122481641-38");
            setOpen(true);
          }}
          className="inline-flex items-center gap-2 border border-border px-6 py-3 text-sm tracking-[0.08em] uppercase text-foreground transition-all hover:border-accent hover:text-accent hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
        >
          {copy.cta} →
        </button>
      </Reveal>

      {open && (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={copy.title} tabIndex={-1}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-6 md:p-12"
          onClick={() => setOpen(false)}
        >
          <button
            onClick={() => setOpen(false)}
            aria-label={tFloorPlan("close")}
            className="absolute top-4 right-4 z-10 flex h-11 w-11 items-center justify-center text-white/70 hover:text-white text-3xl leading-none"
          >
            ×
          </button>

          <div
            className="flex gap-2 mb-4 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            {floors.map((f) => (
              <button
                key={f.id}
                onClick={() => setActive(f.id)}
                className={`px-4 py-2 text-xs tracking-[0.08em] uppercase border transition-colors ${
                  active === f.id
                    ? "border-accent text-accent"
                    : "border-white/30 text-white/60 hover:text-white"
                }`}
              >
                {f.label[locale]}
              </button>
            ))}
          </div>

          <div
            className="relative w-full flex-1 bg-[#f4f2ee] min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <ZoomableImage key={current.id} src={plantas[current.id]} alt={`${copy.title} — ${current.label[locale]}`} />
          </div>
          <p className="mt-3 text-[11px] text-white/65 z-10">{copy.credit}</p>
        </div>
      )}
    </section>
  );
}
