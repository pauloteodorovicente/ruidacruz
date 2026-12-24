// Tipos e funções puras sobre "Property" — sem nenhuma dependência de
// servidor (next/headers etc.), pra poder ser importado de Client Components
// (ex.: PropertyForm) sem arrastar o cliente do Supabase pro bundle do
// navegador. lib/properties.ts (server-only) reexporta tudo daqui.

export type PropertyType = "moradia" | "apartamento" | "terreno" | "outro";
export type PropertyStatus = "disponivel" | "reservado" | "vendido" | "off_market";
export type BusinessType = "venda" | "arrendamento";
export type EnergyCertificate = "A+" | "A" | "B" | "B-" | "C" | "D" | "E" | "F";
export type LayoutMode = "arquitetura" | "paisagem_terreno" | "urbano";
export type Locale = "pt-PT" | "pt-BR" | "en" | "es" | "fr" | "it" | "de";

export type Property = {
  id: string;
  reference: string;
  // Endereço amigável opcional da ficha (/imoveis/{slug}) — ver migração
  // 0021_property_slug.sql. A referência (nº da REMAX) continua sendo o "Ref."
  // mostrado ao comprador; o slug só muda a URL.
  slug: string | null;
  // Visita virtual 360° (Floorfy, Matterport...) — seção em destaque na ficha. https:// apenas.
  virtual_tour_url: string | null;
  // Vídeo do imóvel no YouTube (https://www.youtube.com/watch?v=ID) — incorporado na ficha.
  video_url: string | null;
  title: string;
  property_type: PropertyType;
  typology: string | null;
  status: PropertyStatus;
  business_type: BusinessType;
  featured: boolean;
  published: boolean;
  zone: string | null;
  // Zona restrita às opções fechadas do dropdown "Zonas" no GHL — separado
  // de "zone" (texto livre, só pra exibição na página) de propósito, ver
  // migração 0014_ghl_zone.sql.
  ghl_zone: string | null;
  municipality: string | null;
  map_url: string | null;
  price: number | null;
  price_on_application: boolean;
  land_area_sqm: number | null;
  construction_area_sqm: number | null;
  parking: string | null;
  construction_year: number | null;
  energy_certificate: EnergyCertificate | null;
  description: string | null;
  highlights: string[];
  architect: string | null;
  landscaper: string | null;
  layout_mode: LayoutMode;
  layout_mode_overridden: boolean;
  source_locale: string;
  // Landings de campanha (Leça do Balio, Verdelago): conteúdo rico vive no
  // código (lib/content.ts / lib/verdelago-content.ts), não neste registo —
  // ele existe só pra aparecer no admin e ter published controlando se a
  // página em campaign_path fica no ar.
  is_campaign_page: boolean;
  campaign_path: string | null;
  preview_token: string | null;
  preview_token_expires_at: string | null;
  color_theme: string | null;
  // Capa definida no admin (id de uma foto deste imóvel). Nulo = vale a
  // primeira foto visível — ver lib/cover.ts.
  cover_photo_id: string | null;
  // Exceção do carrossel automático das capas: nulo = segue o padrão do site
  // (settings card_carousel), true/false força ligado/desligado neste imóvel.
  cover_carousel: boolean | null;
  // Selo "Em destaque" e borda de destaque no card da Home/Portfólio (migração 0026).
  card_highlight: boolean;
  // Paleta do card em Super-Destaque (migração 0027). Nulo = cores padrão do site.
  card_highlight_color: string | null;
  // O que o Super-Destaque tem: selo, mais alto, borda, pulsar (lib/card-highlight.ts). Nulo = padrões.
  card_highlight_options: Record<string, boolean> | null;
  // Mídia da galeria que ocupa 2x2: id de uma foto ou "video" (o vídeo do Hero).
  gallery_featured: string | null;
  // O vídeo do Hero também é o primeiro quadro da grade da galeria.
  gallery_video_in_grid: boolean;
  // Ordem das seções da ficha (ids em lib/section-order.ts). Nulo = padrão do modelo.
  section_order: string[] | null;
  hidden_sections: string[] | null;
  created_at: string;
  updated_at: string;
};

export type PropertyPhoto = {
  id: string;
  property_id: string;
  storage_path: string;
  position: number;
  visible: boolean;
  // 'video' = vídeo da galeria (migração 0028); capas e carrossel só usam imagens.
  media_type: "image" | "video";
  // Legenda por idioma (migração 0030): {"pt-PT": "...", "en": "..."}. Nulo = descrição padrão da página.
  alt_text: Record<string, string> | null;
};

export type PropertyFloorplan = {
  id: string;
  property_id: string;
  storage_path: string;
  floor_label: string;
  position: number;
};

export type PropertyTranslation = {
  id: string;
  property_id: string;
  locale: Locale;
  title: string | null;
  description: string | null;
  highlights: string[];
  translation_source: "ai" | "human";
};

// Trecho da URL da ficha genérica (/imoveis/{isto}): o slug quando o imóvel tem
// um, senão a referência (comportamento de sempre). Único ponto que decide
// isso, pra card da home, sitemap, SEO e navegação nunca divergirem.
export function propertyPathSegment(property: Pick<Property, "reference" | "slug">): string {
  return property.slug || property.reference;
}

// Normaliza o que o Rui digita no campo "URL amigável" do admin: minúsculas,
// sem acento, só letras/números separados por hífen. Devolve null se sobrar
// nada (campo vazio = imóvel continua na URL pela referência).
// Valida o link da visita virtual digitado no admin: vazio = sem visita; só
// https:// (o link vira um iframe e um botão na ficha pública).
export function normalizeVirtualTourUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("O link da visita virtual não é um endereço válido.");
  }
  if (url.protocol !== "https:") throw new Error("O link da visita virtual tem de começar por https://");
  return url.toString();
}

export function normalizeSlug(input: string): string | null {
  const slug = input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || null;
}

// Regra automática de recomendação de tema — Fase 5/6. Heurística inicial
// simples, afinar quando o inventário real chegar. Rui pode sempre
// sobrescrever no painel.
export function recommendLayoutMode(property: Pick<Property, "property_type" | "architect">): LayoutMode {
  if (property.property_type === "apartamento") return "urbano";
  if (property.architect) return "arquitetura";
  return "paisagem_terreno";
}

// Sobrepõe a tradução (título/descrição/destaques) no idioma sendo exibido
// por cima do imóvel-fonte (sempre pt-PT, ver Rui writes only in PT-PT na
// memória do projeto). Sem tradução ainda (locale-fonte, ou tradução falhou/
// está pendente), mostra o texto original — nunca uma seção vazia.
export function localizeProperty(property: Property, translation: PropertyTranslation | null): Property {
  if (!translation) return property;
  return {
    ...property,
    title: translation.title || property.title,
    description: translation.description ?? property.description,
    highlights: translation.highlights.length > 0 ? translation.highlights : property.highlights,
  };
}

// Valida o link do vídeo digitado no admin: vazio = sem vídeo; aceita só YouTube
// (youtu.be/ID, youtube.com/watch?v=ID ou /embed/ID) e guarda sempre na forma
// https://www.youtube.com/watch?v=ID.
export function youtubeIdFromUrl(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
  let id: string | null = null;
  if (host === "youtu.be") id = url.pathname.slice(1);
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id = url.searchParams.get("v") ?? (url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] ?? null);
  }
  return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
}

export function normalizeVideoUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  const id = youtubeIdFromUrl(value);
  if (!id) throw new Error("O link do vídeo tem de ser do YouTube (youtube.com ou youtu.be).");
  return "https://www.youtube.com/watch?v=" + id;
}
