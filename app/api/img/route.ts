import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { IMAGE_QUALITIES, IMAGE_WIDTHS, isOptimizableImage } from "@/lib/image-loader";
import { mirroredPath } from "@/lib/storage-mirror";

// Nada de "subir pastas" (../), nem disfarçado com %2e: senão dava para sair de public/images ou do
// armazenamento público.
function isInside(src: string): boolean {
  try {
    if (src.startsWith("/")) return !/(^|[\/\\])\.\.([\/\\]|$)/.test(decodeURIComponent(src));
    return new URL(src).href.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`);
  } catch {
    return false;
  }
}

async function readPublicImage(relative: string): Promise<Buffer> {
  const base = path.join(process.cwd(), "public", "images");
  const file = path.join(base, relative);
  if (!file.startsWith(base + path.sep)) throw new Error("fora de public/images");
  return readFile(file);
}

async function fetchOriginal(src: string): Promise<Buffer> {
  const res = await fetch(src, { cache: "no-store" });
  if (!res.ok) throw new Error(`origem respondeu ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

// Só aceita fotos do próprio site (public/images) e do armazenamento público do Supabase, em larguras
// e qualidades fixas. Se algo falhar, redireciona para a foto original: nunca fica foto quebrada.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const src = params.get("src") ?? "";
  const width = Number(params.get("w"));
  const quality = Number(params.get("q"));

  if (!isOptimizableImage(src) || !isInside(src) || !IMAGE_WIDTHS.includes(width) || !IMAGE_QUALITIES.includes(quality)) {
    return new NextResponse("Pedido inválido", { status: 400 });
  }

  const local = src.startsWith("/");
  try {
    let input: Buffer;
    if (local) {
      // Nomes com espaço podem vir do banco já codificados (%20).
      input = await readPublicImage(decodeURIComponent(src.slice("/images/".length)));
    } else {
      // Se o site já tem uma cópia desta foto (public/images/espelho), usa-a e não pede nada ao Supabase.
      const copy = mirroredPath(src);
      input = copy
        ? await readPublicImage(copy.slice("/images/".length)).catch(() => fetchOriginal(src))
        : await fetchOriginal(src);
    }
    const output = await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();

    return new NextResponse(new Uint8Array(output), {
      headers: {
        "Content-Type": "image/webp",
        // Fotos enviadas pelo admin têm a data no nome (URL muda quando a foto muda); as de public/ podem
        // ser substituídas com o mesmo nome, por isso o navegador só as guarda 1 dia.
        "Cache-Control": local
          ? "public, max-age=86400, s-maxage=31536000"
          : "public, max-age=31536000, s-maxage=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("[img]", src, error);
    return NextResponse.redirect(new URL(src, request.url), 302);
  }
}
