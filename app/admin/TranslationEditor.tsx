"use client";

import { useState, useTransition } from "react";
import { restoreAutomaticTranslation, saveTranslation } from "./translation-actions";
import { useUnsavedChangesGuard } from "./useUnsavedChangesGuard";
import { UnsavedChangesModal } from "./UnsavedChangesModal";
import type { Locale } from "@/lib/property-types";

const LOCALES: { id: Locale; label: string }[] = [
  { id: "pt-BR", label: "Português (Brasil)" },
  { id: "en", label: "Inglês" },
  { id: "es", label: "Espanhol" },
  { id: "fr", label: "Francês" },
  { id: "it", label: "Italiano" },
  { id: "de", label: "Alemão" },
];

export type TranslationRow = {
  locale: string;
  title: string | null;
  description: string | null;
  highlights: string[] | null;
  translation_source: "ai" | "human";
};

type Draft = { title: string; description: string; highlights: string };

const toDraft = (row?: { title: string | null; description: string | null; highlights: string[] | null }): Draft => ({
  title: row?.title ?? "",
  description: row?.description ?? "",
  highlights: (row?.highlights ?? []).join("\n"),
});

const fieldClass = "w-full bg-transparent border border-border px-3 py-2.5 text-sm focus:border-accent outline-none";
const labelClass = "block text-[11px] tracking-[0.1em] uppercase text-foreground-muted mb-1.5";
const statusOf = (row?: TranslationRow) =>
  !row ? "sem tradução" : row.translation_source === "human" ? "corrigida à mão" : "automática";

export function TranslationEditor({
  propertyId,
  original,
  translations,
}: {
  propertyId: string;
  original: { title: string; description: string | null; highlights: string[] };
  translations: TranslationRow[];
}) {
  const [rows, setRows] = useState(translations);
  const [locale, setLocale] = useState<Locale>("en");
  const row = rows.find((r) => r.locale === locale);
  const [draft, setDraft] = useState<Draft>(() => toDraft(translations.find((r) => r.locale === "en")));
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const guard = useUnsavedChangesGuard();

  const changed = JSON.stringify(draft) !== JSON.stringify(toDraft(row));

  function open(next: Locale) {
    if (next === locale) return;
    if (changed && !window.confirm("Há alterações por guardar neste idioma. Trocar mesmo assim?")) return;
    setLocale(next);
    setDraft(toDraft(rows.find((r) => r.locale === next)));
    setMessage(null);
  }

  function edit(field: keyof Draft, value: string) {
    setDraft((d) => ({ ...d, [field]: value }));
    setMessage(null);
    guard.markDirty();
  }

  function apply(next: TranslationRow, text: string) {
    setRows((all) => [...all.filter((r) => r.locale !== next.locale), next]);
    setDraft(toDraft(next));
    setMessage(text);
  }

  function run(action: () => Promise<void>) {
    setMessage(null);
    startTransition(async () => {
      try {
        await action();
      } catch (e) {
        setMessage(e instanceof Error ? e.message : "Não foi possível guardar.");
      }
    });
  }

  function handleSave() {
    const text = {
      title: draft.title.trim(),
      description: draft.description.trim() || null,
      highlights: draft.highlights.split("\n").map((h) => h.trim()).filter(Boolean),
    };
    run(async () => {
      await saveTranslation(propertyId, locale, text);
      apply({ locale, ...text, translation_source: "human" }, "Guardado. A tradução automática já não passa por cima.");
    });
  }

  function handleRestore() {
    if (!window.confirm("Trocar o texto deste idioma por uma nova tradução automática?")) return;
    run(async () => {
      const text = await restoreAutomaticTranslation(propertyId, locale);
      apply({ locale, ...text, translation_source: "ai" }, "Tradução automática reposta.");
    });
  }

  return (
    <fieldset className="flex flex-col gap-4" data-testid="translation-editor">
      <h2 className="font-display text-lg text-accent">Textos por idioma</h2>
      <p className="text-xs text-foreground-muted -mt-2">
        O original em português edita-se no formulário abaixo. Aqui corrige-se a tradução de cada idioma. Nas páginas de
        campanha isto vale para os cartões; o texto da própria página está em Textos das páginas.
      </p>

      <div className="flex flex-wrap gap-2">
        {LOCALES.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => open(l.id)}
            aria-pressed={l.id === locale}
            className={`border px-3 py-2 text-xs transition-colors ${
              l.id === locale ? "border-accent text-accent" : "border-border text-foreground-muted hover:border-accent"
            }`}
          >
            {l.label}
            <span className="block text-[10px] opacity-70">{statusOf(rows.find((r) => r.locale === l.id))}</span>
          </button>
        ))}
      </div>

      <label className="block">
        <span className={labelClass}>Título</span>
        <input value={draft.title} onChange={(e) => edit("title", e.target.value)} className={fieldClass} />
        <span className="mt-1 block text-xs text-foreground-muted">Original: {original.title}</span>
      </label>
      <label className="block">
        <span className={labelClass}>Descrição</span>
        <textarea rows={8} value={draft.description} onChange={(e) => edit("description", e.target.value)} className={fieldClass} />
      </label>
      <details className="text-xs text-foreground-muted">
        <summary className="cursor-pointer">Ver a descrição original</summary>
        <p className="mt-2 whitespace-pre-line">{original.description || "Sem descrição."}</p>
      </details>
      <label className="block">
        <span className={labelClass}>Destaques, um por linha</span>
        <textarea rows={5} value={draft.highlights} onChange={(e) => edit("highlights", e.target.value)} className={fieldClass} />
        <span className="mt-1 block text-xs text-foreground-muted">Original: {original.highlights.join(" · ") || "nenhum"}</span>
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending || !changed}
          className="px-5 py-2.5 bg-accent text-background text-sm tracking-[0.05em] uppercase transition-all hover:bg-accent-strong disabled:opacity-40"
        >
          {isPending ? "A guardar…" : "Guardar este idioma"}
        </button>
        <button
          type="button"
          onClick={handleRestore}
          disabled={isPending}
          className="text-xs tracking-[0.08em] uppercase text-foreground-muted hover:text-accent disabled:opacity-40"
        >
          Voltar à tradução automática
        </button>
        {message && <span className="text-xs text-foreground-muted" role="status">{message}</span>}
      </div>

      <UnsavedChangesModal open={guard.pendingHref !== null} onConfirm={guard.confirmLeave} onCancel={guard.cancelLeave} />
    </fieldset>
  );
}
