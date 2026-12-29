import { LOCALES } from "@/config/languages";
import { actionName, entityName } from "@/i18n/admin";
import { listItems, titleOf, ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
export default async function P() {
  const [{ db }, { d, lang }] = await Promise.all([requirePage(), ui()]); const [{ data }, items] = await Promise.all([db.from("activity_log").select("id,action,entity,entity_id,created_at,profiles(name,email)").order("id", { ascending: false }).limit(200), listItems(db)]);
  const f = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });
  return <><header className="page-h"><h1>{d.activity}</h1></header><ul className="panel plain">{(data ?? []).map((a) => { const p = a.profiles as unknown as { name: string; email: string } | null; const it = items.find((i) => i.id === a.entity_id); return <li key={a.id}><span>{entityName(a.entity, lang)}{it && ` (${titleOf(it, lang) || d.untitled})`}: {actionName(a.action, lang)}</span><span className="muted">{p?.name || p?.email || "System"}, {f.format(new Date(a.created_at))}</span></li>; })}</ul></>;
}
