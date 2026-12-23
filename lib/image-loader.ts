// Fotos redimensionadas pelo próprio site (rota /api/img). Em 10/12 a cota do otimizador da Vercel
// esgotou e as fotos passaram a ir inteiras, direto do ficheiro: pesado no telemóvel e caro no tráfego
// do Supabase. Aqui cada foto é pedida na largura em que aparece, em WebP, e fica em cache na CDN.
// Este ficheiro é o "loaderFile" do next/image (next.config.ts) e vale também para fotos novas do admin.

// Têm de bater com deviceSizes + imageSizes do next.config.ts.
export const IMAGE_WIDTHS = [96, 256, 384, 480, 750, 1080, 1440, 1920, 2560];
export const IMAGE_QUALITIES = [75, 90];

const STORAGE_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;

export function isOptimizableImage(src: string): boolean {
  if (!src.startsWith("/images/") && !src.startsWith(STORAGE_PREFIX)) return false;
  return /\.(jpe?g|png|webp)$/i.test(src.split("?")[0]);
}

export function imageUrl(src: string, width: number, quality = 75): string {
  if (!isOptimizableImage(src)) return src;
  return `/api/img?src=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}

// Para os <img> comuns (Hero e mosaico), que não passam pelo next/image.
export function imageSrcSet(src: string): string | undefined {
  if (!isOptimizableImage(src)) return undefined;
  return [480, 750, 1080, 1440, 1920, 2560].map((w) => `${imageUrl(src, w)} ${w}w`).join(", ");
}

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  return imageUrl(src, width, quality ?? 75);
}
