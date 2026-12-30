import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang, LANGS, LOCALES } from "@/config/languages";
import { parseRoute } from "@/config/routes";
import { resolve, Shell } from "@/components/site/views";
import { publishedRepo } from "@/server/content";

export const revalidate = 60;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ lang: string; path?: string[] }> };
async function load({ params }: Props) {
  const { lang, path = [] } = await params;
  if (!isLang(lang)) return null;
  const route = parseRoute(lang, path.map(decodeURIComponent));
  const page = route && (await resolve(lang, route, publishedRepo));
  return page ? { lang, route, page } : null;
}
export async function generateMetadata(p: Props): Promise<Metadata> {
  const r = await load(p);
  if (!r) return { robots: { index: false } };
  const { lang, page } = r;
  const s = await publishedRepo.settings();
  const share = page.image ?? (s.shareImage ? (await publishedRepo.media()).get(s.shareImage) : undefined);
  const image = share ? { url: share.src, alt: share.alt[lang] } : { url: "/brand/og.png", width: 1200, height: 630 };
  return {
    title: page.title.includes("Müberra") ? page.title : `${page.title} | Müberra Nutrition`,
    description: page.description,
    alternates: { canonical: page.alternates[lang], languages: { ...page.alternates, "x-default": page.alternates.tr ?? page.alternates.en } },
    openGraph: { title: page.title, description: page.description, siteName: "Müberra Nutrition", locale: LOCALES[lang].replace("-", "_"), alternateLocale: LANGS.filter((l) => l !== lang && page.alternates[l]).map((l) => LOCALES[l].replace("-", "_")), url: page.alternates[lang], images: [image], ...(page.type === "article" ? { type: "article", publishedTime: page.publishedAt } : { type: "website" }) },
    twitter: { card: "summary_large_image" },
    robots: s.indexable ? undefined : { index: false, follow: false },
  };
}
export default async function Page(p: Props) {
  const r = await load(p);
  if (!r) notFound();
  const { lang, route, page } = r;
  const current = route.page === "service" ? "services" : route.page === "article" || route.page === "topic" ? "journal" : route.page === "custom" ? undefined : route.page;
  return (
    <Shell lang={lang} repo={publishedRepo} alternates={page.alternates} current={current} hideCta={route.page === "contact"}>
      {page.body}
      {page.jsonLd.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": page.jsonLd }).replace(/</g, "\\u003c") }} />}
    </Shell>
  );
}
