import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ hostname: "i.ytimg.com" }, { hostname: "lpxgfeomokqnsetttwri.supabase.co" }],
    // 10/12: a cota do otimizador da Vercel esgotou (/_next/image devolvia 402). Desde então as fotos
    // são redimensionadas pela rota própria /api/img (lib/image-loader.ts), sem essa cota.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Larguras possíveis (têm de bater com IMAGE_WIDTHS): poucas, para o cache da CDN render mais.
    deviceSizes: [480, 750, 1080, 1440, 1920, 2560],
    imageSizes: [96, 256, 384],
    // Gallery/Lightbox usam quality=90; Next 16 exige declarar quality fora do default.
    qualities: [75, 90],
  },
  // O limite por defeito de um envio no admin é 1 MB e uma foto reduzida pode passar disso. A Vercel
  // aceita até 4,5 MB por pedido.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  // A rota /api/img lê as fotos de public/images do disco.
  outputFileTracingIncludes: { "/api/img": ["./public/images/**/*"] },
  // Os PDFs do Verdelago (brochuras e Documentos Comerciais da Fase 6) continuam abrindo nas MESMAS
  // URLs de sempre (/docs/verdelago/<arquivo>.pdf, já enviadas por e-mail), mas passam por
  // app/api/docs/verdelago/[file]/route.ts, que conta o download e devolve o arquivo igual. O
  // cabeçalho x-internal-doc é o que a própria rota usa para buscar o PDF estático sem cair aqui de novo.
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/docs/verdelago/:file(.+\\.pdf)",
          missing: [{ type: "header" as const, key: "x-internal-doc" }],
          destination: "/api/docs/verdelago/:file",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    // .com é o domínio canônico (maioria dos compradores é internacional).
    // .pt e .org (e seus "www") redirecionam pra ele. Cada host tem sua
    // própria regra — "has" dentro do mesmo objeto funciona como E, não OU,
    // então dois hosts diferentes nunca poderiam casar na mesma regra.
    const aliasHosts = [
      "ruidacruzconsultor.pt",
      "www.ruidacruzconsultor.pt",
      "ruidacruzconsultor.org",
      "www.ruidacruzconsultor.org",
      "www.ruidacruzconsultor.com",
    ];
    return aliasHosts.map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://ruidacruzconsultor.com/:path*",
      permanent: true,
    }));
  },
};

export default withNextIntl(nextConfig);
