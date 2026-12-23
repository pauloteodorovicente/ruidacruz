"use client";

import { useVerdelagoLanguage } from "@/lib/verdelago-language-context";
import { useLeadForm, type LeadFormProperty } from "@/lib/use-lead-form";
import { Honeypot } from "@/app/components/Honeypot";
import { PhoneField } from "../PhoneField";
import { Reveal } from "../Reveal";

// zone precisa ser uma das opções fechadas do campo "Zonas" no GHL (dropdown,
// não texto livre) — Verdelago fica no Algarve, que não tem zona própria na
// lista, então usa o bucket regional "Sul". Valor errado antes ("Altura,
// Algarve") não batia com nenhuma opção do dropdown.
const VERDELAGO_PROPERTY: LeadFormProperty = {
  reference: "verdelago",
  title: "Verdelago Resort",
  zone: "Sul",
};

// A landing da Fase 6 (/verdelago6) passa o próprio imóvel, pros leads dela
// ficarem etiquetados à parte (site-verdelago6) no GHL e no painel.
export function VerdelagoLeadForm({ property = VERDELAGO_PROPERTY }: { property?: LeadFormProperty }) {
  const { t, locale } = useVerdelagoLanguage();
  const f = t.form;
  const { status, handleSubmit } = useLeadForm(property);

  return (
    <section id="contacto" className="bg-band text-band-fg px-6 pt-16 pb-28 md:px-12 md:py-24">
      <Reveal className="mx-auto max-w-xl text-center block">
        <p className="text-xs tracking-[0.25em] uppercase text-band-accent mb-3">{f.eyebrow}</p>
        <h2 className="font-display text-3xl md:text-4xl mb-3">{f.title}</h2>
        <p className="text-sm text-white/60 mb-10">{f.subtitle}</p>

        {status === "success" ? (
          <div className="flex flex-col items-center gap-4 py-8">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-band-accent text-band-accent">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <p className="font-display text-xl text-band-accent">{f.success}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-left">
            <Honeypot />
            <input
              name="name"
              required
              placeholder={f.name}
              className="bg-transparent border border-white/20 px-4 py-3 text-sm placeholder:text-white/40 focus:border-band-accent outline-none transition-colors"
            />
            <PhoneField
              locale={locale}
              countryAriaLabel={f.countryCode}
              invalidMessage={f.phoneInvalid}
            />
            <textarea
              name="message"
              rows={3}
              placeholder={f.message}
              className="bg-transparent border border-white/20 px-4 py-3 text-sm placeholder:text-white/40 focus:border-band-accent outline-none transition-colors resize-none"
            />
            <label className="flex items-start gap-2 text-[11px] text-white/50 leading-relaxed mt-1">
              <input type="checkbox" name="consent" required className="mt-0.5" />
              {f.consent}
            </label>
            <button
              type="submit"
              disabled={status === "submitting"}
              className="mt-2 py-3.5 bg-band-accent text-band font-body text-sm tracking-[0.05em] uppercase transition-all hover:bg-band-accent-strong hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-band-accent focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              {status === "submitting" ? f.submitting : f.submit}
            </button>
            {status === "error" && <p className="text-sm text-red-400 text-center">{f.error}</p>}
          </form>
        )}
      </Reveal>
    </section>
  );
}
