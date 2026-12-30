/** Zeigt die Seite mit dem aktuellen Stand aus Supabase, wenn sich seit dem Erzeugen der Dateien etwas geändert hat. */
import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import SiteNotFound from "@/app/(site)/[lang]/not-found";
import { resolve, Shell } from "@/components/site/views";
import type { Kind } from "@/config/content";
import { isLang } from "@/config/languages";
import { parseRoute, type PageKey } from "@/config/routes";
import type { PublicSettings } from "@/config/settings";
import { toMedia, type MediaRow } from "@/lib/media";
import type { Item, Repo } from "@/server/content";
import { nav } from "./runtime";
import { changed } from "./shims/next";

const get = async <T,>(q: string): Promise<T> => { const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${q}`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! } }); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
type Row = { item_id: string; kind: Kind; key: string | null; sort: number; data: Item["data"]; publish_at: string; updated_at: string };
async function load(): Promise<Repo> {
  const [rows, media, set] = await Promise.all([get<Row[]>("content_published?select=item_id,kind,key,sort,data,publish_at,updated_at&order=sort"), get<MediaRow[]>("media?select=id,path,widths,width,height,alt"), get<{ data: PublicSettings }[]>("settings?select=data&key=eq.public")]);
  const items = rows.map((r): Item => ({ id: r.item_id, kind: r.kind, key: r.key, sort: r.sort, data: r.data, publishedAt: r.publish_at, updatedAt: r.updated_at }));
  const m = new Map(media.map((x) => [x.id, toMedia(x)]));
  return { list: async (k) => { const l = items.filter((i) => i.kind === k); return k === "article" ? l.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)) : l; }, page: async (k) => items.find((i) => i.kind === "page" && i.key === k) ?? null, media: async () => m, settings: async () => set[0]?.data ?? {} };
}
let root: Root | null = null; let repo: Repo;
async function show(scroll: boolean) {
  const s = location.pathname.split("/").filter(Boolean).map(decodeURIComponent); const lang = isLang(s[0]) ? s[0] : "tr";
  nav.path = isLang(s[0]) ? location.pathname : "/tr"; const route = parseRoute(lang, s.slice(1)); const page = route && (await resolve(lang, route, repo));
  const cur = !route ? undefined : route.page === "service" ? "services" : route.page === "article" || route.page === "topic" ? "journal" : route.page === "custom" ? undefined : route.page;
  const node: ReactNode = page ? await Shell({ lang, repo, alternates: page.alternates, current: cur as PageKey, hideCta: cur === "contact", children: page.body }) : <SiteNotFound />;
  document.documentElement.lang = lang;
  if (page) { document.title = page.title.includes("Müberra") ? page.title : `${page.title} | Müberra Nutrition`; document.querySelector('meta[name="description"]')?.setAttribute("content", page.description); }
  if (root) flushSync(() => root!.render(node));
  else { const box = document.createElement("div"); root = createRoot(box); flushSync(() => root!.render(node)); const y = scrollY; document.body.replaceChildren(box); scrollTo(0, y); }
  changed(); if (scroll) scrollTo(0, 0);
}
export async function start() {
  repo = await load();
  if (!(await repo.page("home"))) throw new Error("leer"); // Datenbank noch nicht befüllt: vorhandene Seiten stehen lassen
  nav.go = (u) => { history.pushState(null, "", u); void show(true); }; nav.refresh = () => void show(false);
  addEventListener("popstate", () => void show(false));
  await show(false);
}
