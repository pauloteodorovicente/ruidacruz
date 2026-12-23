"use client";

import { useTranslations } from "next-intl";

// Primeiro Tab da página: salta o cabeçalho e vai direto ao conteúdo (só aparece com foco).
export function SkipLink() {
  const t = useTranslations("siteNav");

  return (
    <a
      href="#conteudo"
      onClick={(event) => {
        const main = document.querySelector("main");
        if (!main) return;
        event.preventDefault();
        main.setAttribute("tabindex", "-1");
        main.focus();
        main.scrollIntoView();
      }}
      className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:border focus:border-accent focus:bg-background focus:px-4 focus:py-3 focus:text-sm focus:text-foreground"
    >
      {t("saltar")}
    </a>
  );
}
