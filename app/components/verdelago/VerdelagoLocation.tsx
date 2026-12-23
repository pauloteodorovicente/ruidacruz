"use client";

import { useVerdelagoLanguage } from "@/lib/verdelago-language-context";
import { Reveal } from "../Reveal";

const MAP_URL = "https://www.google.com/maps/search/?api=1&query=Verdelago+Resort+Altura+Castro+Marim+Algarve";

export function VerdelagoLocation() {
  const { t } = useVerdelagoLanguage();
  const l = t.location;

  return (
    <section className="bg-background-raised px-6 py-14 md:px-12 md:py-20 border-y border-border">
      <Reveal className="mx-auto max-w-2xl block">
        <p className="eyebrow text-xs tracking-[0.25em] uppercase text-accent mb-2">{l.eyebrow}</p>
        <h2 className="font-display text-3xl md:text-4xl mb-6">{l.title}</h2>
        <p className="font-body text-base md:text-lg text-foreground-muted leading-relaxed mb-6">{l.text}</p>
        <a
          href={MAP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="py-1.5 inline-block text-sm tracking-[0.05em] uppercase text-accent border-b border-accent pb-0.5 hover:text-accent-strong transition-colors focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4"
        >
          {l.mapLink} →
        </a>
      </Reveal>
    </section>
  );
}
