import type { Metadata } from "next";
import { localeAlternates, localizedUrl } from "@/lib/locale-alternates";
import { SiteHeader } from "@/app/components/site/SiteHeader";
import { CuratedCollection } from "@/app/components/CuratedCollection";
import { SiteWhatsAppFloating } from "@/app/components/site/SiteWhatsAppFloating";
import { ScheduleCallFloating } from "@/app/components/ScheduleCallFloating";
import { SiteFooter } from "@/app/components/site/SiteFooter";
import { BreadcrumbSchema } from "@/app/components/BreadcrumbSchema";
import { getProperties, getCardCovers } from "@/lib/properties";
import { getCardFromPrices } from "@/lib/property-typologies";
import { getCardCarouselSettings } from "@/lib/settings";
import { isPortugalDevelopment, portugalUi } from "@/lib/portugal-developments";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ui = portugalUi(locale);
  const title = `${ui.title} | Rui da Cruz`;
  return {
    title,
    description: ui.subtitle,
    alternates: {
      canonical: localizedUrl(locale, "/empreendimentos-portugal"),
      languages: localeAlternates("/empreendimentos-portugal"),
    },
    openGraph: { title, description: ui.subtitle, images: ["/images/rui/hero-portrait.jpg"], type: "website" },
  };
}

export default async function EmpreendimentosPortugalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ui = portugalUi(locale);
  const developments = (await getProperties()).filter(isPortugalDevelopment);
  const cardCarousel = await getCardCarouselSettings();
  const covers = await getCardCovers(developments, cardCarousel);
  const fromPrices = await getCardFromPrices(developments);
  const prefix = locale === "pt-PT" ? "" : `/${locale}`;

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", path: prefix || "/" },
          { name: ui.title, path: `${prefix}/empreendimentos-portugal` },
        ]}
      />
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-6 pt-32 pb-4 md:px-12 md:pt-40">
          <h1 className="font-display text-3xl md:text-4xl mb-3">{ui.title}</h1>
          <p className="text-sm text-foreground-muted">{ui.subtitle}</p>
        </div>
        <CuratedCollection
          properties={developments}
          covers={covers}
          fromPrices={fromPrices}
          coverIntervalMs={cardCarousel.intervalSeconds * 1000}
          hideHeading
        />
      </main>
      <SiteFooter />
      <SiteWhatsAppFloating />
      <ScheduleCallFloating />
    </>
  );
}
