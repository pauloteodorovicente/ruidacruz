import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

export type GalleryPhoto = {
  id: string;
  storage_path: string;
  property_reference: string;
  property_title: string;
};

// Todas as fotos de todos os imóveis — publicados ou não — pro seletor de
// mídia do Hero da Home. Usa a chave de serviço de propósito: o Hero pode
// querer usar a foto de um imóvel ainda em rascunho antes de ele ser
// publicado (ex. preparar a Home antes de soltar o imóvel pro público).
export async function getAllPropertyPhotosForGallery(): Promise<GalleryPhoto[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("property_photos")
    // "properties_..." explícito: desde a migração 0025 (capa do imóvel) existem DUAS relações entre
    // property_photos e properties (a foto pertence ao imóvel; o imóvel aponta a foto de capa), e sem
    // dizer qual usar o PostgREST responde PGRST201 e a tela Admin → Hero dava erro 500.
    .select("id, storage_path, position, properties!property_photos_property_id_fkey!inner(reference, title)")
    .neq("media_type", "video")
    .order("position", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => {
    const property = Array.isArray(row.properties) ? row.properties[0] : row.properties;
    return {
      id: row.id,
      storage_path: row.storage_path,
      property_reference: property?.reference ?? "",
      property_title: property?.title ?? "",
    };
  });
}
