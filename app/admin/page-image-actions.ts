"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPageImageKey, type PageImages } from "@/lib/page-images";

const BUCKET = "property-photos";

async function update(key: string, url: string | null) {
  const supabase = createAdminClient();
  const { data, error: readError } = await supabase.from("settings").select("value").eq("key", "page_images").maybeSingle();
  if (readError) throw new Error(readError.message);
  const images = { ...((data?.value as PageImages | undefined) ?? {}) } as Record<string, string>;
  if (url) images[key] = url;
  else delete images[key];
  const { error } = await supabase
    .from("settings")
    .upsert({ key: "page_images", value: images, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw new Error(error.message);
  revalidatePath("/admin/imagens");
  revalidatePath("/", "layout");
}

export async function replacePageImage(key: string, formData: FormData) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  if (!isPageImageKey(key)) throw new Error("Imagem desconhecida.");
  const file = formData.get("file");
  if (!(file instanceof File) || !file.size) throw new Error("Escolha uma foto.");
  if (!file.type.startsWith("image/")) throw new Error("O arquivo precisa ser uma imagem.");

  const supabase = createAdminClient();
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `page-images/${key}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  await update(key, supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
}

// Volta a mostrar o arquivo original da página. A foto enviada fica no armazenamento.
export async function restorePageImage(key: string) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  if (!isPageImageKey(key)) throw new Error("Imagem desconhecida.");
  await update(key, null);
}
