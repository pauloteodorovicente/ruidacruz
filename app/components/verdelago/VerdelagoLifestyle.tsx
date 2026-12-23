"use client";

import { useVerdelagoLanguage } from "@/lib/verdelago-language-context";
import { Reveal } from "../Reveal";

export function VerdelagoLifestyle() {
  const { t } = useVerdelagoLanguage();
  const l = t.lifestyle;

  return (
    <section className="bg-background-raised px-6 py-14 md:px-12 md:py-20 border-y border-border">
      <Reveal className="mx-auto max-w-2xl block text-center">
        <p className="eyebrow text-xs tracking-[0.25em] uppercase text-accent mb-2">{l.eyebrow}</p>
        <h2 className="font-display text-3xl md:text-4xl mb-6">{l.title}</h2>
        <p className="font-body text-base md:text-lg text-foreground-muted leading-relaxed mb-10">{l.lede}</p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 text-left max-w-xl mx-auto">
          {l.moments.map((m) => (
            <li key={m} className="font-body text-sm text-foreground flex items-start gap-3">
              <span className="text-accent mt-1">—</span>
              {m}
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
