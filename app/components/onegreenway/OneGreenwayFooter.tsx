"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LegalLinks } from "@/app/components/site/LegalLinks";
import { useOneGreenwayLanguage } from "@/lib/onegreenway-language-context";

// Handle igual ao usado no SiteFooter — ver app/components/site/SiteFooter.tsx
const INSTAGRAM_URL = "https://www.instagram.com/_ruidacruz_yourbestchoice/";

export function OneGreenwayFooter({ sellerCtaEnabled = false }: { sellerCtaEnabled?: boolean }) {
  const { t } = useOneGreenwayLanguage();
  const tFooter = useTranslations("siteFooter");

  return (
    <footer className="bg-band text-white/65 px-6 py-8 md:px-12 text-center text-xs leading-relaxed">
      <Image src="/images/rui/assinatura.png" alt="" width={63} height={72} className="mx-auto mb-5 h-14 w-auto opacity-90" />
      <div className="flex justify-center gap-6 mb-4 text-[11px] tracking-[0.1em] uppercase">
        <Link href="/sobre" className="py-1 hover:text-white transition-colors">
          {t.nav.sobre}
        </Link>
        {sellerCtaEnabled && (
          <Link href="/vender" className="py-1 text-band-accent hover:text-band-accent-strong transition-colors">
            {t.nav.vender}
          </Link>
        )}
        <Link href="/contacto" className="py-1 hover:text-white transition-colors">
          {t.nav.contacto}
        </Link>
        <Link href="/guia-comprador-estrangeiro" className="py-1 hover:text-white transition-colors">
          {t.nav.guia}
        </Link>
        <Link href="/faq" className="py-1 hover:text-white transition-colors">
          {t.nav.faq}
        </Link>
      </div>
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram"
        className="mb-2 inline-flex p-2 text-white/65 hover:text-white/80 transition-colors"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <p>{t.footer.representation}</p>
      <p className="mt-1">{tFooter("ami")}</p>
      <p className="mt-1">+351 939 081 583</p>
      <LegalLinks hoverClass="hover:text-white" />
    </footer>
  );
}
