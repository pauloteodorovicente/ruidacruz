"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { OPEN_CONSENT } from "@/lib/consent";

// Termos, privacidade e cookies: os mesmos em todos os rodapés, incluindo os
// das páginas de campanha (que têm formulário e recebem tráfego de anúncios).
export function LegalLinks({ hoverClass = "hover:text-foreground" }: { hoverClass?: string }) {
  const legal = useTranslations("legal.footer");
  const item = `inline-block py-1.5 ${hoverClass} transition-colors`;

  return (
    <p className="mt-3 text-[11px] tracking-wide">
      <Link href="/termos-e-condicoes" className={item}>
        {legal("terms")}
      </Link>
      {" · "}
      <Link href="/politica-de-privacidade" className={item}>
        {legal("privacy")}
      </Link>
      {" · "}
      <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT))} className={item}>
        {legal("cookies")}
      </button>
    </p>
  );
}
