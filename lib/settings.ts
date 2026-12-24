import { createAdminClient } from "@/lib/supabase/admin";
import { fetchWithFallback } from "@/lib/supabase/rest-fallback";
import { sanitizeCardCarousel, type CardCarouselSettings } from "@/lib/cover";
import { sanitizeTypeColorThemes, type TypeColorThemes } from "@/lib/property-colors";
import { sanitizeVerdelagoPhaseNotes, type VerdelagoPhaseNotes } from "@/lib/verdelago-phase-notes";
import { sanitizeContentOverrides, type ContentOverrides } from "@/lib/content-overrides";
import { sanitizeInstagramSettings, type InstagramSettings } from "@/lib/instagram";

export type { CardCarouselSettings } from "@/lib/cover";
export type { InstagramSettings } from "@/lib/instagram";

export type MetaPixelSettings = {
  pixelId: string;
  // Vazio = sem restrição (comportamento aplicado depende de autoInstallNewPages).
  pages: string[];
  // true: instala em toda página nova por padrão, exceto /admin (comportamento
  // de hoje). false: instala só nas páginas listadas em "pages".
  autoInstallNewPages: boolean;
};

export type GhlSettings = {
  apiToken: string;
  locationId: string;
  // URL do gatilho "Webhook recebido" do workflow de notificação de lead por
  // e-mail (Fase 25) — opcional, sem ela o site só segue criando o contacto
  // normalmente, sem notificar o Rui.
  webhookUrl?: string;
};

export type SchedulingSettings = {
  link: string;
};

import type { PageImages } from "./page-images";

export type HomeCollectionSettings = {
  layout: "grid" | "carousel";
  // Setas laterais no carrossel (ligadas quando o campo não existe).
  arrows?: boolean;
  // Cor do brilho das setas: uma das paletas; sem valor, a cor padrão do site.
  arrowColor?: string;
};

export type SellerCtaSettings = {
  enabled: boolean;
};

// Rótulos pequenos acima dos títulos das secções (auditoria de 23/12): escondidos por padrão.
export type EyebrowSettings = {
  show: boolean;
};

export type GrainSettings = {
  // Opacidade real do CSS (0 a 0.2) — 0.035 era o valor fixo original, que o
  // Paulo achou baixo demais pra notar diferença nenhuma (achado 24/08).
  opacity: number;
};

const DEFAULT_META_PIXEL: MetaPixelSettings = {
  pixelId: "2026495607919533",
  pages: [],
  autoInstallNewPages: true,
};

const DEFAULT_SCHEDULING: SchedulingSettings = { link: "" };
const DEFAULT_HOME_COLLECTION: HomeCollectionSettings = { layout: "grid" };
// Ligado por padrão — pedido do Rui via WhatsApp (13/08), aparece assim que
// a branch for aprovada, sem precisar de um passo extra no admin pra ativar.
const DEFAULT_SELLER_CTA: SellerCtaSettings = { enabled: true };
const DEFAULT_EYEBROWS: EyebrowSettings = { show: false };
const DEFAULT_GRAIN: GrainSettings = { opacity: 0.035 };

// Leitura pública genérica — fetch() puro (sem cookies()) de propósito, pra
// não forçar renderização dinâmica em toda página que a chamar só por causa
// de dado público que muda raramente. Cache de 60s.
async function getPublicSetting<T>(key: string, fallback: T): Promise<T> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return fallback;

  try {
    const res = await fetchWithFallback(`${url}/rest/v1/settings?select=value&key=eq.${key}`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      next: { revalidate: 60 },
    });
    if (!res.ok) return fallback;
    const rows = (await res.json()) as { value: Partial<T> }[];
    if (!rows[0]?.value) return fallback;
    return { ...fallback, ...rows[0].value };
  } catch {
    return fallback;
  }
}

export async function getMetaPixelSettings(): Promise<MetaPixelSettings> {
  return getPublicSetting("meta_pixel", DEFAULT_META_PIXEL);
}

export async function getSchedulingSettings(): Promise<SchedulingSettings> {
  return getPublicSetting("scheduling", DEFAULT_SCHEDULING);
}

export async function getHomeCollectionSettings(): Promise<HomeCollectionSettings> {
  return getPublicSetting("home_collection", DEFAULT_HOME_COLLECTION);
}

// Fotos de secção trocadas no admin (Imagens das páginas).
export async function getPageImages(): Promise<PageImages> {
  return getPublicSetting<PageImages>("page_images", {});
}

export async function getEyebrowSettings(): Promise<EyebrowSettings> {
  return getPublicSetting("eyebrows", DEFAULT_EYEBROWS);
}

export async function getSellerCtaSettings(): Promise<SellerCtaSettings> {
  return getPublicSetting("seller_cta", DEFAULT_SELLER_CTA);
}

export async function getGrainSettings(): Promise<GrainSettings> {
  return getPublicSetting("grain", DEFAULT_GRAIN);
}

// Carrossel automático nas capas dos cards da Home e do Portfólio (padrão do
// site; cada imóvel pode sobrescrever). Valores fora da faixa são ajustados.
export async function getCardCarouselSettings(): Promise<CardCarouselSettings> {
  const raw = await getPublicSetting<Partial<CardCarouselSettings>>("card_carousel", {});
  return sanitizeCardCarousel(raw);
}

// Leitura do painel — sem cache, pro formulário nunca mostrar valor velho logo
// depois de guardar.
export async function getCardCarouselSettingsForAdmin(): Promise<CardCarouselSettings> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("settings").select("value").eq("key", "card_carousel").maybeSingle();
  return sanitizeCardCarousel(data?.value as Partial<CardCarouselSettings> | undefined);
}

// Seção "No Instagram" da Home (Admin → Instagram): liga/desliga, layout e limite de posts.
// Desligada por padrão. Cache de 60s como as demais.
export async function getInstagramSettings(): Promise<InstagramSettings> {
  return sanitizeInstagramSettings(await getPublicSetting<Record<string, unknown>>("instagram_section", {}));
}

export async function getInstagramSettingsForAdmin(): Promise<InstagramSettings> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("settings").select("value").eq("key", "instagram_section").maybeSingle();
  return sanitizeInstagramSettings(data?.value);
}

// Cor da paleta por tipo de imóvel (Admin → Integrações → "Cores por tipo").
// Vazio = nenhum tipo tem cor própria. Cache de 60s como as demais.
export async function getTypeColorThemes(): Promise<TypeColorThemes> {
  const raw = await getPublicSetting<Record<string, unknown>>("type_color_themes", {});
  return sanitizeTypeColorThemes(raw);
}

export async function getTypeColorThemesForAdmin(): Promise<TypeColorThemes> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("settings").select("value").eq("key", "type_color_themes").maybeSingle();
  return sanitizeTypeColorThemes(data?.value);
}

// Notas das fases do Verdelago (Admin → Integrações). Vazio = nenhuma fase tem nota.
// Cache de 60s como as demais.
export async function getVerdelagoPhaseNotes(): Promise<VerdelagoPhaseNotes> {
  const raw = await getPublicSetting<Record<string, unknown>>("verdelago_phase_notes", {});
  return sanitizeVerdelagoPhaseNotes(raw);
}

export async function getVerdelagoPhaseNotesForAdmin(): Promise<VerdelagoPhaseNotes> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("settings").select("value").eq("key", "verdelago_phase_notes").maybeSingle();
  return sanitizeVerdelagoPhaseNotes(data?.value);
}

// Textos editados no admin (Admin → Textos das páginas), aplicados por cima do texto padrão em código.
// Vazio = o site é idêntico ao texto original. Cache de 60s como as demais.
export async function getContentOverrides(): Promise<ContentOverrides> {
  const raw = await getPublicSetting<Record<string, unknown>>("content_overrides", {});
  return sanitizeContentOverrides(raw);
}

// As substituições de UMA fonte (site, leca, verdelago...) em UM idioma.
export async function getSourceOverrides(source: string, locale: string): Promise<Record<string, string> | undefined> {
  return (await getContentOverrides())[source]?.[locale];
}

export async function getContentOverridesForAdmin(): Promise<ContentOverrides> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("settings").select("value").eq("key", "content_overrides").maybeSingle();
  return sanitizeContentOverrides(data?.value);
}

// Só em contexto de servidor confiável (Route Handlers) — nunca exposto ao
// navegador. Usa o admin client porque a chave "ghl" é bloqueada pra leitura
// pública via RLS.
export async function getGhlSettings(): Promise<GhlSettings | null> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("settings").select("value").eq("key", "ghl").maybeSingle();
  const value = data?.value as Partial<GhlSettings> | undefined;
  if (!value?.apiToken || !value?.locationId) return null;
  return { apiToken: value.apiToken, locationId: value.locationId, webhookUrl: value.webhookUrl || undefined };
}
