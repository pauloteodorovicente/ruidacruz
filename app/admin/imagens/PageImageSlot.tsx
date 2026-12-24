"use client";

import { useState, useTransition } from "react";
import { replacePageImage, restorePageImage } from "../page-image-actions";
import { shrinkPhoto } from "@/lib/shrink-image";

export function PageImageSlot({
  slotKey,
  label,
  current,
  replaced,
}: {
  slotKey: string;
  label: string;
  current: string;
  replaced: boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function choose(next: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(next ? URL.createObjectURL(next) : null);
    setError(null);
  }

  function run(action: () => Promise<void>) {
    startTransition(async () => {
      try {
        await action();
        choose(null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Não foi possível guardar.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2 border border-border p-3" data-slot={slotKey}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={preview ?? current} alt="" className="aspect-video w-full bg-background-raised object-cover" />
      <p className="text-sm">{label}</p>
      <p className="text-xs text-foreground-muted">
        {preview ? "Pré-visualização. Ainda não está no site." : replaced ? "Foto trocada no admin." : "Foto original da página."}
      </p>
      <input type="file" accept="image/*" className="text-xs" onChange={(e) => choose(e.target.files?.[0] ?? null)} />
      <div className="flex flex-wrap items-center gap-3">
        {file && (
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              run(async () => {
                const data = new FormData();
                data.set("file", await shrinkPhoto(file));
                await replacePageImage(slotKey, data);
              })
            }
            className="px-4 py-2 bg-accent text-background text-xs uppercase tracking-[0.08em] disabled:opacity-50"
          >
            {isPending ? "A enviar…" : "Usar esta foto"}
          </button>
        )}
        {replaced && !file && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => run(() => restorePageImage(slotKey))}
            className="text-xs underline underline-offset-2 text-foreground-muted hover:text-accent disabled:opacity-50"
          >
            Voltar à original
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
