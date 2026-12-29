import Link from "next/link";
import { notFound } from "next/navigation";
import { Editor, type EditorItem, type Revision } from "@/components/admin/editor";
import { fieldsFor, type Kind } from "@/config/content";
import { KIND_NAMES } from "@/i18n/admin";
import { isLang } from "@/config/languages";
import { listItems, listMedia, titleOf, ui, type ItemRow } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
import { UUID } from "@/server/sanitize";
export default async function P({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { id } = await params; if (!UUID.test(id)) notFound();
  const [{ db }, { d, lang }, sp] = await Promise.all([requirePage("edit"), ui(), searchParams]);
  const { data } = await db.from("content_items").select("*").eq("id", id).is("deleted_at", null).maybeSingle(); if (!data) notFound(); const item = data as ItemRow;
  const kinds = [...new Set(fieldsFor(item.kind, item.key).map((f) => f.refKind).filter(Boolean))] as Kind[];
  const [media, { data: revs }, ...lists] = await Promise.all([listMedia(db), db.from("content_revisions").select("id,action,created_at,profiles(name,email)").eq("item_id", id).order("id", { ascending: false }).limit(40), ...kinds.map((k) => listItems(db, k))]);
  const refs = Object.fromEntries(kinds.map((k, i) => [k, lists[i].map((x) => ({ id: x.id, label: titleOf(x, lang) || d.untitled }))]));
  const revisions: Revision[] = (revs ?? []).map((r) => { const p = r.profiles as unknown as { name: string; email: string } | null; return { id: r.id, action: r.action, at: r.created_at, by: p?.name || p?.email || "" }; });
  return <><header className="page-h"><div><Link className="back" href={item.kind === "page" ? "/admin/pages" : `/admin/content/${item.kind}`}>{d.back}: {KIND_NAMES[item.kind][lang]}</Link><h1>{titleOf(item, lang) || d.untitled}</h1></div></header>
    <Editor key={id} item={item as EditorItem} media={media} refs={refs} revisions={revisions} startLang={isLang(sp.lang) ? sp.lang : lang} /></>;
}
