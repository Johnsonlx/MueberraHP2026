import Link from "next/link";
import { CreateButton, ItemList, type Row } from "@/components/admin/lists";
import { fieldsFor, langState } from "@/config/content";
import { LANGS, LOCALES } from "@/config/languages";
import { listItems, STATUS_KEY, statusOf, titleOf, ui } from "@/server/admin-data";
import { may, requirePage } from "@/server/auth";
export default async function P({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const [{ staff, db }, { d, lang }, sp] = await Promise.all([requirePage(), ui(), searchParams]); const f = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium", timeZone: "Europe/Berlin" });
  const trash = sp.view === "trash"; const edit = may(staff, "edit");
  const order = ["home", "about", "services", "journal", "faq", "contact", "global", "imprint", "privacy", "terms"]; const pos = (k: string | null) => { const n = order.indexOf(k ?? ""); return n < 0 ? 99 : n; };
  const rows: Row[] = (await listItems(db, "page", trash)).sort((a, b) => pos(a.key) - pos(b.key) || a.sort - b.sort).map((i) => ({ id: i.id, title: titleOf(i, lang), status: statusOf(i), statusLabel: d[STATUS_KEY[statusOf(i)]], langs: Object.fromEntries(LANGS.map((l) => [l, langState(fieldsFor("page", i.key), i.data, l)])) as Row["langs"], changed: f.format(new Date(i.updated_at)) }));
  return <><header className="page-h"><div><h1>{d.pages}</h1><p className="muted">{d.pagesHelp}</p></div>{edit && !trash && <CreateButton kind="page" label={d.newPage} primary />}</header>
    <div className="tabs"><Link href="/admin/pages" aria-current={!trash ? "page" : undefined}>{d.all}</Link><Link href="/admin/pages?view=trash" aria-current={trash ? "page" : undefined}>{d.trash}</Link></div>
    <ItemList key={String(trash)} rows={rows} sortable={false} trash={trash} canEdit={edit} isAdmin={false} /></>;
}
