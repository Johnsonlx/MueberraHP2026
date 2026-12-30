import type { MetadataRoute } from "next";
import { isCustom } from "@/config/content";
import { LANGS, type Lang } from "@/config/languages";
import { href, SECTIONS, type PageKey } from "@/config/routes";
import { publishedRepo } from "@/server/content";
import { SITE_URL } from "@/server/env";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!(await publishedRepo.settings()).indexable) return [];
  const out: MetadataRoute.Sitemap = [];
  const add = (urls: Partial<Record<Lang, string>>, lastModified: string) => {
    const languages = Object.fromEntries(Object.entries(urls).map(([l, u]) => [l, SITE_URL + u]));
    for (const u of Object.values(urls)) out.push({ url: SITE_URL + u, lastModified, alternates: { languages } });
  };
  for (const p of await publishedRepo.list("page")) {
    if (p.key !== "home" && !(p.key! in SECTIONS)) continue;
    add(Object.fromEntries(LANGS.map((l) => [l, href(l, { page: p.key as PageKey })])), p.updatedAt);
  }
  for (const p of (await publishedRepo.list("page")).filter((x) => isCustom(x.key))) add(Object.fromEntries(LANGS.filter((l) => p.data[l]).map((l) => [l, href(l, { page: "custom", slug: String(p.data[l]!.slug) })])), p.updatedAt);
  for (const [kind, page] of [["service", "service"], ["article", "article"], ["category", "topic"]] as const)
    for (const i of await publishedRepo.list(kind)) add(Object.fromEntries(LANGS.filter((l) => i.data[l]).map((l) => [l, href(l, { page, slug: String(i.data[l]!.slug) })])), i.updatedAt);
  return out;
}
