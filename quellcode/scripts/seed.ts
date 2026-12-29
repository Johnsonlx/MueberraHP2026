/** Legt Erstinhalte an. Bestehende Inhalte bleiben unangetastet: Das Skript bricht ab, sobald Einträge vorhanden sind. */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { processImage } from "../src/server/images";
import { buildSnapshot, slugify, fieldsFor, type Doc, type ItemData, type Kind, type Values } from "../src/config/content";
import { LANGS } from "../src/config/languages";
import { IMAGES, ITEMS } from "./seed-content";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
const ok = <T,>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; };

const inline = (s: string): Doc[] => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((x) =>
  x.startsWith("**") ? { type: "text", text: x.slice(2, -2), marks: [{ type: "bold" }] } : { type: "text", text: x });
const lined = (s: string): Doc[] => s.split("\n").flatMap((x, i) => [...(i ? [{ type: "hardBreak" }] : []), ...inline(x)]);
function toDoc(md: string): Doc {
  return { type: "doc", content: md.trim().split(/\n{2,}/).map((b): Doc => {
    if (b.startsWith("## ")) return { type: "heading", attrs: { level: 2 }, content: inline(b.slice(3)) };
    if (b.startsWith("- ")) return { type: "bulletList", content: b.split("\n").map((x) => ({ type: "listItem", content: [{ type: "paragraph", content: inline(x.slice(2)) }] })) };
    return { type: "paragraph", content: lined(b) };
  }) };
}

/** Landestypische Anführungszeichen und Apostrophe */
const typo = (s: string, lang: string) => (lang === "tr" ? s.replace(/„([^“]*)“/g, "“$1”") : lang === "en" ? s.replace(/"([^"]*)"/g, "“$1”") : s).replace(/'/g, "’");

async function main() {
  const { count } = await db.from("content_items").select("id", { count: "exact", head: true });
  if (count) { console.log(`Abbruch: ${count} Einträge vorhanden. Es wurde nichts verändert.`); return; }
  const ids = new Map<string, string>();
  for (const img of IMAGES) {
    const p = await processImage(readFileSync(new URL(`./seed-images/${img.file}`, import.meta.url)));
    const path = randomUUID();
    for (const x of p.files) ok(await db.storage.from("media").upload(`${path}/${x.w}.webp`, x.body, { contentType: "image/webp", cacheControl: "31536000" }) as never);
    const row = ok(await db.from("media").insert({ path, widths: p.widths, width: p.width, height: p.height, bytes: p.bytes, filename: img.file, folder: img.folder, alt: img.alt }).select("id").single()) as { id: string };
    ids.set(`img:${img.id}`, row.id);
  }
  const order: Record<string, number> = {};
  for (const [n, it] of ITEMS.entries()) {
    const kind = it.kind as Kind;
    const data: ItemData = { shared: Object.fromEntries(Object.entries(it.shared ?? {}).map(([k, v]) => {
      if (typeof v !== "string" || !/^(img|category|faq_category):/.test(v)) return [k, v];
      if (!ids.has(v)) throw new Error(`Unbekannter Verweis ${v}`);
      return [k, ids.get(v)];
    })) };
    const hasSlug = fieldsFor(kind, it.key).some((f) => f.name === "slug");
    for (const lang of LANGS) {
      const v: Values = {};
      for (const [k, x] of Object.entries(it.fields)) if (x[lang]) { const s = typo(x[lang], lang); v[k] = it.rich?.includes(k) ? toDoc(s) : s; }
      if (hasSlug) v.slug = slugify(it.fields.title[lang], lang);
      data[lang] = v;
    }
    const sort = (order[kind] = (order[kind] ?? 0) + 1);
    const row = ok(await db.from("content_items").insert({ kind, key: it.key ?? null, sort, data }).select("id,version").single()) as { id: string; version: number };
    if (it.key) ids.set(`${kind}:${it.key}`, row.id);
    if (it.draft) continue;
    const snap = buildSnapshot(kind, it.key ?? null, data);
    if ("error" in snap || snap.langs.length < 3) throw new Error(`${kind} ${it.key ?? it.fields.title?.tr}: unvollständig`);
    const at = new Date(Date.now() - n * 60_000).toISOString();
    ok(await db.from("content_published").insert({ item_id: row.id, kind, key: it.key ?? null, sort, data: snap.snapshot, publish_at: at }) as never);
    ok(await db.from("content_items").update({ published_version: row.version, publish_at: at }).eq("id", row.id) as never);
  }
  ok(await db.from("settings").update({ data: { businessName: "Müberra Nutrition", ownerName: "Müberra Gödren", email: "mueberra@gmail.com", city: "Karşıyaka, İzmir", country: "Türkiye", defaultLang: "tr", indexable: false } }).eq("key", "public") as never);
  console.log(`${ITEMS.length} Einträge und ${IMAGES.length} Bilder angelegt.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
