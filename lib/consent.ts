"use client";

import { useSyncExternalStore } from "react";

// Escolha do visitante no aviso de cookies. Só o Pixel da Meta depende dela: idioma, tema, favoritos
// e a contagem anónima de visitas (sem cookies) funcionam de qualquer forma.
export type Consent = "all" | "necessary";

const KEY = "rdc-consent";
const CHANGE = "rdc-consent-change";
export const OPEN_CONSENT = "rdc-consent-open";

function read(): Consent | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "all" || value === "necessary" ? value : null;
  } catch {
    return null;
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGE, callback);
    window.removeEventListener("storage", callback);
  };
}

// undefined = ainda no servidor/primeira pintura (não mostrar nada); null = ainda não escolheu.
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore<Consent | null | undefined>(subscribe, read, () => undefined);
}

export function saveConsent(value: Consent) {
  const previous = read();
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // sem armazenamento: vale só para esta visita
  }
  window.dispatchEvent(new Event(CHANGE));
  // Quem tinha aceitado e agora recusa: apaga os cookies do Pixel e recarrega para o descarregar.
  if (previous === "all" && value === "necessary") {
    const host = window.location.hostname.replace(/^www\./, "");
    for (const name of ["_fbp", "_fbc"]) {
      document.cookie = `${name}=; Max-Age=0; path=/`;
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${host}`;
    }
    window.location.reload();
  }
}
