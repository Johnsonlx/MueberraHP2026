import Link from "next/link";
import { notFound } from "next/navigation";
import { CreateButton, ItemList, type Row } from "@/components/admin/lists";
import { fieldsFor, KINDS, langState, type Kind } from "@/config/content";
import { LANGS, LOCALES } from "@/config/languages";
import { KIND_HELP, KIND_NAMES } from "@/i18n/admin";
import { listItems, STATUS_KEY, statusOf, titleOf, ui } from "@/server/admin-data";
import { may, requirePage } from "@/server/auth";
export default async function P({ params, searchParams }: { params: Promise<{ kind: string }>; searchParams: Promise<{ view?: string }> }) {
  const { kind: k } = await params; if (!KINDS.includes(k as Kind) || k === "page") notFound(); const kind = k as Kind;
  const [{ staff, db }, { d, lang }, sp] = await Promise.all([requirePage(), ui(), searchParams]); const trash = sp.view === "trash";
  const items = await listItems(db, kind, trash); const f = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium", timeZone: "Europe/Berlin" });
  const rows: Row[] = items.map((i) => ({ id: i.id, title: titleOf(i, lang), status: statusOf(i), statusLabel: d[STATUS_KEY[statusOf(i)]], langs: Object.fromEntries(LANGS.map((l) => [l, langState(fieldsFor(kind), i.data, l)])) as Row["langs"], changed: f.format(new Date(i.updated_at)) }));
  return <><header className="page-h"><div><h1>{KIND_NAMES[kind][lang]}</h1>{KIND_HELP[kind] && <p className="muted">{KIND_HELP[kind]![lang]}</p>}</div>{may(staff, "edit") && !trash && <CreateButton kind={kind} label={d.create} primary />}</header>
    <div className="tabs"><Link href={`/admin/content/${kind}`} aria-current={!trash ? "page" : undefined}>{d.all}</Link><Link href={`/admin/content/${kind}?view=trash`} aria-current={trash ? "page" : undefined}>{d.trash}</Link></div>
    <ItemList key={String(trash)} rows={rows} sortable={kind !== "article" && !trash} trash={trash} canEdit={may(staff, "edit")} isAdmin={may(staff, "admin")} /></>;
}
