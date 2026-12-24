"use client";

import { useEffect, type RefObject } from "react";

// Vídeo de fundo do Hero: está sempre a rodar, sem botão de pausa (pedido de 24/12/2026).
// Só descansa quando sai do ecrã e retoma sozinho quando volta.
export function useHeroVideo(videoRef: RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else video.play().catch(() => {});
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [videoRef]);
}

// Os vídeos guardados no próprio site têm uma imagem de abertura com o mesmo nome (.jpg).
export function posterFor(src: string): string | undefined {
  return src.startsWith("/videos/") ? src.replace(/\.mp4$/i, ".jpg") : undefined;
}
