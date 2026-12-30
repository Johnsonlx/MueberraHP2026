"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { logout } from "@/actions/admin";
import { Wordmark } from "@/components/site/brand";
import { LangSelect } from "./auth-forms";
import { useKit } from "./kit";
export function Sidebar({ groups, user }: { groups: { title: string; links: { href: string; label: string; badge?: number }[] }[]; user: string }) {
  const { d, lang } = useKit(); const path = usePathname(); const box = useRef<HTMLDetailsElement>(null);
  useEffect(() => { box.current?.removeAttribute("open"); }, [path]);
  const body = <><nav aria-label={d.menu}>{groups.map((g) => <div key={g.title}><h2>{g.title}</h2>{g.links.map((l) => <Link key={l.href} href={l.href} aria-current={(path === l.href || (l.href !== "/admin" && path.startsWith(`${l.href}/`))) ? "page" : undefined}>{l.label}{!!l.badge && <b>{l.badge}</b>}</Link>)}</div>)}</nav>
    <div className="side-foot"><a href={`/${lang}`} target="_blank">{d.openSite}</a><Link href="/admin/account">{d.account} ({user})</Link><LangSelect /><form action={logout}><button className="link">{d.logout}</button></form></div></>;
  return <><aside className="side"><Link href="/admin" className="side-brand" aria-label="Müberra Nutrition"><Wordmark /></Link>{body}</aside><details className="side-m" ref={box}><summary><Wordmark /><span>{d.menu}</span></summary>{body}</details></>;
}
