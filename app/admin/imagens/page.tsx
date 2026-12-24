import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { PAGE_IMAGE_SLOTS, pageImage, type PageImages } from "@/lib/page-images";
import { PageImageSlot } from "./PageImageSlot";

export const dynamic = "force-dynamic";

export default async function ImagensPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");

  const { data } = await createAdminClient().from("settings").select("value").eq("key", "page_images").maybeSingle();
  const images = (data?.value as PageImages | undefined) ?? {};
  const pages = [...new Set(PAGE_IMAGE_SLOTS.map((slot) => slot.page))];

  return (
    <main className="min-h-screen bg-background px-6 py-10 md:px-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="font-display text-2xl mb-2">Imagens das páginas</h1>
        <p className="mb-8 text-sm text-foreground-muted">
          Fotos das secções das páginas de empreendimento. Escolha uma foto para ver como fica e só depois use. As fotos
          das galerias continuam em cada imóvel.
        </p>
        {pages.map((page) => (
          <section key={page} className="mb-10">
            <h2 className="font-display text-lg text-accent mb-4">{page}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PAGE_IMAGE_SLOTS.filter((slot) => slot.page === page).map((slot) => (
                <PageImageSlot
                  key={slot.key}
                  slotKey={slot.key}
                  label={slot.label}
                  current={pageImage(images, slot.key)}
                  replaced={Boolean(images[slot.key])}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
