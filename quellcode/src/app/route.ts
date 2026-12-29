import { NextResponse, type NextRequest } from "next/server";
import { isLang, type Lang } from "@/config/languages";
import { publishedRepo } from "@/server/content";
import { SITE_URL } from "@/server/env";
/** Einstieg ohne Sprache: Browsersprache, sonst die eingestellte Standardsprache (Türkisch). */
export async function GET(req: NextRequest) {
  const wanted = (req.headers.get("accept-language") ?? "").split(",").map((x) => { const [l, q] = x.trim().split(";q="); return { l: l.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 }; }).sort((a, b) => b.q - a.q).map((x) => x.l).find(isLang) as Lang | undefined;
  let lang: Lang = wanted ?? "tr";
  if (!wanted) { try { const s = await publishedRepo.settings(); if (isLang(s.defaultLang)) lang = s.defaultLang; } catch { /* Türkisch */ } }
  return NextResponse.redirect(`${SITE_URL}/${lang}`, { status: 307, headers: { Vary: "Accept-Language", "Cache-Control": "no-store" } });
}
