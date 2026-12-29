import Link from "next/link";
import { notFound } from "next/navigation";
import { RequestActions } from "@/components/admin/forms";
import { LANG_NAMES, LOCALES, type Lang } from "@/config/languages";
import { ui } from "@/server/admin-data";
import { requirePage } from "@/server/auth";
import { UUID } from "@/server/sanitize";
export default async function P({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; if (!UUID.test(id)) notFound(); const [{ db }, { d, lang }] = await Promise.all([requirePage("admin"), ui()]);
  const { data: r } = await db.from("contact_requests").select("*").eq("id", id).maybeSingle(); if (!r) notFound();
  return <><header className="page-h"><div><Link className="back" href="/admin/requests">{d.back}: {d.requests}</Link><h1>{r.name}</h1></div></header>
    <section className="panel"><dl className="facts"><dt>{d.email}</dt><dd><a href={`mailto:${r.email}`}>{r.email}</a></dd>{r.phone && <><dt>{d.phone}</dt><dd><a href={`tel:${r.phone.replace(/[^+\d]/g, "")}`}>{r.phone}</a></dd></>}<dt>{d.prefLang}</dt><dd>{LANG_NAMES[r.lang as Lang]}</dd>{r.service && <><dt>{d.service}</dt><dd>{r.service}</dd></>}<dt>{d.received}</dt><dd>{new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Berlin" }).format(new Date(r.created_at))}</dd></dl><h2>{d.message}</h2><p className="msg" lang={r.lang}>{r.message}</p></section>
    <RequestActions id={r.id} status={r.status} email={r.email} subject="Müberra Nutrition" /></>;
}
