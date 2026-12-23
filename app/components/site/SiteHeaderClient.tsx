"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SiteThemeToggle } from "@/app/components/ThemeToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";

// Equivalente ao Header.tsx original, mas para as páginas institucionais
// roteadas por idioma (next-intl) — não pode compartilhar componente com o
// Header da Leça do Balio porque aquele fica fora da árvore [locale] (ver
// nota em proxy.ts). Mesma lógica de contraste sobre o hero.
export function SiteHeaderClient({ sellerCtaEnabled }: { sellerCtaEnabled: boolean }) {
  const t = useTranslations("siteNav");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [overHero, setOverHero] = useState(true);

  useEffect(() => {
    let ticking = false;

    function update() {
      ticking = false;
      const wrapper = document.querySelector<HTMLElement>("[data-hero-wrapper]");
      if (!wrapper) {
        setOverHero(false);
        return;
      }
      const pinRange = wrapper.offsetHeight - window.innerHeight;
      const scrolledPastHero = pinRange > 0 ? window.scrollY >= pinRange : window.scrollY > 0;
      setOverHero(!scrolledPastHero);
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const colorClass = overHero ? "text-white" : "text-foreground";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-6 py-6 md:px-12 md:py-8 transition-colors duration-300 ${colorClass}`}
    >
      {/* Fora da Home, um ícone de casa ao lado do nome deixa claro que o nome leva de volta ao início
          (sugestão de um amigo do Rui, reunião de 20/11/2026). Na Home ele não aparece. */}
      <Link
        href="/"
        title={isHome ? undefined : t("inicio")}
        className={`inline-flex shrink-0 items-center gap-2 font-display text-lg md:text-xl tracking-wide ${overHero ? "drop-shadow-sm" : ""}`}
      >
        {!isHome && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-[17px] w-[17px] md:h-[18px] md:w-[18px]" aria-hidden>
            <path d="M3 11.5 12 4l9 7.5" />
            <path d="M5.5 10v9.5h13V10" />
            <path d="M10 19.5v-5h4v5" />
          </svg>
        )}
        Rui Da Cruz
      </Link>
      {/* 5 links com "Vender" no meio: dois de cada lado (Portfólio, Sobre | Vender | Guia, Contacto). */}
      <nav className="hidden md:flex flex-1 items-center justify-center gap-3 lg:gap-6 text-[11px] lg:text-xs tracking-[0.06em] lg:tracking-[0.1em] uppercase">
        <Link href="/portfolio" className={`hover:text-accent transition-colors ${overHero ? "drop-shadow-sm" : ""}`}>
          {t("portfolio")}
        </Link>
        <Link href="/sobre" className={`hover:text-accent transition-colors ${overHero ? "drop-shadow-sm" : ""}`}>
          {t("sobre")}
        </Link>
        {sellerCtaEnabled && (
          <Link
            href="/vender"
            className={`nav-sell border border-accent px-3 lg:px-4 py-2 hover:bg-accent/15 transition-colors`}
          >
            {t("vender")}
          </Link>
        )}
        <Link href="/guia-comprador-estrangeiro" className={`hover:text-accent transition-colors ${overHero ? "drop-shadow-sm" : ""}`}>
          {/* abaixo de 1024 px o rótulo curto ("Guia"), para os 5 links caberem em tablet */}
          <span className="lg:hidden">{t("guia")}</span>
          <span className="hidden lg:inline">{t("guiaComprador")}</span>
        </Link>
        <Link href="/contacto" className={`hover:text-accent transition-colors ${overHero ? "drop-shadow-sm" : ""}`}>
          {t("contacto")}
        </Link>
      </nav>
      <div className="flex shrink-0 items-center gap-5">
        <LanguageSwitcher overHero={overHero} />
        <span className="hidden opacity-30 md:inline">·</span>
        <span className={`flex h-[18px] w-[18px] items-center justify-center ${overHero ? "drop-shadow-sm" : ""}`}>
          <SiteThemeToggle />
        </span>
        <MobileMenu
          links={[
            { href: "/portfolio", label: t("portfolio") },
            { href: "/sobre", label: t("sobre") },
            ...(sellerCtaEnabled ? [{ href: "/vender", label: t("vender"), highlight: true }] : []),
            { href: "/guia-comprador-estrangeiro", label: t("guiaComprador") },
            { href: "/contacto", label: t("contacto") },
          ]}
        />
      </div>
    </header>
  );
}
