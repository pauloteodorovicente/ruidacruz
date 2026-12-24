// Fotos das secções das landings que antes eram fixas no código. Admin → Imagens das páginas
// troca cada uma; sem troca, a página mostra o arquivo original (settings.page_images).
export const PAGE_IMAGE_SLOTS = [
  { key: "leca.hero", page: "Leça do Balio", label: "Topo (foto que fica depois do vídeo)", src: "/images/leca-do-balio/01-hero-fachada.jpg" },
  { key: "leca.planta-rc", page: "Leça do Balio", label: "Planta do rés-do-chão", src: "/images/leca-do-balio/planta/res-do-chao.jpg" },
  { key: "leca.planta-piso1", page: "Leça do Balio", label: "Planta do 1.º andar", src: "/images/leca-do-balio/planta/piso1-andar.jpg" },
  { key: "leca.relacionado", page: "Leça do Balio", label: "Cartão do Verdelago no fim da página", src: "/images/verdelago/01-hero-humanizada.jpg" },
  { key: "verdelago.hero", page: "Verdelago", label: "Topo", src: "/images/verdelago/01-hero-humanizada.jpg" },
  { key: "verdelago.relacionado", page: "Verdelago", label: "Cartão da Leça no fim da página", src: "/images/leca-do-balio/01-hero-fachada.jpg" },
  { key: "verdelago6.hero", page: "Verdelago Fase 6", label: "Topo", src: "/images/verdelago/04-apartamento.jpg" },
  { key: "verdelago6.lancamento", page: "Verdelago Fase 6", label: "Foto ao lado do texto de lançamento", src: "/images/verdelago/05-spa.jpg" },
  { key: "portimao.hero", page: "Portimão", label: "Topo", src: "/images/portimao-praia-rocha/Apart T1 Praia_Rocha_10.jpeg" },
  { key: "onegreenway.hero", page: "One Green Way", label: "Topo", src: "/images/onegreenway/hero-1.jpg" },
] as const;

export type PageImageKey = (typeof PAGE_IMAGE_SLOTS)[number]["key"];
export type PageImages = Partial<Record<PageImageKey, string>>;

export function isPageImageKey(key: string): key is PageImageKey {
  return PAGE_IMAGE_SLOTS.some((slot) => slot.key === key);
}

export function pageImage(images: PageImages, key: PageImageKey): string {
  return images[key] || PAGE_IMAGE_SLOTS.find((slot) => slot.key === key)!.src;
}
