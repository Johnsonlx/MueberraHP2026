import type { MetadataRoute } from "next";
import { publishedRepo } from "@/server/content";
import { SITE_URL } from "@/server/env";
export const dynamic = "force-dynamic";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await publishedRepo.settings();
  // Solange nicht freigegeben, sorgt "noindex" im Seitenkopf dafür, dass nichts gelistet wird.
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }, sitemap: s.indexable ? `${SITE_URL}/sitemap.xml` : undefined };
}
