// Cópias reduzidas das fotos do Storage guardadas no próprio site (public/images/espelho). Assim o
// tráfego das fotos sai da Vercel e não da cota "Cached Egress" do Supabase (plano gratuito: 5 GB por
// ciclo; ao passar, a Supabase pode responder 402 e tirar os ficheiros do ar).
// A lista é gerada por scripts/mirror-storage.mjs. Foto que ainda não está nela (envio novo no painel)
// continua a vir do Supabase, como antes.
import "server-only";
import mirrored from "./storage-mirror.json";

const STORAGE_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`;
const KEYS = new Set<string>(mirrored);

/** Caminho em public/ da cópia de uma foto do Storage, ou undefined se não houver cópia. */
export function mirroredPath(src: string): string | undefined {
  if (!src.startsWith(STORAGE_PREFIX)) return undefined;
  const raw = src.slice(STORAGE_PREFIX.length).split("?")[0];
  let key: string;
  try {
    key = decodeURIComponent(raw);
  } catch {
    return undefined;
  }
  if (!KEYS.has(key)) return undefined;
  // Mesma regra de nomes do script: extensão trocada por .jpg.
  return `/images/espelho/${key.replace(/\.[^./]+$/, "")}.jpg`;
}

/** O endereço que deve ir para o navegador: a cópia do site quando existe, senão o original. */
export function preferMirror<T extends string | undefined | null>(src: T): T | string {
  return (src && mirroredPath(src)) || src;
}
