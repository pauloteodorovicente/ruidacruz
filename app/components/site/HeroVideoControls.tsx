"use client";

import { useTranslations } from "next-intl";

const button =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/20 text-white transition-colors hover:border-white";

// Pausa e som do vídeo do Hero, empilhados para não taparem o título no telemóvel.
export function HeroVideoControls({
  playing,
  muted,
  onTogglePlay,
  onToggleSound,
}: {
  playing: boolean;
  muted: boolean;
  onTogglePlay: () => void;
  onToggleSound: () => void;
}) {
  const t = useTranslations("media");

  return (
    <div className="absolute bottom-8 right-4 z-10 flex flex-col gap-2 md:bottom-12 md:right-12">
      <button type="button" onClick={onTogglePlay} aria-label={playing ? t("pause") : t("play")} className={button}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5.5v13l11-6.5z" />}
        </svg>
      </button>
      <button type="button" onClick={onToggleSound} aria-label={muted ? t("soundOn") : t("soundOff")} className={button}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M4 9v6h4l5 5V4L8 9H4Z" strokeLinejoin="round" />
          <path d="M17 8.5a5 5 0 0 1 0 7" strokeLinecap="round" />
          <path d="M20 6a9 9 0 0 1 0 12" strokeLinecap="round" opacity={muted ? 0.5 : 1} />
          {muted && <path d="M2 2l20 20" strokeLinecap="round" />}
        </svg>
      </button>
    </div>
  );
}
