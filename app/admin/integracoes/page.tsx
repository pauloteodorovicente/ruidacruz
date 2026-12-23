import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getMetaPixelSettings,
  getGhlSettings,
  getSchedulingSettings,
  getHomeCollectionSettings,
  getSellerCtaSettings,
  getEyebrowSettings,
  getGrainSettings,
  getCardCarouselSettingsForAdmin,
  getTypeColorThemesForAdmin,
  getVerdelagoPhaseNotesForAdmin,
} from "@/lib/settings";
import { MetaPixelForm } from "./MetaPixelForm";
import { GhlForm } from "./GhlForm";
import { SchedulingForm } from "./SchedulingForm";
import { HomeCollectionForm } from "./HomeCollectionForm";
import { SellerCtaForm } from "./SellerCtaForm";
import { EyebrowsForm } from "./EyebrowsForm";
import { GrainForm } from "./GrainForm";
import { CardCarouselForm } from "./CardCarouselForm";
import { TypeColorThemesForm } from "./TypeColorThemesForm";
import { VerdelagoPhaseNotesForm } from "./VerdelagoPhaseNotesForm";

export const PIXEL_PAGE_OPTIONS = [
  { value: "/", label: "Home" },
  { value: "/imoveis", label: "Ficha de Imóvel (genérica)" },
  { value: "/portfolio", label: "Portfólio" },
  { value: "/sobre", label: "Sobre" },
  { value: "/contacto", label: "Contacto" },
  { value: "/leca-do-balio", label: "Leça do Balio" },
  { value: "/verdelago", label: "Verdelago" },
  { value: "/portimao-praia-da-rocha", label: "Portimão — Praia da Rocha" },
  { value: "/onegreenway", label: "One Green Way" },
];

export default async function IntegracoesPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const [pixel, ghl, scheduling, homeCollection, sellerCta, grain, cardCarousel, typeColorThemes, phaseNotes] = await Promise.all([
    getMetaPixelSettings(),
    getGhlSettings(),
    getSchedulingSettings(),
    getHomeCollectionSettings(),
    getSellerCtaSettings(),
    getGrainSettings(),
    getCardCarouselSettingsForAdmin(),
    getTypeColorThemesForAdmin(),
    getVerdelagoPhaseNotesForAdmin(),
  ]);

  return (
    <main className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-2xl mb-2">Integrações</h1>
        <p className="text-sm text-foreground-muted mb-10">
          Configure aqui, sem precisar mexer em código.
        </p>
        <div className="flex flex-col gap-10">
          <MetaPixelForm initial={pixel} pageOptions={PIXEL_PAGE_OPTIONS} />
          <GhlForm initial={ghl} />
          <SchedulingForm initial={scheduling} />
          <HomeCollectionForm initial={homeCollection} />
          <CardCarouselForm initial={cardCarousel} />
          <TypeColorThemesForm initial={typeColorThemes} />
          <VerdelagoPhaseNotesForm
            initial={Object.entries(phaseNotes).map(([phase, texts]) => ({ phase, text: texts["pt-PT"] }))}
          />
          <SellerCtaForm initial={sellerCta} />
          <GrainForm initial={grain} />
          <EyebrowsForm initial={await getEyebrowSettings()} />
        </div>
      </div>
    </main>
  );
}
