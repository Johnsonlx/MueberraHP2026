/**
 * Fassung für Cloudflare Pages: node statisch/build.mjs <Ordner> <Website-Adresse> <Supabase-Adresse> <öffentlicher Schlüssel> <Datenbank für Erstinhalte>
 * Voraussetzung: lokale Entwicklungsdatenbank mit Erstinhalten; die Website läuft mit NEXT_PUBLIC_SITE_URL=<Website-Adresse>.
 */
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { build } from "esbuild";
const [OUT, SITE, SUPA, KEY, DB] = process.argv.slice(2); const R = path.resolve(import.meta.dirname, ".."); const LOCAL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://127.0.0.1:54321";
const sql = (q) => JSON.parse(execFileSync("psql", [DB, "-tAc", `select coalesce(json_agg(x),'[]') from (${q}) x`], { maxBuffer: 1e8, env: { ...process.env, PGTZ: "UTC" } }).toString());
// Mit NUR_PROGRAMM=1 bleiben die erzeugten Seiten und ihre Prüfsumme stehen; nur Dashboard, Live-Ansicht und Stile werden erneuert.
const ONLY = process.env.NUR_PROGRAMM === "1";
const stamp = ONLY ? fs.readFileSync(path.join(OUT, "live/boot.js"), "utf8").match(/"([0-9a-f]{32})"/)[1] : sql("select public.site_version() v")[0].v;
if (ONLY) for (const d of ["admin", "live"]) for (const f of fs.readdirSync(path.join(OUT, d))) if (f.endsWith(".js")) fs.rmSync(path.join(OUT, d, f));
if (!ONLY) execFileSync("node", [path.join(R, "scripts/export-static.mjs"), SITE, OUT, "live"], { stdio: "inherit" });
const shim = (n) => ({ path: path.join(R, "statisch/shims", n) });
const plugin = (live) => ({ name: "shims", setup(b) { b.onResolve({ filter: /.*/ }, ({ path: p, importer: i }) => {
  if (/^(@\/server|\.)\/supabase$/.test(p)) return shim(live ? "supabase-none.ts" : "supabase.ts"); if (/^(@\/server|\.)\/env$/.test(p)) return shim("env.ts"); if (p === "@/server/images") return shim("images.ts"); if (p === "@/actions/contact") return shim("contact.ts"); if (/^next\//.test(p)) return shim("next.tsx"); if (p === "node:crypto") return shim("crypto.ts"); if (p === "server-only" || p === "@/server/mail") return shim("empty.ts");
  if (p.startsWith("@/")) for (const e of [".ts", ".tsx"]) { const f = path.join(R, "src", p.slice(2) + e); if (fs.existsSync(f)) return { path: f }; } }); } });
const env = { NODE_ENV: "production", NEXT_PUBLIC_STATIC: "1", NEXT_PUBLIC_SITE_URL: SITE, NEXT_PUBLIC_SUPABASE_URL: SUPA, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: KEY, SITE_STAMP: stamp };
const opt = (live) => ({ bundle: true, splitting: true, format: "esm", target: "es2022", jsx: "automatic", minify: true, plugins: [plugin(live)], define: { ...Object.fromEntries(Object.entries(env).map(([k, v]) => [`process.env.${k}`, JSON.stringify(v)])) }, logLevel: "warning", legalComments: "linked" });
await build({ ...opt(false), entryPoints: { app: path.join(R, "statisch/admin.tsx") }, outdir: path.join(OUT, "admin") });
await build({ ...opt(true), entryPoints: { boot: path.join(R, "statisch/boot.ts") }, outdir: path.join(OUT, "live") });
for (const f of ["webp_enc.wasm", "webp_enc_simd.wasm"]) fs.copyFileSync(path.join(R, "node_modules/@jsquash/webp/codec/enc", f), path.join(OUT, "admin", f));
fs.copyFileSync(path.join(R, "statisch/early.js"), path.join(OUT, "live/early.js"));
const css = (...n) => n.map((x) => fs.readFileSync(path.join(R, "src/styles", `${x}.css`), "utf8")).join("\n");
fs.writeFileSync(path.join(OUT, "admin/base.css"), css("fonts", "tokens")); fs.writeFileSync(path.join(OUT, "admin/site.css"), css("site")); fs.writeFileSync(path.join(OUT, "admin/admin.css"), css("admin"));
if (!ONLY) fs.appendFileSync(path.join(OUT, "site.css"), "\nhtml.warten body{visibility:hidden}");
execFileSync("npx", ["tsx", "statisch/extra.ts", path.join(OUT, "admin/seed2")], { stdio: "inherit", cwd: R });
const head = (t, x) => `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t}</title><link rel="icon" href="/brand/icon.svg"><link rel="apple-touch-icon" href="/brand/apple-touch-icon.png">${x}</head>`;
fs.writeFileSync(path.join(OUT, "admin/index.html"), `${head("Müberra Nutrition: Panel", '<meta name="google" content="notranslate"><link rel="stylesheet" href="/admin/base.css"><link rel="stylesheet" id="css-site" media="not all" href="/admin/site.css"><link rel="stylesheet" id="css-admin" href="/admin/admin.css">').replace("<html ", '<html translate="no" class="notranslate" ')}<body><div id="app"></div><noscript>JavaScript</noscript><script type="module" src="/admin/app.js"></script></body></html>\n`);
fs.writeFileSync(path.join(OUT, "404.html"), `${head("Müberra Nutrition", '<link rel="stylesheet" href="/site.css">')}<body data-fehlt><main class="lost wrap"><h1>Müberra Nutrition</h1><p><a href="/tr/" lang="tr">Türkçe</a>, <a href="/en/" lang="en">English</a>, <a href="/de/" lang="de">Deutsch</a></p></main><script src="/live/boot.js" type="module"></script></body></html>\n`);
// boot.js nutzt import(): als Modul laden
for (const f of fs.readdirSync(OUT, { recursive: true })) if (String(f).endsWith("index.html")) { const p = path.join(OUT, String(f)); const s = fs.readFileSync(p, "utf8"); fs.writeFileSync(p, s.replace('<script src="/live/boot.js" defer>', '<script src="/live/boot.js" type="module">')); }
// Erstinhalte für den Import im Dashboard
if (!ONLY) {
const S = path.join(OUT, "admin/seed"); fs.mkdirSync(S, { recursive: true });
const media = sql("select id,path,widths,width,height,filename,folder,alt,bytes from media");
for (const m of media) for (const w of m.widths) fs.writeFileSync(path.join(S, `${m.path}-${w}.webp`), Buffer.from(await (await fetch(`${LOCAL}/storage/v1/object/public/media/${m.path}/${w}.webp`)).arrayBuffer()));
fs.writeFileSync(path.join(S, "seed.json"), JSON.stringify({ media, items: sql("select id,kind,key,sort,visible,data from content_items where deleted_at is null order by kind,sort"), published: sql("select item_id,key,data,publish_at from content_published"), settings: sql("select data from settings where key='public'")[0].data }));
}
const csp = ["default-src 'self'", "script-src 'self' 'wasm-unsafe-eval'", "style-src 'self' 'unsafe-inline'", `img-src 'self' blob: data: ${SUPA}`, `connect-src 'self' ${SUPA}`, "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"].join("; ");
fs.writeFileSync(path.join(OUT, "_headers"), `/*\n  Content-Security-Policy: ${csp}\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n  Strict-Transport-Security: max-age=31536000\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/admin/*\n  X-Robots-Tag: noindex, nofollow\n`);
console.log(`Prüfsumme ${stamp}; admin ${Math.round(fs.statSync(path.join(OUT, "admin/app.js")).size / 1024)} KB`);
