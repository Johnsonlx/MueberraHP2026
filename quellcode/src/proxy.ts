import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LANGS } from "@/config/languages";
import { SUPABASE_KEY, SUPABASE_URL } from "@/server/env";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith("/admin")) {
    // Adressen ohne Sprachkürzel führen auf die türkische Fassung (dort ggf. eine verständliche 404-Seite).
    if (!LANGS.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return NextResponse.redirect(new URL(`/tr${pathname}`, req.url));
    return NextResponse.next();
  }
  // Adminbereich: Sitzung erneuern, Unangemeldete abweisen, strenge Content-Security-Policy mit Nonce.
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV !== "production";
  const csp = [`default-src 'self'`, `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' blob: data: ${SUPABASE_URL}`, `connect-src 'self'${dev ? " ws:" : ""}`, `frame-ancestors 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`].join("; ");
  const headers = new Headers(req.headers);
  headers.set("x-nonce", nonce); headers.set("Content-Security-Policy", csp);
  let res = NextResponse.next({ request: { headers } });
  const db = createServerClient(SUPABASE_URL, SUPABASE_KEY, { cookies: {
    getAll: () => req.cookies.getAll(),
    setAll: (all) => {
      all.forEach(({ name, value }) => req.cookies.set(name, value));
      headers.set("cookie", req.cookies.toString());
      res = NextResponse.next({ request: { headers } });
      all.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
    },
  } });
  const { data } = await db.auth.getUser();
  const open = pathname === "/admin/login" || pathname === "/admin/welcome";
  if (!data.user && !open) res = NextResponse.redirect(new URL("/admin/login", req.url));
  res.headers.set("Content-Security-Policy", csp);
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
export const config = { matcher: ["/((?!_next/|api/|brand/|fonts/|robots.txt|sitemap.xml|favicon.ico|$).+)"] };
