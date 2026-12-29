/**
 * Statische Fassung für GitHub Pages: ruft die laufende Anwendung seitenweise ab und schreibt fertige HTML-Dateien.
 * Ohne Server gibt es dort weder Dashboard noch Kontaktformular; beides wird nicht vorgetäuscht.
 * Aufruf: NEXT_PUBLIC_SITE_URL=https://name.github.io/Repo beim Bauen setzen, `npm start`, dann
 *   node scripts/export-static.mjs https://name.github.io/Repo ausgabeordner
 */
import fs from "node:fs"; import path from "node:path";
const [SITE, OUT] = process.argv.slice(2); const SRC = "http://localhost:3000"; const BASE = new URL(SITE).pathname.replace(/\/$/, "");
const save = (f, d) => { const p = path.join(OUT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, d); };
const get = async (u) => { const r = await fetch(u.startsWith("http") ? u : SRC + u); if (!r.ok && !u.includes("yok")) throw new Error(`${u}: ${r.status}`); return r; };
const EMAIL = "mueberra@gmail.com";
const FORM = {"tr": ["Bana e-posta yazın.", "Kısaca ne aradığınızı anlatın. Lütfen ayrıntılı sağlık bilgilerinizi e-postayla göndermeyin; bunları görüşmede konuşuruz.", "E-posta yazın"], "en": ["Send me an email.", "Tell me briefly what you are looking for, in Turkish please. Please don’t send detailed health information by email; we can talk about it in our call.", "Write an email"], "de": ["Schreiben Sie mir eine E-Mail.", "Erzählen Sie kurz, wonach Sie suchen, bitte auf Türkisch. Schicken Sie keine ausführlichen Gesundheitsdaten per E-Mail; darüber sprechen wir persönlich.", "E-Mail schreiben"]};
const PRIV = {
  tr: ["", ["Sorumlu", "Müberra Gödren, Karşıyaka, İzmir, Türkiye mueberra@gmail.com"], ["Barındırma", "Bu site GitHub Pages üzerinde yayınlanır (GitHub, Inc., ABD). Siteyi açtığınızda GitHub, güvenlik amacıyla IP adresinizi işleyebilir. Ayrıntılar GitHub gizlilik bildiriminde yer alır."], ["Çerezler ve formlar", "Bu site çerez, izleme veya reklam aracı kullanmaz. Şu anda bu site üzerinden form gönderilemez. Yazı tipleri ve görseller sitenin kendisinden yüklenir."], ["E-posta", "Bana e-posta yazarsanız, gönderdiğiniz bilgiler yalnızca talebinizi yanıtlamak için kullanılır. Posta kutusu Google Gmail üzerindedir."]],
  en: ["", ["Controller", "Müberra Gödren, Karşıyaka, Izmir, Türkiye mueberra@gmail.com"], ["Hosting", "This site is hosted on GitHub Pages (GitHub, Inc., USA). When you open it, GitHub may process your IP address for security purposes. Details are in the GitHub privacy statement."], ["Cookies and forms", "This site uses no cookies, tracking or advertising tools. No form can be sent through this site at present. Fonts and images are loaded from the site itself."], ["Email", "If you email me, the details you send are used only to answer your request. The mailbox is hosted by Google Gmail."]],
  de: ["", ["Verantwortliche Stelle", "Müberra Gödren, Karşıyaka, Izmir, Türkei mueberra@gmail.com"], ["Hosting", "Diese Website liegt bei GitHub Pages (GitHub, Inc., USA). Beim Aufruf kann GitHub Ihre IP-Adresse zu Sicherheitszwecken verarbeiten. Einzelheiten stehen in der Datenschutzerklärung von GitHub."], ["Cookies und Formulare", "Diese Website setzt keine Cookies, kein Tracking und keine Werbedienste ein. Derzeit lässt sich über diese Website kein Formular absenden. Schriften und Bilder werden von der Website selbst geladen."], ["E-Mail", "Wenn Sie mir eine E-Mail schreiben, werden Ihre Angaben nur zur Beantwortung Ihrer Anfrage verwendet. Das Postfach liegt bei Google Gmail."]],
};
const PRIV_PATH = { tr: "/tr/gizlilik", en: "/en/privacy", de: "/de/datenschutz" };
const files = new Map(); // Medienadresse → Zieldatei
const asset = (u) => { if (!files.has(u)) { const m = u.match(/media\/([^/]+)\/(\d+)\.webp$/); files.set(u, m ? `bilder/${m[1].slice(0, 8)}-${m[2]}.webp` : u.replace(/^\//, "")); } return `${BASE}/${files.get(u)}`; };
const tips = {}; let cssName = "";
function transform(html, u) {
  const lang = u.slice(1, 3); let h = html.replace(/<script(?! type="application\/ld\+json")[\s\S]*?<\/script>/g, "").replace(/<template[\s\S]*?<\/template>/g, "").replace(/<link rel="(?:stylesheet|preload|preconnect|modulepreload)"[^>]*>/g, "");
  const media = /https?:\/\/[^"\s,]+\/storage\/v1\/object\/public\/media\/[^"\s,]+\.webp/g;
  h = h.replace(/(<meta (?:property="og:image"|name="twitter:image")[^>]*content=")([^"]+)"/g, (m, a, x) => (x.match(media) ? `${a}${new URL(SITE).origin}${asset(x)}"` : m)).replace(/("image":")(https?:[^"]+)"/g, (m, a, x) => (x.match(media) ? `${a}${new URL(SITE).origin}${asset(x)}"` : m)).replace(media, asset);
  h = h.replace(/(src|href)="(\/brand\/[^"]+)"/g, (_, a, x) => `${a}="${asset(x)}"`);
  h = h.replace(/href="(\/(?:tr|en|de)(?:\/[^"?#]*)?)(\?[^"]*)?"/g, (_, x) => `href="${BASE}${x}/"`);
  h = h.replace(new RegExp(`${SITE}/(tr|en|de)((?:/[^"<?#]*)?)(?=["<])`, "g"), (_, l, r) => `${SITE}/${l}${r}/`);
  h = h.replace(/<div><form [\s\S]*?<\/form><\/div>/, `<div class="form-done"><h2>${FORM[lang][0]}</h2><p>${FORM[lang][1]}</p><a class="btn" data-tone="defne" href="mailto:${EMAIL}?subject=${encodeURIComponent("Görüşme isteği")}">${FORM[lang][2]}</a><p>${EMAIL}</p></div>`);
  if (u === PRIV_PATH[lang]) { const [a, ...r] = PRIV[lang]; h = h.replace(/<div class="rich">[\s\S]*?<\/div>/, `<div class="rich">${a}${r.map(([t, x]) => `<h2>${t}</h2><p>${x}</p>`).join("")}</div>`); }
  return h.replace("</head>", `<link rel="preload" href="${BASE}/fonts/chonburi-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${BASE}/site.css"></head>`).replace("</body>", `<script src="${BASE}/site.js" defer></script></body>`);
}
const seen = new Set(); const queue = ["/tr", "/en", "/de"]; let css = "";
while (queue.length) {
  const u = queue.shift(); if (seen.has(u)) continue; seen.add(u); const h = await (await get(u)).text();
  if (!css) for (const [, c] of h.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) css += await (await get(c)).text();
  for (const [, l] of h.matchAll(/href="(\/(?:tr|en|de)(?:\/[^"?#]*)?)["?#]/g)) if (!seen.has(l)) queue.push(l);
  save(`${u.slice(1)}/index.html`, transform(h, u));
}
css = css.replace(/url\("?\/((?:fonts|brand)\/[^)"]+)"?\)/g, (_, f) => { files.set("/" + f, f); return `url(${f})`; }); save("site.css", css);
for (const f of ["brand/og.png", "brand/icon.svg", "brand/apple-touch-icon.png", "brand/kayisi-1.webp", "brand/kayisi-2.webp", "fonts/OFL-Chonburi.txt", "fonts/OFL-Hanken-Grotesk.txt"]) files.set("/" + f, f);
for (const [u, f] of files) save(f, Buffer.from(await (await get(u)).arrayBuffer()));
// Tipps stehen im Datenstrom der Seite; hier als Daten mitgeben
for (const l of ["tr", "en", "de"]) { const raw = (await (await get(`/${l}`)).text()).replace(/\\"/g, '"'); const m = raw.match(/"tips":(\[\{.*?\}\])/); if (!m) throw new Error("Tipps nicht gefunden"); tips[l] = JSON.parse(m[1]).map(({ title, text }) => ({ title, text })); }
save("site.js", `const T=${JSON.stringify(tips)};const l=document.documentElement.lang,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const m=$(".menu");if(m){$(".menu-open").onclick=()=>m.showModal();$(".menu-close").onclick=()=>m.close()}
const tb=$$(".tips-fruit button"),pick=i=>{tb.forEach((x,j)=>{x.setAttribute("aria-selected",i===j);x.tabIndex=i===j?0:-1});$(".tips-bowl h3").textContent=T[l][i].title;$(".tips-bowl p").textContent=T[l][i].text};
tb.forEach((b,i)=>{b.onclick=()=>pick(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=(i+d+tb.length)%tb.length;pick(n);tb[n].focus()}}});
const fq=$(".faq");if(fq){const s=fq.querySelector("input"),ch=[...fq.querySelectorAll(".chips button")],se=[...fq.querySelectorAll("section")],ct=fq.querySelector(".faq-count"),N={tr:"Bu aramaya uygun soru bulunamadı. Başka bir kelime deneyin.",en:"No question matches your search. Try another word.",de:"Keine Frage passt zu dieser Suche. Probieren Sie ein anderes Wort."};let c=0;const w=t=>t.toLocaleLowerCase(l).normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/ı/g,"i"),none=Object.assign(document.createElement("p"),{textContent:N[l],hidden:true});fq.querySelector(".faq-list").append(none);const r=()=>{let n=0;const q=w(s.value).split(/\\s+/);se.forEach((x,i)=>{let k=0;x.querySelectorAll("details").forEach(d=>{const t=w(d.textContent),o=(!c||c===i+1)&&q.every(y=>t.includes(y));d.hidden=!o;if(o){k++;n++}});x.hidden=!k});none.hidden=n>0;ct.textContent=ct.textContent.replace(/\\d+/,n)};s.oninput=r;ch.forEach((b,i)=>b.onclick=()=>{c=i;ch.forEach((x,j)=>x.setAttribute("aria-pressed",i===j));r()})}
const cp=$(".share button");if(cp){const L={tr:"Bağlantı kopyalandı",en:"Link copied",de:"Link kopiert"},o=cp.textContent;cp.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);cp.textContent=L[l];setTimeout(()=>cp.textContent=o,2500)}catch{prompt(o,location.href)}}}
`);
const shell = (body, head = "") => `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Müberra Nutrition</title><link rel="icon" href="${BASE}/brand/icon.svg"><link rel="stylesheet" href="${BASE}/site.css">${head}</head><body>${body}</body></html>`;
const pickLang = `<main class="lost wrap"><h1>Müberra Nutrition</h1><p><a href="${BASE}/tr/" lang="tr">Türkçe</a>, <a href="${BASE}/en/" lang="en">English</a>, <a href="${BASE}/de/" lang="de">Deutsch</a></p></main>`;
const toLang = `<script>location.replace("${BASE}/"+((navigator.languages||[]).map(x=>x.slice(0,2)).find(x=>["tr","en","de"].includes(x))||"tr")+"/")</script>`;
save("index.html", shell(pickLang, toLang)); save("404.html", shell(pickLang.replace("Müberra Nutrition</h1>", "404</h1>"))); save(".nojekyll", "");
console.log(`${seen.size} Seiten, ${files.size} Dateien`);
