/** Einmaliger Import der vorbereiteten Inhalte. Kann nach einem Abbruch erneut gestartet werden, ohne etwas doppelt anzulegen. */
import { userClient } from "@/server/supabase";
interface Seed { media: { id: string; path: string; widths: number[] }[]; items: { id: string; key: string | null; [k: string]: unknown }[]; published: { item_id: string; key: string | null; data: unknown; publish_at: string }[]; settings: Record<string, unknown> }
export async function needsImport() { const { count, error } = await (await userClient()).from("content_published").select("item_id", { count: "exact", head: true }).eq("kind", "page").eq("key", "home"); return !error && count === 0; }
/** Zweites Paket: Kategorien und Bilder. Der zuletzt angelegte Eintrag dient als Merkmal, auch wenn er im Papierkorb liegt. */
export async function needsExtra() { const { count, error } = await (await userClient()).from("content_items").select("id", { count: "exact", head: true }).eq("kind", "faq_category").eq("key", "gizlilik"); return !error && count === 0; }
export async function runImport(step: (s: string) => void, base = "/admin/seed") {
  const db = await userClient(); const seed: Seed = await (await fetch(`${base}/seed.json`)).json(); const total = seed.media.length + seed.items.length; let n = 0; const tick = () => step(`${++n} / ${total}`);
  const fine = (e: { message: string; code?: string } | null) => { if (e && e.code !== "23505" && !/exists|duplicate/i.test(e.message)) throw new Error(e.message); };
  for (const m of seed.media) {
    for (const w of m.widths) { const b = await (await fetch(`${base}/${m.path}-${w}.webp`)).blob(); fine((await db.storage.from("media").upload(`${m.path}/${w}.webp`, b, { contentType: "image/webp", cacheControl: "31536000" })).error); }
    fine((await db.from("media").insert(m)).error); tick();
  }
  const pub = new Map(seed.published.map((p) => [p.item_id, p]));
  // Die Startseite kommt zuletzt: Erst dann gilt der Import als abgeschlossen.
  for (const i of [...seed.items].sort((a, b) => Number(a.key === "home") - Number(b.key === "home"))) {
    fine((await db.from("content_items").insert(i)).error); const p = pub.get(i.id);
    if (p) { const { data } = await db.from("content_items").select("version,published_version").eq("id", i.id).single(); if (data && data.published_version === null) fine((await db.rpc("publish_item", { p_id: i.id, p_version: data.version, p_snapshot: p.data, p_publish_at: p.publish_at })).error); }
    if (i.key === "home") { const { data: s } = await db.from("settings").select("data").eq("key", "public").single(); if (!s?.data?.businessName) fine((await db.from("settings").update({ data: seed.settings }).eq("key", "public")).error); }
    tick();
  }
}
