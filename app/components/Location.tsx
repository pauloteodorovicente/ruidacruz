"use client";

import { useLanguage } from "@/lib/language-context";
import { Reveal } from "./Reveal";
import { trackEvent } from "@/lib/track-event";

// Coordenadas exatas que o Rui indicou (Quinta do Chantre), em formato de
// busca simples — não "place", para não abrir a ficha completa do Google
// com anúncios de hotéis/aluguer de temporada da região ao lado.
const MAP_URL = "https://www.google.com/maps/search/?api=1&query=41.221706,-8.625612";

export function Location() {
  const { t } = useLanguage();
  const l = t.location;

  return (
    <section className="bg-background-raised px-6 py-14 md:px-12 md:py-20 border-y border-border">
      <Reveal className="mx-auto max-w-2xl block">
        <p className="eyebrow text-xs tracking-[0.25em] uppercase text-accent mb-2">{l.eyebrow}</p>
        <h2 className="font-display text-3xl md:text-4xl mb-6">{l.title}</h2>
        <p className="font-body text-base md:text-lg text-foreground-muted leading-relaxed mb-6">
          {l.text}
        </p>
        <a
          href={MAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("map_view", "122481641-38")}
          className="py-1.5 inline-block text-sm tracking-[0.05em] uppercase text-accent border-b border-accent pb-0.5 hover:text-accent-strong transition-colors focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"
        >
          {l.mapLink} →
        </a>
      </Reveal>
    </section>
  );
}
