"use client";

import { useState, useTransition } from "react";
import { saveEyebrowSettings } from "../integrations-actions";
import type { EyebrowSettings } from "@/lib/settings";

export function EyebrowsForm({ initial }: { initial: EyebrowSettings }) {
  const [show, setShow] = useState(initial.show);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(() => {
      saveEyebrowSettings({ show });
    });
  }

  const option = (value: boolean, label: string) => (
    <button
      type="button"
      onClick={() => setShow(value)}
      aria-pressed={show === value}
      className={`flex-1 border px-4 py-3 text-sm transition-colors ${
        show === value ? "border-accent text-accent" : "border-border text-foreground-muted hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 border border-border p-6">
      <h2 className="font-display text-lg text-accent">Rótulos acima dos títulos</h2>
      <p className="text-sm text-foreground-muted">
        As palavras pequenas em maiúsculas por cima dos títulos das secções (ex.: &quot;CONTACTO&quot;, &quot;GALERIA&quot;).
        Desligadas, cada secção começa direto no título. O texto sobre a foto ou vídeo do topo não muda.
      </p>
      <div className="flex gap-3">
        {option(true, "Mostrar")}
        {option(false, "Esconder")}
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="self-start px-6 py-2.5 bg-accent text-background font-body text-sm tracking-[0.05em] uppercase transition-all hover:bg-accent-strong disabled:opacity-50"
      >
        {isPending ? "A guardar..." : "Guardar"}
      </button>
    </form>
  );
}
