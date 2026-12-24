"use client";

import Image from "next/image";
import { usePageImage } from "@/lib/page-images-context";
import { Link } from "@/i18n/navigation";
import { useVerdelagoLanguage } from "@/lib/verdelago-language-context";
import { Reveal } from "../Reveal";

// Lista fixa por ora (só a Leça do Balio existe como outro imóvel real
// hoje). Quando o roster crescer, vira uma consulta aos imóveis publicados,
// excluindo o atual. Zona/título do imóvel ficam em PT de propósito — nome
// próprio do imóvel, não texto de interface (mesmo padrão do resto do site).
export function VerdelagoRelated() {
  const relatedImage = usePageImage("verdelago.relacionado");
  const { t } = useVerdelagoLanguage();
  const r = t.related;

  return (
    <section className="bg-background-raised px-6 py-14 md:px-12 md:py-20 border-t border-border">
      <Reveal className="mx-auto max-w-5xl block">
        <p className="eyebrow text-xs tracking-[0.25em] uppercase text-accent mb-2">{r.eyebrow}</p>
        <h2 className="font-display text-3xl md:text-4xl mb-10">{r.title}</h2>

        <Link
          href="/leca-do-balio"
          className="group flex flex-col sm:flex-row overflow-hidden rounded-lg border border-border bg-background shadow-[0_8px_30px_-12px_rgba(0,0,0,0.25)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-16px_rgba(0,0,0,0.35)] max-w-xl"
        >
          <div className="relative aspect-[4/3] sm:w-64 shrink-0 overflow-hidden">
            <Image
              src={relatedImage}
              alt="Moradia T5 Leça do Balio"
              fill
              sizes="256px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            />
          </div>
          <div className="p-6 flex flex-col justify-center">
            <p className="text-xs tracking-[0.15em] uppercase text-foreground-muted">Matosinhos</p>
            <p className="font-display text-lg mt-1">Moradia T5 Leça do Balio</p>
            <p className="mt-1 text-sm text-accent">1 950 000 €</p>
          </div>
        </Link>
      </Reveal>
    </section>
  );
}
