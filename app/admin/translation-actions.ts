"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { retranslatePropertyLocale, TARGET_LOCALES } from "@/lib/translate-property";
import type { Locale } from "@/lib/property-types";

export type TranslationText = { title: string; description: string | null; highlights: string[] };

async function guard(locale: Locale) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  if (!TARGET_LOCALES.includes(locale)) throw new Error("Idioma não disponível.");
}

// Correção à mão: fica marcada como "human" e a tradução automática não passa por cima.
export async function saveTranslation(propertyId: string, locale: Locale, text: TranslationText) {
  await guard(locale);
  const title = text.title.trim();
  if (!title) throw new Error("O título não pode ficar vazio.");
  const { error } = await createAdminClient()
    .from("property_translations")
    .upsert(
      {
        property_id: propertyId,
        locale,
        title,
        description: text.description?.trim() || null,
        highlights: text.highlights.map((h) => h.trim()).filter(Boolean),
        translation_source: "human",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "property_id,locale" },
    );
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
}

export async function restoreAutomaticTranslation(propertyId: string, locale: Locale) {
  await guard(locale);
  const { data, error } = await createAdminClient()
    .from("properties")
    .select("title, description, highlights")
    .eq("id", propertyId)
    .single();
  if (error) throw new Error(error.message);
  const translated = await retranslatePropertyLocale(propertyId, locale, {
    title: data.title,
    description: data.description,
    highlights: data.highlights ?? [],
  });
  revalidatePath("/", "layout");
  return translated;
}
