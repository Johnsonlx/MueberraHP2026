import Link from "next/link";
import { CreateButton, TranslateAll } from "@/components/admin/lists";
import { fieldsFor, itemTitle, langState, type ItemData, type Kind } from "@/config/content";
import { LANGS, LANG_NAMES, LOCALES } from "@/config/languages";
import { SETTINGS } from "@/config/settings";
import { actionName, entityName, KIND_NAMES } from "@/i18n/admin";
import { listItems, STATUS_KEY, statusOf, titleOf, ui } from "@/server/admin-data";
import { may, requirePage } from "@/server/auth";
import { publishedRepo, str, values } from "@/server/content";
import { docText } from "@/config/content";

export default async function Dashboard() {
  const [{ staff, db }, { d, lang }] = await Promise.all([requirePage(), ui()]); const admin = may(staff, "admin"); const edit = may(staff, "edit");
  const [items, settings, log, req] = await Promise.all([listItems(db), publishedRepo.settings(), db.from("activity_log").select("id,action,entity,entity_id,created_at,profiles(name,email)").order("id", { ascending: false }).limit(8), admin ? db.from("contact_requests").select("id", { count: "exact", head: true }).eq("status", "new") : null]);
  const f = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Berlin" });
  const live = items.filter((i) => i.published_version !== null); const st = (i: (typeof items)[number], l: (typeof LANGS)[number]) => langState(fieldsFor(i.kind, i.key), i.data, l);
  const missing = live.flatMap((i) => { const m = LANGS.filter((l) => st(i, l) !== "complete"); return m.length ? [{ i, m }] : []; });
  const recent = [...items].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 6); const social = items.filter((i) => i.kind === "social").slice(0, 4);
  const page = (k: string) => items.find((i) => i.kind === "page" && i.key === k);
  const open: { href: string; label: string }[] = [
    ...SETTINGS.flatMap((s) => s.fields).filter((x) => x.open && !settings[x.name as keyof typeof settings]).map((x) => ({ href: "/admin/settings", label: x.label[lang] })),
    ...["imprint", "privacy"].map(page).filter((p) => p && LANGS.some((l) => docText(p.data[l]?.body).includes("["))).slice(0, 1).map((p) => ({ href: `/admin/edit/${p!.id}`, label: d.openLegal })),
    ...(page("about") && !str(values({ data: page("about")!.data } as never, "tr"), "qualifications") ? [{ href: `/admin/edit/${page("about")!.id}`, label: d.openQual }] : []),
    ...(page("about") && !page("about")!.data.shared?.portrait ? [{ href: `/admin/edit/${page("about")!.id}`, label: d.openPortrait }] : []),
  ];
  const Stat = ({ n, label, href }: { n: number; label: string; href: string }) => <Link href={href}><strong>{n}</strong><span>{label}</span></Link>;
  return (
    <><header className="page-h"><h1>{d.hello}{staff.name && `, ${staff.name.split(" ")[0]}`}</h1></header>
      <section className="stats"><Stat n={live.filter((i) => i.kind === "article").length} label={d.publishedArticles} href="/admin/content/article" /><Stat n={items.length - live.length} label={d.drafts} href="/admin/content/article" />{admin && <Stat n={req?.count ?? 0} label={d.newRequests} href="/admin/requests" />}<Stat n={items.filter((i) => i.kind === "faq").length} label={d.faqCount} href="/admin/content/faq" /></section>
      {edit && <section className="quick" aria-label={d.quick}><CreateButton kind="article" label={d.newArticle} primary /><CreateButton kind="faq" label={d.newFaq} /><CreateButton kind="social" label={d.newSocial} /><Link className="b" href="/admin/media">{d.uploadImage}</Link></section>}
      <div className="dash">
        {open.length > 0 && <section className="panel warnbox"><h2>{d.openPoints}</h2><ul className="dots-list">{open.map((o) => <li key={o.label}><Link href={o.href}>{o.label}</Link></li>)}</ul></section>}
        <section className="panel"><h2>{d.langStatus}</h2>{LANGS.map((l) => { const a = live.filter((i) => st(i, l) === "complete").length; return <div key={l} className="lbar"><span>{LANG_NAMES[l]}</span><progress max={live.length || 1} value={a} /><small>{d.langComplete.replace("{a}", String(a)).replace("{b}", String(live.length))}</small></div>; })}
          <h3>{d.missing}</h3>{missing.length ? <ul className="plain">{missing.slice(0, 8).map(({ i, m }) => <li key={i.id}><Link href={`/admin/edit/${i.id}?lang=${m[0]}`}>{titleOf(i, lang) || d.untitled}</Link><span className="muted">{m.map((x) => x.toUpperCase()).join(", ")}</span></li>)}</ul> : <p className="muted">{d.noneMissing}</p>}{edit && missing.length > 0 && <TranslateAll ids={missing.map((x) => x.i.id)} />}</section>
        <section className="panel"><h2>{d.recent}</h2><ul className="plain">{recent.map((i) => <li key={i.id}><Link href={edit ? `/admin/edit/${i.id}` : "/admin"}>{titleOf(i, lang) || d.untitled}</Link><span className="muted">{KIND_NAMES[i.kind][lang]}, {d[STATUS_KEY[statusOf(i)]]}</span></li>)}</ul></section>
        <section className="panel"><h2>{d.activity}</h2>{log.data?.length ? <ul className="plain">{log.data.map((a) => { const p = a.profiles as unknown as { name: string; email: string } | null; const it = items.find((i) => i.id === a.entity_id); return <li key={a.id}><span>{it ? itemTitle(it.kind as Kind, it.key, it.data as ItemData, lang) || d.untitled : entityName(a.entity, lang)}: {actionName(a.action, lang)}</span><span className="muted">{p?.name || p?.email || "System"}, {f.format(new Date(a.created_at))}</span></li>; })}</ul> : <p className="muted">{d.noRecent}</p>}</section>
        <section className="panel"><h2>{d.socialOverview}</h2>{social.length ? <ul className="plain">{social.map((i) => <li key={i.id}><Link href={`/admin/edit/${i.id}`}>{titleOf(i, lang) || d.untitled}</Link><span className="muted">{String(i.data.shared?.platform ?? "")} {d[STATUS_KEY[statusOf(i)]]}</span></li>)}</ul> : <p className="muted">{d.noSocial}</p>}</section>
      </div></>
  );
}
