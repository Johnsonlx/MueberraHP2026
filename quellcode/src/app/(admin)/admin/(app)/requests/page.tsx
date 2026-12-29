import Link from "next/link";
import { LANG_NAMES, LOCALES, type Lang } from "@/config/languages";
import { ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
const S = { new: "rNew", open: "rOpen", done: "rDone", archived: "rArchived" } as const;
const day = /^\d{4}-\d{2}-\d{2}$/;
export default async function P({ searchParams }: { searchParams: Promise<{ status?: string; from?: string; to?: string }> }) {
  const [{ db }, { d, lang }, sp] = await Promise.all([requirePage("admin"), ui(), searchParams]);
  let q = db.from("contact_requests").select("id,name,lang,service,status,created_at").order("created_at", { ascending: false }).limit(300);
  const st = sp.status && sp.status in S ? (sp.status as keyof typeof S) : null; q = st ? q.eq("status", st) : q.neq("status", "archived");
  if (day.test(sp.from ?? "")) q = q.gte("created_at", `${sp.from}T00:00:00`);
  if (day.test(sp.to ?? "")) q = q.lte("created_at", `${sp.to}T23:59:59.999`);
  const [{ data }, { data: priv }] = await Promise.all([q, db.from("settings").select("data").eq("key", "private").maybeSingle()]);
  const f = new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });
  return <><header className="page-h"><div><h1>{d.requests}</h1><p className="muted">{d.retention.replace("{n}", String(priv?.data?.retentionMonths ?? 6))}</p></div></header>
    <form className="filters"><label className="field"><span>{d.status}</span><select name="status" defaultValue={sp.status ?? ""}><option value="">{d.all}</option>{Object.entries(S).map(([k, v]) => <option key={k} value={k}>{d[v]}</option>)}</select></label><label className="field"><span>{d.from}</span><input type="date" name="from" defaultValue={sp.from} /></label><label className="field"><span>{d.to}</span><input type="date" name="to" defaultValue={sp.to} /></label><button className="b">{d.filter}</button></form>
    {data?.length ? <ul className="list">{data.map((r) => <li key={r.id}><Link href={`/admin/requests/${r.id}`}>{r.name}</Link><span>{r.service || "…"}</span><span className="muted">{LANG_NAMES[r.lang as Lang]}</span><span className="tag" data-s={r.status === "new" ? "changed" : r.status === "done" ? "live" : "draft"}>{d[S[r.status as keyof typeof S]]}</span><time className="muted">{f.format(new Date(r.created_at))}</time></li>)}</ul> : <p className="panel muted">{d.noRequests}</p>}</>;
}
