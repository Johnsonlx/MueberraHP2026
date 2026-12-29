import "@/styles/fonts.css";
import "@/styles/tokens.css";
import "@/styles/site.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { isLang } from "@/config/languages";
import { publishedRepo } from "@/server/content";
import { SITE_URL } from "@/server/env";

export const viewport: Viewport = { themeColor: "#CFE3C4" };
export async function generateMetadata(): Promise<Metadata> {
  const s = await publishedRepo.settings();
  const icon = s.favicon ? (await publishedRepo.media()).get(s.favicon)?.src : undefined;
  return { metadataBase: new URL(SITE_URL), icons: { icon: icon ?? "/brand/icon.svg", apple: "/brand/apple-touch-icon.png" } };
}
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  for (const f of ["chonburi-latin", "chonburi-latin-ext", "hanken-latin"]) preload(`/fonts/${f}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return <html lang={lang}><body>{children}</body></html>;
}
