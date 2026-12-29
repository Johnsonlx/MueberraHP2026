import { ItemList, type Row } from "@/components/admin/lists";
import { fieldsFor, langState } from "@/config/content";
import { LANGS, LOCALES } from "@/config/languages";
import { listItems, STATUS_KEY, statusOf, titleOf, ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
export default async function P() {
  const [{ db }, { d, lang }] = await Promise.all([requirePage(), ui()]); const f = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium", timeZone: "Europe/Berlin" });
  const order = ["home", "about", "services", "journal", "faq", "contact", "global", "imprint", "privacy", "terms"];
  const rows: Row[] = (await listItems(db, "page")).sort((a, b) => order.indexOf(a.key!) - order.indexOf(b.key!)).map((i) => ({ id: i.id, title: titleOf(i, lang), status: statusOf(i), statusLabel: d[STATUS_KEY[statusOf(i)]], langs: Object.fromEntries(LANGS.map((l) => [l, langState(fieldsFor("page", i.key), i.data, l)])) as Row["langs"], changed: f.format(new Date(i.updated_at)) }));
  return <><header className="page-h"><h1>{d.pages}</h1></header><ItemList rows={rows} sortable={false} trash={false} canEdit={false} isAdmin={false} /></>;
}
