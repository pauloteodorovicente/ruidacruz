"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

// Vídeo de fundo do Hero: começa sozinho, exceto para quem pede menos movimento ou poupança de dados,
// pára quando sai do ecrã e pode ser pausado no botão (WCAG 2.2.2).
export function useHeroVideo(videoRef: RefObject<HTMLVideoElement | null>) {
  const [playing, setPlaying] = useState(false);
  const wantsPlay = useRef(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    wantsPlay.current = !saveData && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sync = () => setPlaying(!video.paused);
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      else if (wantsPlay.current && !video.ended) video.play().catch(() => {});
    });
    observer.observe(video);

    return () => {
      observer.disconnect();
      video.removeEventListener("play", sync);
      video.removeEventListener("pause", sync);
    };
  }, [videoRef]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    wantsPlay.current = video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return { playing, togglePlay };
}

// Os vídeos guardados no próprio site têm uma imagem de abertura com o mesmo nome (.jpg).
export function posterFor(src: string): string | undefined {
  return src.startsWith("/videos/") ? src.replace(/\.mp4$/i, ".jpg") : undefined;
}
