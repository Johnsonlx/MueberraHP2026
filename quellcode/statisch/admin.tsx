/** Dashboard als reine Browseranwendung. Anmeldung und Rechte kommen aus Supabase (Row Level Security). */
import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import Activity from "@/app/(admin)/admin/(app)/activity/page";
import Account from "@/app/(admin)/admin/(app)/account/page";
import Content from "@/app/(admin)/admin/(app)/content/[kind]/page";
import Edit from "@/app/(admin)/admin/(app)/edit/[id]/page";
import Help from "@/app/(admin)/admin/(app)/help/page";
import AppLayout from "@/app/(admin)/admin/(app)/layout";
import MediaPage from "@/app/(admin)/admin/(app)/media/page";
import Dashboard from "@/app/(admin)/admin/(app)/page";
import Pages from "@/app/(admin)/admin/(app)/pages/page";
import Requests from "@/app/(admin)/admin/(app)/requests/page";
import RequestPage from "@/app/(admin)/admin/(app)/requests/[id]/page";
import Settings from "@/app/(admin)/admin/(app)/settings/page";
import Users from "@/app/(admin)/admin/(app)/users/page";
import AuthLayout from "@/app/(admin)/admin/(auth)/layout";
import Login from "@/app/(admin)/admin/(auth)/login/page";
import { KitProvider, useKit } from "@/components/admin/kit";
import { resolve, Shell } from "@/components/site/views";
import { isCustom } from "@/config/content";
import { isLang } from "@/config/languages";
import type { PageKey, Route } from "@/config/routes";
import { t } from "@/i18n/site";
import { ui } from "@/server/admin-data";
import { currentStaff } from "@/server/auth";
import { previewRepo } from "@/server/content";
import { nav } from "./runtime";
import { needsExtra, needsImport, runImport } from "./import";
import { translator, TranslateError } from "@/lib/translate";
import { userClient } from "@/server/supabase";
import { changed, Halt } from "./shims/next";

if (window.top !== window.self) document.documentElement.innerHTML = "";
(globalThis as unknown as { Buffer: unknown }).Buffer = { from: (x: unknown) => x };
const $ = (id: string) => document.getElementById(id)!; let root: Root | null = null; let ticket = 0; const P = (o: object) => Promise.resolve(o) as never;

translator.run = async (from, to, items) => {
  const { data } = await (await userClient()).auth.getSession();
  const r = await fetch("/api/translate", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token ?? ""}` }, body: JSON.stringify({ from, to, items }) });
  const b = await r.json().catch(() => null);
  if (!r.ok || !Array.isArray(b?.items) || b.items.length !== items.length) throw new TranslateError(b?.error === "limit" ? "eTranslateLimit" : "eTranslate");
  return b.items;
};

function ImportPanel({ extra }: { extra?: boolean }) {
  const { d, toast } = useKit(); const [step, setStep] = useState("");
  return <section className="panel warnbox"><h2>{extra ? d.extraTitle : d.importTitle}</h2><p>{extra ? d.extraText : d.importText}</p><p style={{ marginTop: 16 }}><button type="button" className="b primary" disabled={!!step} onClick={async () => { setStep("…"); try { await runImport(setStep, extra ? "/admin/seed2" : "/admin/seed"); toast(d.importDone); nav.refresh(); } catch (e) { console.error(e); toast(`${d.eServer} (${e instanceof Error ? e.message : ""})`, true); } setStep(""); }}>{step || (extra ? d.extraGo : d.importGo)}</button></p></section>;
}
async function view(full: string): Promise<[ReactNode, boolean, string]> {
  const [path, qs = ""] = full.split("?"); const s = path.split("/").filter(Boolean);
  if (s[1] === "preview") {
    if (!(await currentStaff())) throw new Halt("/admin/login"); const lang = isLang(s[3]) ? s[3] : "tr"; const p = await previewRepo(s[2]); if (!p) throw new Halt(); const { item: i, repo } = p; const slug = String(i.data[lang]?.slug ?? "");
    const slugged = { service: "service", article: "article", category: "topic" } as Record<string, "service" | "article" | "topic">;
    const route: Route | null = isCustom(i.key) ? (slug ? { page: "custom", slug } : null) : i.kind === "page" ? { page: i.key === "global" ? "home" : (i.key as PageKey) } : slugged[i.kind] ? (slug ? { page: slugged[i.kind], slug } : null) : i.kind.startsWith("faq") ? { page: "faq" } : { page: "home" };
    const r = route && (await resolve(lang, route, repo)); const alternates = { tr: `/admin/preview/${i.id}/tr`, en: `/admin/preview/${i.id}/en`, de: `/admin/preview/${i.id}/de` };
    return [await Shell({ lang, repo, alternates, hideCta: route?.page === "contact", children: r ? r.body : <section className="lost wrap"><h1>{t(lang).draftMissing}</h1></section> }), false, lang];
  }
  const { lang, d } = await ui(); const sp = P(Object.fromEntries(new URLSearchParams(qs))); const kit = (n: ReactNode) => <KitProvider d={d} lang={lang}>{n}</KitProvider>;
  if (s[1] === "login") return [kit(AuthLayout({ children: await Login({ searchParams: sp }) })), true, lang];
  const pages: Record<string, () => Promise<ReactNode>> = { "": Dashboard, pages: () => Pages({ searchParams: sp }), media: MediaPage, settings: Settings, users: Users, activity: Activity, account: Account, help: Help, requests: () => (s[2] ? RequestPage({ params: P({ id: s[2] }) }) : Requests({ searchParams: sp })), content: () => Content({ params: P({ kind: s[2] }), searchParams: sp }), edit: () => Edit({ params: P({ id: s[2] }), searchParams: sp }) };
  const page = pages[s[1] ?? ""]; if (!page) throw new Halt(); let el = await page();
  if (!s[1]) { const me = await currentStaff(); if (me?.staff.role === "admin") { const first = await needsImport(); if (first || (await needsExtra())) el = <><ImportPanel extra={!first} />{el}</>; } }
  return [kit(await AppLayout({ children: <div key={full}>{el}</div> })), true, lang];
}
async function show(scroll: boolean) {
  const n = ++ticket; nav.rendering = true; let v: Awaited<ReturnType<typeof view>>;
  try { v = await view(nav.path); } catch (e) { if (n !== ticket) return; nav.rendering = false; if (e instanceof Halt) return nav.go(e.to ?? "/admin"); console.error(e); $("app").textContent = "Bağlantı kurulamadı. / No connection. / Keine Verbindung zu Supabase."; root = null; return; }
  if (n !== ticket) return; nav.rendering = false;
  const [node, admin, lang] = v; ($("css-site") as HTMLLinkElement).media = admin ? "not all" : "all"; ($("css-admin") as HTMLLinkElement).media = admin ? "all" : "not all"; document.documentElement.lang = lang;
  if (!root) { $("app").textContent = ""; root = createRoot($("app")); } flushSync(() => root!.render(node)); changed(); if (scroll) scrollTo(0, 0);
}
// Adressen im Dashboard: /admin/#edit/ID
const toHash = (p: string) => `#${p.replace(/^\/admin\/?/, "")}`; const fromHash = () => `/admin/${decodeURIComponent(location.hash.slice(1))}`.replace(/\/$/, "");
nav.go = (p) => { if (!p.startsWith("/admin")) { location.href = p; return; } nav.path = p; if (location.hash !== toHash(p)) history.pushState(null, "", toHash(p)); void show(true); };
nav.refresh = () => void show(false); nav.unmount = () => { flushSync(() => root?.unmount()); root = null; };
addEventListener("popstate", () => { nav.path = fromHash(); void show(true); });
const open = window.open.bind(window); // Die Vorschau öffnet sich in einem neuen Tab
window.open = ((u?: string, t_?: string) => { const w = open(u, t_); return w && { location: { set href(x: string) { w.location.href = x.startsWith("/admin") ? `${location.origin}/admin/${toHash(x)}` : x; } }, close: () => w.close() }; }) as typeof window.open;
document.addEventListener("submit", (e) => { const f = e.target as HTMLFormElement; if (f.classList.contains("filters")) { e.preventDefault(); nav.go(`/admin/requests?${new URLSearchParams(new FormData(f) as unknown as Record<string, string>)}`); } });
nav.path = fromHash(); void show(true);
