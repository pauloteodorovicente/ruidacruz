import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { localeAlternates, localizedUrl } from "@/lib/locale-alternates";
import { SiteHeader } from "@/app/components/site/SiteHeader";
import { DynamicHero } from "@/app/components/site/DynamicHero";
import { CredibilityStrip } from "@/app/components/CredibilityStrip";
import { CuratedCollection } from "@/app/components/CuratedCollection";
import { AboutRui } from "@/app/components/AboutRui";
import { InstagramSection } from "@/app/components/InstagramSection";
import { SiteTestimonials } from "@/app/components/site/SiteTestimonials";
import { SiteWhatsAppFloating } from "@/app/components/site/SiteWhatsAppFloating";
import { ScheduleCallFloating } from "@/app/components/ScheduleCallFloating";
import { SiteFooter } from "@/app/components/site/SiteFooter";
import { getProperties, getCardCovers } from "@/lib/properties";
import { getCardFromPrices } from "@/lib/property-typologies";
import { getTestimonials } from "@/lib/testimonials";
import { getHomeHero, getHomeHeroCtaSettings } from "@/lib/home-hero";
import { getHomeCollectionSettings, getCardCarouselSettings } from "@/lib/settings";
import { Link } from "@/i18n/navigation";
import { portugalUi } from "@/lib/portugal-developments";
import { BRASIL_UI, brasilHomeCards } from "@/lib/brasil-developments";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.meta" });
  const title = t("title");
  const description = t("description");
  return {
    title,
    description,
    alternates: { canonical: localizedUrl(locale, ""), languages: localeAlternates("/") },
    openGraph: {
      title,
      description,
      images: ["/images/rui/hero-portrait.jpg"],
      type: "website",
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const brasilUi = BRASIL_UI[(locale in BRASIL_UI ? locale : "pt-PT") as AppLocale];
  const properties = await getProperties();
  const testimonials = await getTestimonials();
  const hero = await getHomeHero();
  const heroCta = await getHomeHeroCtaSettings();
  const homeCollection = await getHomeCollectionSettings();

  // Home mostra só a coleção curada (imóveis marcados como Destaque no
  // Admin); o portfólio completo fica na página /portfolio. Se nenhum imóvel
  // estiver marcado como destaque ainda, mostra todos para a secção nunca
  // ficar vazia.
  const featured = properties.filter((property) => property.featured);
  const curated = featured.length > 0 ? featured : properties;
  const cardCarousel = await getCardCarouselSettings();
  const covers = await getCardCovers(curated, cardCarousel);
  const fromPrices = await getCardFromPrices(curated);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <DynamicHero hero={hero} cta={heroCta} />
        <CredibilityStrip />
        <section className="bg-background px-6 pt-12 md:px-12">
          <div className="mx-auto flex max-w-6xl flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-stretch">
            <Link
              href="/portfolio"
              className="flex flex-1 items-center justify-center border border-accent/60 px-4 py-4 text-center text-xs tracking-[0.2em] uppercase text-accent transition-colors hover:bg-accent hover:text-black sm:max-w-sm"
            >
              {portugalUi(locale).properties}
            </Link>
            <Link
              href="/empreendimentos-portugal"
              className="flex flex-1 items-center justify-center border border-accent/60 px-4 py-4 text-center text-xs tracking-[0.2em] uppercase text-accent transition-colors hover:bg-accent hover:text-black sm:max-w-sm"
            >
              {brasilUi.homePortugal}
            </Link>
            <Link
              href="/empreendimentos-brasil"
              className="flex flex-1 items-center justify-center border border-accent/60 px-4 py-4 text-center text-xs tracking-[0.2em] uppercase text-accent transition-colors hover:bg-accent hover:text-black sm:max-w-sm"
            >
              {brasilUi.homeBrasil}
            </Link>
          </div>
        </section>
        <CuratedCollection
          properties={curated}
          covers={covers}
          fromPrices={fromPrices}
          coverIntervalMs={cardCarousel.intervalSeconds * 1000}
          viewAllHref="/portfolio"
          layout={homeCollection.layout}
          arrows={homeCollection.arrows !== false}
          arrowColor={homeCollection.arrowColor}
          extraCards={brasilHomeCards(locale)}
        />
        <InstagramSection locale={locale} />
        <AboutRui />
        <SiteTestimonials testimonials={testimonials} />
      </main>
      <SiteFooter />
      <SiteWhatsAppFloating />
      <ScheduleCallFloating />
    </>
  );
}
