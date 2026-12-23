"use client";

import { useTranslations } from "next-intl";
import { Reveal } from "./Reveal";
import { youtubeIdFromUrl } from "@/lib/property-types";

// Vídeo do imóvel (YouTube, modo sem cookies) incorporado na ficha. O botão abre no
// YouTube, que também serve de saída se o vídeo não carregar incorporado.
export function PropertyVideo({ url, title }: { url: string; title: string }) {
  const p = useTranslations("property.listingVideo");
  const id = youtubeIdFromUrl(url);
  if (!id) return null;

  return (
    <section className="bg-background px-6 py-14 md:px-12 md:py-20">
      <Reveal className="mx-auto max-w-6xl block">
        <p className="eyebrow text-xs tracking-[0.25em] uppercase text-accent mb-2">{p("eyebrow")}</p>
        <h2 className="font-display text-3xl md:text-4xl mb-3">{p("title")}</h2>
        <p className="text-sm text-foreground-muted mb-8 max-w-xl">{p("description")}</p>
        <div className="relative aspect-video w-full overflow-hidden border border-border bg-background-raised">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
            title={`${p("iframeTitle")} — ${title}`}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block text-[11px] tracking-[0.1em] uppercase border border-accent text-accent px-5 py-3 transition-colors hover:bg-accent hover:text-background"
        >
          {p("open")}
        </a>
      </Reveal>
    </section>
  );
}
