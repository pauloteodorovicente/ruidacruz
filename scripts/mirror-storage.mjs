// Copia as fotos do Supabase Storage para public/images/espelho (reduzidas, em JPEG) e atualiza
// lib/storage-mirror.json. Correr depois de enviar fotos novas no painel:
//
//   node --env-file=.env.local scripts/mirror-storage.mjs
//
// Só LÊ do Supabase. Para não gastar a cota "Cached Egress", cada foto é pedida por um link assinado
// (vem da origem, não da cache da CDN) e o script para se receber uma resposta em cache.
// Fotos que já foram copiadas não são pedidas outra vez.
//
// O repositório é PÚBLICO: só se copiam fotos que o site já mostra a qualquer visitante. Rascunhos,
// fotos arquivadas e imóveis fora de mercado ficam só no Supabase.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const BUCKETS = ["property-photos", "hero-media"];
const MAX_SIDE = 2048;
const QUALITY = 80;
const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public", "images", "espelho");
const MANIFEST = path.join(ROOT, "lib", "storage-mirror.json");

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !KEY) throw new Error("Faltam NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (use --env-file=.env.local).");
const auth = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
// --originais <pasta>: reaproveita ficheiros já descarregados (<pasta>/<bucket>/<caminho>) sem os pedir.
const originalsAt = process.argv.indexOf("--originais");
const originals = originalsAt > 0 ? path.resolve(process.argv[originalsAt + 1]) : null;

const enc = (p) => p.split("/").map(encodeURIComponent).join("/");
const jpgName = (key) => `${key.replace(/\.[^./]+$/, "")}.jpg`;

async function api(url, body) {
  const res = await fetch(`${URL_}${url}`, { method: "POST", headers: auth, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`${res.status} ${url}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function listImages(bucket, prefix = "") {
  const found = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await api(`/storage/v1/object/list/${bucket}`, {
      prefix,
      limit: 1000,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    for (const entry of page) {
      const full = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (!entry.metadata) found.push(...(await listImages(bucket, full)));
      else if (/\.(jpe?g|png|webp)$/i.test(full))
        found.push({ bucket, path: full, key: `${bucket}/${full}`, size: entry.metadata.size, etag: String(entry.metadata.eTag).replace(/"/g, "") });
    }
    if (page.length < 1000) break;
  }
  return found;
}

async function download(photo) {
  if (originals) {
    const local = path.join(originals, ...photo.key.split("/"));
    if (existsSync(local)) {
      const data = readFileSync(local);
      if (createHash("md5").update(data).digest("hex") === photo.etag) return data;
    }
  }
  const { signedURL } = await api(`/storage/v1/object/sign/${photo.bucket}/${enc(photo.path)}`, { expiresIn: 120 });
  const res = await fetch(`${URL_}/storage/v1${signedURL}`);
  if (!res.ok) throw new Error(`${res.status} ao descarregar ${photo.key}`);
  const cache = res.headers.get("cf-cache-status");
  if (cache === "HIT") throw new Error(`${photo.key} veio da cache da CDN (conta na cota). Parei.`);
  return Buffer.from(await res.arrayBuffer());
}

// Endereços que o site mostra a qualquer visitante (ver nota acima).
async function publicKeys() {
  const rows = async (query) => {
    const res = await fetch(`${URL_}/rest/v1/${query}`, { headers: auth });
    if (!res.ok) throw new Error(`${res.status} ${query}: ${(await res.text()).slice(0, 200)}`);
    return res.json();
  };
  const found = new Set();
  const collect = (value) => {
    if (typeof value === "string") {
      const key = value.split("/storage/v1/object/public/")[1];
      if (key) found.add(decodeURIComponent(key.split("?")[0]));
    } else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  const properties = await rows("properties?select=id,published,status");
  const open = new Set(properties.filter((p) => p.published && p.status !== "off_market").map((p) => p.id));
  const ofOpen = (list) => list.filter((row) => open.has(row.property_id));
  collect(ofOpen(await rows("property_photos?select=property_id,storage_path&visible=eq.true&limit=5000")));
  collect(ofOpen(await rows("property_hero?select=property_id,items")));
  collect(ofOpen(await rows("property_floorplans?select=property_id,storage_path")));
  const typologies = new Set(ofOpen(await rows("property_typologies?select=id,property_id")).map((t) => t.id));
  collect((await rows("property_typology_floorplans?select=*")).filter((f) => typologies.has(f.typology_id)));
  collect(await rows("home_hero?select=items"));
  collect(await rows("instagram_posts?select=image_url&visible=eq.true"));
  collect(await rows("settings?select=value"));
  return found;
}

const shown = await publicKeys();
const all = (await Promise.all(BUCKETS.map((b) => listImages(b)))).flat();
const photos = all.filter((p) => shown.has(p.key));
const names = new Map();
for (const p of photos) {
  const other = names.get(jpgName(p.key).toLowerCase());
  if (other) throw new Error(`Duas fotos dariam o mesmo nome: ${other} e ${p.key}`);
  names.set(jpgName(p.key).toLowerCase(), p.key);
}

let added = 0;
let inBytes = 0;
let outBytes = 0;
for (const photo of photos) {
  const target = path.join(OUT, ...jpgName(photo.key).split("/"));
  if (existsSync(target)) continue;
  const data = await download(photo);
  const small = await sharp(data)
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: QUALITY, mozjpeg: true })
    .toBuffer();
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, small);
  added++;
  inBytes += data.length;
  outBytes += small.length;
  if (added % 25 === 0) console.log(`  ${added} fotos...`);
}

// Fotos apagadas, arquivadas ou despublicadas deixam de ter cópia (senão continuavam públicas).
const wanted = new Set(photos.map((p) => path.join(OUT, ...jpgName(p.key).split("/"))));
const walk = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    : [];
const stale = walk(OUT).filter((f) => !wanted.has(f));
for (const f of stale) rmSync(f);

writeFileSync(MANIFEST, JSON.stringify(photos.map((p) => p.key).sort(), null, 1) + "\n");

const mb = (n) => (n / 1048576).toFixed(1);
console.log(`Storage: ${all.length} fotos, ${photos.length} públicas. Copiadas agora: ${added} (${mb(inBytes)} MB -> ${mb(outBytes)} MB). Removidas por já não existirem: ${stale.length}.`);
console.log("Falta: git add public/images/espelho lib/storage-mirror.json, commit e publicar.");
