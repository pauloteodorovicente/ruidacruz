import { NextIntlClientProvider, hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { RootShell } from "@/app/components/site/RootShell";
import { HtmlLangSync } from "@/app/components/site/HtmlLangSync";
import { ViewTransitions } from "@/app/components/site/ViewTransitions";
import { PageViewTracker } from "@/app/components/site/PageViewTracker";
import { CookieNotice } from "@/app/components/site/CookieNotice";
import { SkipLink } from "@/app/components/site/SkipLink";
import { PageImagesProvider } from "@/lib/page-images-context";
import { getPageImages } from "@/lib/settings";

// Toda página pública passa por aqui: as institucionais (Home, /sobre,
// /contacto, /imoveis/*...) e as landings de campanha (Leça, Verdelago, Fase 6,
// Portimão, One Green Way). Só o /admin fica fora da árvore [locale] (painel
// interno, só português — ver proxy.ts).
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const pageImages = await getPageImages();

  return (
    <RootShell lang={locale}>
      <NextIntlClientProvider>
        <SkipLink />
        <HtmlLangSync locale={locale} />
        <PageViewTracker />
        <PageImagesProvider images={pageImages}>
          <ViewTransitions>{children}</ViewTransitions>
        </PageImagesProvider>
        <CookieNotice />
      </NextIntlClientProvider>
    </RootShell>
  );
}
