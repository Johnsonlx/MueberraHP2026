import "server-only";
import { cache } from "react";
import type { Kind, ItemData, Values } from "@/config/content";
import type { Lang } from "@/config/languages";
import type { PublicSettings } from "@/config/settings";
import { publicClient, userClient } from "./supabase";
import { toMedia, type Media, type MediaRow } from "@/lib/media";

export interface Item { id: string; kind: Kind; key: string | null; sort: number; data: ItemData; publishedAt: string; updatedAt: string }

/** Einzige Schnittstelle zwischen öffentlicher Seite und Datenhaltung. Bei einem Backendwechsel nur hier anpassen. */
export interface Repo {
  list(kind: Kind): Promise<Item[]>;
  page(key: string): Promise<Item | null>;
  media(): Promise<Map<string, Media>>;
  settings(): Promise<PublicSettings>;
  preview?: boolean;
}

type Row = { item_id: string; kind: Kind; key: string | null; sort: number; data: ItemData; publish_at: string; updated_at: string };
const toItem = (r: Row): Item => ({ id: r.item_id, kind: r.kind, key: r.key, sort: r.sort, data: r.data, publishedAt: r.publish_at, updatedAt: r.updated_at });
const COLS = "item_id,kind,key,sort,data,publish_at,updated_at";
const must = <T,>(r: { data: T | null; error: { message: string } | null }): T => {
  if (r.error) throw new Error(`Datenbank: ${r.error.message}`);
  return r.data as T;
};

const loadList = cache(async (kind: Kind) => {
  const q = publicClient().from("content_published").select(COLS).eq("kind", kind);
  const rows = must(await (kind === "article" ? q.order("publish_at", { ascending: false }) : q.order("sort")));
  return (rows as Row[]).map(toItem);
});
const loadMedia = cache(async () => new Map((must(await publicClient().from("media").select("id,path,widths,width,height,alt")) as MediaRow[]).map((m) => [m.id, toMedia(m)])));
const loadSettings = cache(async () => {
  const row = must(await publicClient().from("settings").select("data").eq("key", "public").maybeSingle()) as { data: PublicSettings } | null;
  return row?.data ?? {};
});

export const publishedRepo: Repo = {
  list: loadList,
  page: async (key) => (await loadList("page")).find((i) => i.key === key) ?? null,
  media: loadMedia,
  settings: loadSettings,
};

/** Vorschau: Veröffentlichtes plus der Entwurf eines einzelnen Eintrags. */
export async function previewRepo(id: string): Promise<{ repo: Repo; item: Item } | null> {
  const db = await userClient();
  const { data: d } = await db.from("content_items").select("id,kind,key,sort,data,updated_at").eq("id", id).maybeSingle();
  if (!d) return null;
  const item: Item = { id: d.id, kind: d.kind, key: d.key, sort: d.sort, data: d.data, publishedAt: new Date().toISOString(), updatedAt: d.updated_at };
  const list = async (kind: Kind) => {
    const base = (await loadList(kind)).filter((i) => i.id !== id);
    if (item.kind !== kind) return base;
    return kind === "article" ? [item, ...base] : [...base, item].sort((a, b) => a.sort - b.sort);
  };
  return { item, repo: { list, page: async (key) => (await list("page")).find((i) => i.key === key) ?? null, media: loadMedia, settings: loadSettings, preview: true } };
}

export const inLang = (items: Item[], lang: Lang) => items.filter((i) => i.data[lang]);
/** Felder eines Eintrags in einer Sprache, inklusive sprachunabhängiger Felder. */
export const values = (i: Item | null | undefined, lang: Lang): Values => ({ ...(i?.data.shared ?? {}), ...(i?.data[lang] ?? {}) });
export const str = (v: Values, k: string): string => (typeof v[k] === "string" ? (v[k] as string) : "");
export const lines = (v: Values, k: string): string[] => str(v, k).split("\n").map((s) => s.trim()).filter(Boolean);
