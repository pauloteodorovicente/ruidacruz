"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { usePortimaoLanguage } from "@/lib/portimao-language-context";
import { Reveal } from "../Reveal";
import { useDialog } from "@/lib/use-dialog";

export function PortimaoGallery() {
  const { t, locale, photos } = usePortimaoLanguage();
  const tLightbox = useTranslations("property.lightbox");
  const g = t.gallery;
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useDialog(openIndex !== null, () => setOpenIndex(null));
  const viewerLabel = useTranslations("media")("viewer");

  return (
    <section className="bg-background-raised px-6 py-14 md:px-12 md:py-20 border-y border-border">
      <Reveal className="mx-auto max-w-6xl block">
        <p className="eyebrow text-xs tracking-[0.25em] uppercase text-accent mb-2">{g.eyebrow}</p>
        <h2 className="font-display text-3xl md:text-4xl mb-10">{g.title}</h2>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {photos.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setOpenIndex(i)}
              className="group relative aspect-[4/3] overflow-hidden bg-background"
            >
              <Image
                src={photo.src}
                alt={photo.alt?.[locale] ?? `${t.hero.location} — foto ${i + 1}`}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
              />
            </button>
          ))}
        </div>
      </Reveal>

      {openIndex !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={viewerLabel}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 px-4"
          onClick={() => setOpenIndex(null)}
        >
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            className="absolute top-6 right-6 text-white/80 hover:text-white text-sm tracking-[0.1em] uppercase"
            aria-label={tLightbox("close")}
          >
            {tLightbox("close")} ✕
          </button>
          {openIndex > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIndex((i) => (i! > 0 ? i! - 1 : i));
              }}
              className="absolute left-4 md:left-8 text-white/70 hover:text-white text-3xl"
              aria-label={tLightbox("previous")}
            >
              ‹
            </button>
          )}
          {openIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpenIndex((i) => (i! < photos.length - 1 ? i! + 1 : i));
              }}
              className="absolute right-4 md:right-8 text-white/70 hover:text-white text-3xl"
              aria-label={tLightbox("next")}
            >
              ›
            </button>
          )}
          <div className="relative h-[80vh] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <Image
              src={photos[openIndex].src}
              alt={photos[openIndex].alt?.[locale] ?? `${t.hero.location} — foto ${openIndex + 1}`}
              fill
              sizes="90vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </section>
  );
}
