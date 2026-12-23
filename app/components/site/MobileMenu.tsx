"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

// Menu do telemóvel (abaixo de 768 px não havia navegação no topo). Usa o <dialog> do navegador:
// o foco fica preso dentro dele, Esc fecha e o resto da página fica inativo.
export function MobileMenu({ links }: { links: { href: string; label: string; highlight?: boolean }[] }) {
  const t = useTranslations("siteNav");
  const pathname = usePathname();
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => {
          ref.current?.showModal();
          setOpen(true);
        }}
        aria-label={t("abrirMenu")}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="-mr-2.5 flex h-11 w-11 items-center justify-center"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
          <path d="M3.5 8h17M3.5 16h17" />
        </svg>
      </button>

      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-full max-w-none flex-col border-0 bg-background px-6 py-6 text-foreground open:flex"
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={t("fecharMenu")}
            className="-mr-2.5 flex h-11 w-11 items-center justify-center"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <nav className="flex flex-1 flex-col items-center justify-center gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => ref.current?.close()}
              aria-current={pathname === link.href ? "page" : undefined}
              className={`px-6 py-2 text-center font-display text-3xl aria-[current=page]:text-accent ${
                link.highlight ? "border border-accent" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </dialog>
    </div>
  );
}
