/** Erzeugt das zweite Inhaltspaket: tsx statisch/extra.ts <Zielordner> */
import { createHash } from "node:crypto"; import fs from "node:fs"; import path from "node:path"; import sharp from "sharp";
import { slugify } from "../src/config/content"; import { LANGS } from "../src/config/languages";
import { CATEGORIES, FAQ_CATEGORIES, IMAGES } from "../scripts/extra-content";
const out = process.argv[2]; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const id = (s: string) => { const h = createHash("sha256").update(`mueberra-extra:${s}`).digest("hex"); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const all = (f: (n: number) => unknown) => Object.fromEntries(LANGS.map((l) => [l, f(["tr", "en", "de"].indexOf(l))]));
async function main() {
const media = []; const now = new Date().toISOString();
for (const m of IMAGES) {
  const src = sharp(`scripts/extra-images/${m.file}.jpg`); const { width = 0, height = 0 } = await src.metadata(); const p = id(`bild:${m.file}`); let bytes = 0;
  const widths = [...new Set([480, 960, width].filter((w) => w <= width))];
  for (const w of widths) { const b = await src.clone().resize(w).webp({ quality: 80 }).toBuffer(); bytes += b.length; fs.writeFileSync(path.join(out, `${p}-${w}.webp`), b); }
  media.push({ id: id(`medium:${m.file}`), path: p, widths, width, height, filename: `${m.file}.jpg`, folder: m.folder, alt: all((n) => m.alt[n]), bytes });
}
const items = [
  ...CATEGORIES.map((c, i) => ({ id: id(`kat:${c.key}`), kind: "category", key: c.key, sort: 51 + i, data: { shared: { tone: c.tone }, ...all((n) => ({ title: c.title[n], description: c.text[n], slug: slugify(c.title[n], LANGS.find((l) => ["tr", "en", "de"].indexOf(l) === n)) })) } })),
  ...FAQ_CATEGORIES.map((c, i) => ({ id: id(`frage:${c.key}`), kind: "faq_category", key: c.key, sort: 51 + i, data: { shared: {}, ...all((n) => ({ title: c.title[n] })) } })),
];
fs.writeFileSync(path.join(out, "seed.json"), JSON.stringify({ media, items, published: items.map((i) => ({ item_id: i.id, key: i.key, data: i.data, publish_at: now })), settings: {} }));
console.log(`${media.length} Bilder, ${items.length} Kategorien`);
}
void main();
