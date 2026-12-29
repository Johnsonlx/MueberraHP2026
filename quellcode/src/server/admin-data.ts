import "server-only";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminMedia } from "@/components/admin/kit";
import { itemTitle, type ItemData, type Kind } from "@/config/content";
import { isLang, type Lang } from "@/config/languages";
import { adminDict } from "@/i18n/admin";
import { toMedia, type MediaRow } from "@/lib/media";

/** Sprache der Dashboard-Oberfläche: wird je Gerät gemerkt, Standard ist Türkisch. */
export async function ui() {
  const c = (await cookies()).get("mn_admin_lang")?.value;
  const lang: Lang = isLang(c) ? c : "tr";
  return { lang, d: adminDict(lang) };
}
export interface ItemRow { id: string; kind: Kind; key: string | null; sort: number; visible: boolean; data: ItemData; version: number; published_version: number | null; publish_at: string | null; updated_at: string; deleted_at: string | null }
const COLS = "id,kind,key,sort,visible,data,version,published_version,publish_at,updated_at,deleted_at";
export async function listItems(db: SupabaseClient, kind?: Kind, trash = false): Promise<ItemRow[]> {
  let q = db.from("content_items").select(COLS);
  if (kind) q = q.eq("kind", kind);
  q = trash ? q.not("deleted_at", "is", null) : q.is("deleted_at", null);
  const { data, error } = await (kind === "article" ? q.order("created_at", { ascending: false }) : q.order("sort"));
  if (error) throw new Error(error.message);
  return data as ItemRow[];
}
export async function listMedia(db: SupabaseClient): Promise<AdminMedia[]> {
  const { data, error } = await db.from("media").select("id,path,widths,width,height,alt,filename,folder,bytes").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as (MediaRow & { filename: string; folder: string; bytes: number })[]).map((m) => ({ ...toMedia(m), filename: m.filename, folder: m.folder, bytes: m.bytes }));
}
export type Status = "draft" | "live" | "changed" | "scheduled" | "hidden";
export const statusOf = (i: ItemRow): Status => i.published_version === null ? "draft" : !i.visible ? "hidden" : i.publish_at && new Date(i.publish_at) > new Date() ? "scheduled" : i.published_version !== i.version ? "changed" : "live";
export const STATUS_KEY = { draft: "sDraft", live: "sLive", changed: "sChanged", scheduled: "sScheduled", hidden: "sHidden" } as const;
export const titleOf = (i: ItemRow, lang: Lang) => itemTitle(i.kind, i.key, i.data, lang);
