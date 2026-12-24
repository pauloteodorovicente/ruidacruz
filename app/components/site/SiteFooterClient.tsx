"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BUSINESS_INFO } from "@/lib/business-info";
import { BRASIL_UI } from "@/lib/brasil-developments";
import type { AppLocale } from "@/i18n/routing";
import { OPEN_CONSENT } from "@/lib/consent";
import { portugalUi } from "@/lib/portugal-developments";

// Handle hardcoded aqui de propósito — lib/business-info.ts (Fase 21) ainda
// não existe nesta branch (baseada direto na main). Quando a Fase 21 for
// mesclada, trocar por BUSINESS_INFO.instagramUrl pra ter uma fonte só.
const INSTAGRAM_URL = "https://www.instagram.com/_ruidacruz_yourbestchoice/";

// Cores do tema (não mais o escuro fixo): no tema claro o rodapé também fica
// claro, em vez de uma faixa escura embaixo da página (achado 28/08), e segue a
// paleta de cor da página. No tema escuro vale os mesmos tons de antes.
export function SiteFooterClient({ sellerCtaEnabled }: { sellerCtaEnabled: boolean }) {
  const nav = useTranslations("siteNav");
  const f = useTranslations("siteFooter");
  const legal = useTranslations("legal.footer");
  const locale = useLocale();
  const brasilLabel = (BRASIL_UI[locale as AppLocale] ?? BRASIL_UI["pt-PT"]).navLabel;

  return (
    <footer className="bg-background text-foreground/65 light:bg-background-raised light:border-t light:border-border px-6 py-8 md:px-12 text-center text-xs leading-relaxed">
      <Image src="/images/rui/assinatura.png" alt="" width={63} height={72} className="mx-auto mb-5 h-14 w-auto opacity-90" />
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-4 text-[11px] tracking-[0.1em] uppercase">
        <Link href="/sobre" className="py-1 hover:text-foreground/80 transition-colors">
          {nav("sobre")}
        </Link>
        {sellerCtaEnabled && (
          <Link href="/vender" className="py-1 text-accent hover:text-accent-strong transition-colors">
            {nav("vender")}
          </Link>
        )}
        <Link href="/contacto" className="py-1 hover:text-foreground/80 transition-colors">
          {nav("contacto")}
        </Link>
        <Link href="/guia-comprador-estrangeiro" className="py-1 hover:text-foreground/80 transition-colors">
          {nav("guia")}
        </Link>
        <Link href="/faq" className="py-1 hover:text-foreground/80 transition-colors">
          {nav("faq")}
        </Link>
        <Link href="/empreendimentos-portugal" className="py-1 hover:text-foreground/80 transition-colors">
          {portugalUi(locale).title}
        </Link>
        <Link href="/empreendimentos-brasil" className="py-1 hover:text-foreground/80 transition-colors">
          {brasilLabel}
        </Link>
      </div>
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className="mb-2 inline-flex p-2 text-foreground/65 hover:text-foreground/80 transition-colors"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <p>{f("rights")}</p>
      <p className="mt-1">{f("ami")}</p>
      <p className="mt-1">{f("whatsapp")}</p>
      <p className="mt-1">
        {BUSINESS_INFO.streetAddress}, {BUSINESS_INFO.postalCode} {BUSINESS_INFO.addressLocality}
      </p>
      <p className="mt-3 text-[11px] tracking-wide text-foreground/65">
        <Link href="/termos-e-condicoes" className="inline-block py-1.5 hover:text-foreground transition-colors">
          {legal("terms")}
        </Link>
        {" · "}
        <Link href="/politica-de-privacidade" className="inline-block py-1.5 hover:text-foreground transition-colors">
          {legal("privacy")}
        </Link>
        {" · "}
        <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT))} className="inline-block py-1.5 hover:text-foreground transition-colors">
          {legal("cookies")}
        </button>
      </p>
    </footer>
  );
}
