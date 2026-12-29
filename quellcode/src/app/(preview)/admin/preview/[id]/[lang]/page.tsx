import { notFound } from "next/navigation";
import { resolve, Shell } from "@/components/site/views";
import { isLang } from "@/config/languages";
import type { PageKey, Route } from "@/config/routes";
import { t } from "@/i18n/site";
import { requirePage } from "@/server/auth";
import { previewRepo } from "@/server/content";
import { UUID } from "@/server/sanitize";
export default async function P({ params }: { params: Promise<{ id: string; lang: string }> }) {
  const { id, lang } = await params; await requirePage(); if (!isLang(lang) || !UUID.test(id)) notFound();
  const p = await previewRepo(id); if (!p) notFound(); const { item, repo } = p; const slug = String(item.data[lang]?.slug ?? "");
  const route: Route = item.kind === "page" ? { page: item.key === "global" ? "home" : (item.key as PageKey) } : item.kind === "service" && slug ? { page: "service", slug } : item.kind === "article" && slug ? { page: "article", slug } : item.kind === "category" && slug ? { page: "topic", slug } : item.kind === "faq" || item.kind === "faq_category" ? { page: "faq" } : { page: "home" };
  const r = ["service", "article", "category"].includes(item.kind) && !slug ? null : await resolve(lang, route, repo);
  const alternates = { tr: `/admin/preview/${id}/tr`, en: `/admin/preview/${id}/en`, de: `/admin/preview/${id}/de` };
  return <html lang={lang}><body><Shell lang={lang} repo={repo} alternates={alternates} hideCta={route.page === "contact"}>{r ? r.body : <section className="lost wrap"><h1>{t(lang).draftMissing}</h1></section>}</Shell></body></html>;
}
