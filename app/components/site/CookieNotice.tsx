"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { OPEN_CONSENT, saveConsent, useConsent, type Consent } from "@/lib/consent";

// Aviso de cookies: aparece até o visitante escolher; o link "Cookies" do rodapé reabre.
export function CookieNotice() {
  const t = useTranslations("cookies");
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_CONSENT, open);
    return () => window.removeEventListener(OPEN_CONSENT, open);
  }, []);

  if (consent === undefined || (consent !== null && !reopened)) return null;

  const choose = (value: Consent) => {
    setReopened(false);
    saveConsent(value);
  };

  const button = "flex-1 px-4 py-3 text-[11px] tracking-[0.1em] uppercase border transition-colors focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2";

  return (
    <div
      role="dialog"
      aria-label={t("title")}
      className="fixed bottom-3 left-3 right-3 z-50 border border-border bg-background-raised text-foreground shadow-2xl p-5 md:bottom-6 md:left-6 md:right-auto md:max-w-md"
    >
      <p className="text-sm leading-relaxed text-foreground/80">
        {t("text")}{" "}
        <Link href="/politica-de-privacidade" className="underline underline-offset-2 hover:text-accent">
          {t("policy")}
        </Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" onClick={() => choose("necessary")} className={`${button} border-border hover:border-accent hover:text-accent`}>
          {t("necessary")}
        </button>
        <button type="button" onClick={() => choose("all")} className={`${button} border-accent text-accent hover:bg-accent hover:text-background`}>
          {t("accept")}
        </button>
      </div>
    </div>
  );
}
