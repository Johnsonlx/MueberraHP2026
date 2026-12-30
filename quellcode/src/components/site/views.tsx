import Link from "next/link";
import type { ReactNode } from "react";
import { docText, isCustom } from "@/config/content";
import { LANGS, LANG_NAMES, LOCALES, type L10n, type Lang } from "@/config/languages";
import { href, type PageKey, type Route } from "@/config/routes";
import type { PublicSettings } from "@/config/settings";
import { t } from "@/i18n/site";
import type { Media } from "@/lib/media";
import { inLang, lines, str, values, type Item, type Repo } from "@/server/content";
import { SITE_URL } from "@/server/env";
import { Mark, U_PATH, Wordmark } from "./brand";
import { ContactForm, FaqBrowser, MobileMenu, ShareLinks, Tips } from "./islands";
import { Bowl, Picture, RichText } from "./ui";

interface Ctx { lang: Lang; repo: Repo; media: Map<string, Media>; settings: PublicSettings }
export interface Resolved { title: string; description: string; alternates: Partial<L10n>; image?: Media; type: "website" | "article"; body: ReactNode; jsonLd: object[]; publishedAt?: string }
const pic = (c: Ctx, id: unknown) => (typeof id === "string" ? c.media.get(id) : undefined);
const cut = (s: string, n = 158) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n))}…`);
const pair = (s: string) => s.split("|").map((x) => x.trim());
const allLangs = (page: PageKey): L10n => ({ tr: href("tr", { page }), en: href("en", { page }), de: href("de", { page }) });
const itemAlternates = (i: Item, page: "service" | "article" | "topic" | "custom"): Partial<L10n> =>
  Object.fromEntries(LANGS.filter((l) => i.data[l]?.slug).map((l) => [l, href(l, { page, slug: String(i.data[l]!.slug) })]));

export async function resolve(lang: Lang, route: Route, repo: Repo): Promise<Resolved | null> {
  const [media, settings] = await Promise.all([repo.media(), repo.settings()]);
  const c: Ctx = { lang, repo, media, settings };
  const bySlug = async (kind: "service" | "article" | "category", slug: string) => (await repo.list(kind)).find((i) => i.data[lang]?.slug === slug) ?? null;
  const seo = (i: Item, title: string, description: string) => { const v = values(i, lang); return { title: str(v, "seoTitle") || title, description: str(v, "seoDescription") || cut(description) }; };

  if (route.page === "service") {
    const i = await bySlug("service", route.slug);
    if (!i) return null;
    const v = values(i, lang);
    return { ...seo(i, str(v, "title"), str(v, "teaser")), alternates: itemAlternates(i, "service"), image: pic(c, v.image), type: "website", body: await Service(c, i), jsonLd: [{ "@type": "Service", name: str(v, "title"), description: str(v, "teaser"), provider: { "@type": "Organization", name: "Müberra Nutrition", url: SITE_URL } }] };
  }
  if (route.page === "article") {
    const i = await bySlug("article", route.slug);
    if (!i) return null;
    const v = values(i, lang); const m = pic(c, v.image);
    return { ...seo(i, str(v, "title"), str(v, "teaser")), alternates: itemAlternates(i, "article"), image: m, type: "article", publishedAt: i.publishedAt, body: await Article(c, i), jsonLd: [{ "@type": "Article", headline: str(v, "title"), description: str(v, "teaser"), inLanguage: lang, datePublished: i.publishedAt, dateModified: i.updatedAt, image: m?.src, author: { "@type": "Person", name: settings.ownerName || "Müberra" }, publisher: { "@type": "Organization", name: "Müberra Nutrition", url: SITE_URL } }] };
  }
  if (route.page === "topic") {
    const i = await bySlug("category", route.slug);
    if (!i) return null;
    const v = values(i, lang);
    return { title: str(v, "title"), description: str(v, "description"), alternates: itemAlternates(i, "topic"), type: "website", body: await Journal(c, i), jsonLd: [] };
  }
  if (route.page === "custom") {
    const i = (await repo.list("page")).find((x) => isCustom(x.key) && x.data[lang]?.slug === route.slug);
    if (!i) return null;
    const v = values(i, lang); const m = pic(c, v.image);
    return { ...seo(i, str(v, "title"), str(v, "lead")), alternates: itemAlternates(i, "custom"), image: m, type: "website", body: <>
      <section className={m ? "top service-top" : "top"} data-tone={str(v, "tone") || "nane"}><div className="wrap"><div><h1>{str(v, "title")}</h1><p>{str(v, "lead")}</p></div>{m && <Bowl media={m} lang={lang} tone="kayisi" eager sizes="(max-width: 800px) 80vw, 40vw" />}</div></section>
      <div className="wrap art-body"><RichText doc={v.body} media={media} lang={lang} /></div></>, jsonLd: [] };
  }
  const page = await repo.page(route.page);
  if (!page?.data[lang]) return null;
  const v = values(page, lang);
  const base = { ...seo(page, str(v, "title"), ""), alternates: allLangs(route.page), type: "website" as const };
  switch (route.page) {
    case "home": return { ...base, image: pic(c, v.heroImage), body: await Home(c, page), jsonLd: [{ "@type": "Organization", name: "Müberra Nutrition", url: SITE_URL, logo: `${SITE_URL}/brand/icon.svg`, email: settings.email, telephone: settings.phone, sameAs: [settings.instagram, settings.facebook, settings.youtube, settings.tiktok].filter(Boolean) }, { "@type": "WebSite", name: "Müberra Nutrition", url: SITE_URL, inLanguage: lang }] };
    case "about": return { ...base, image: pic(c, v.portrait), body: About(c, page), jsonLd: [] };
    case "services": return { ...base, body: await Services(c, page), jsonLd: [] };
    case "journal": return { ...base, body: await Journal(c), jsonLd: [] };
    case "faq": { const groups = await faqGroups(c); return { ...base, body: <Faq c={c} page={page} groups={groups} />, jsonLd: [{ "@type": "FAQPage", mainEntity: groups.flatMap((g) => g.items).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) }] }; }
    case "contact": return { ...base, body: await Contact(c, page), jsonLd: [] };
    default: return { ...base, body: <article className="legal wrap"><h1>{str(v, "title")}</h1><RichText doc={v.body} media={media} lang={lang} /></article>, jsonLd: [] };
  }
}

// ───────────────────────── Rahmen ─────────────────────────
export async function Shell({ lang, repo, alternates, children, current, hideCta }: { lang: Lang; repo: Repo; alternates: Partial<L10n>; children: ReactNode; current?: PageKey; hideCta?: boolean }) {
  const [global, s, media, pages] = await Promise.all([repo.page("global"), repo.settings(), repo.media(), repo.list("page")]);
  const v = values(global, lang); const d = t(lang);
  const own = (places: string[]) => pages.filter((x) => isCustom(x.key) && x.data[lang] && places.includes(String(x.data.shared?.place))).map((x) => ({ page: x.key!, href: href(lang, { page: "custom", slug: String(x.data[lang]!.slug) }), label: str(values(x, lang), "title") }));
  const main: { page: string; href: string; label: string }[] = ([["services", "navServices"], ["about", "navAbout"], ["journal", "navJournal"], ["faq", "navFaq"], ["contact", "navContact"]] as const).map(([p, k]) => ({ page: p, href: href(lang, { page: p }), label: str(v, k) })); const contact = main[4]; const nav = [...main.slice(0, 4), ...own(["menu"]), contact];
  const legal = (["imprint", "privacy", "terms"] as const).flatMap((p) => { const i = pages.find((x) => x.key === p && x.data[lang]); return i ? [{ href: href(lang, { page: p }), label: str(values(i, lang), "title") }] : []; });
  const social = ([["Instagram", s.instagram], ["Facebook", s.facebook], ["YouTube", s.youtube], ["TikTok", s.tiktok]] as const).filter((x): x is readonly [typeof x[0], string] => !!x[1]);
  const Langs = <div className="langs" role="group" aria-label={d.language}>{LANGS.map((l) => <Link key={l} href={alternates[l] ?? href(l, { page: "home" })} hrefLang={l} lang={l} aria-label={LANG_NAMES[l]} aria-current={l === lang ? "true" : undefined}>{l.toUpperCase()}</Link>)}</div>;
  const logo = s.logo ? media.get(s.logo) : undefined;
  return (
    <>
      <a className="skip" href="#main">{d.skip}</a>
      {repo.preview && <p className="preview-bar">{d.preview}</p>}
      <header className="head wrap">
        <Link className="brand" href={href(lang, { page: "home" })} aria-label={`Müberra Nutrition, ${d.home}`}>{logo ? <img src={logo.src} alt="" width={logo.width} height={logo.height} /> : <><Wordmark /><span>Nutrition</span></>}</Link>
        <nav className="nav" aria-label={d.menu}>{nav.slice(0, -1).map((n) => <Link key={n.page} href={n.href} aria-current={current === n.page ? "page" : undefined}>{n.label}</Link>)}</nav>
        <div className="head-end">{Langs}<Link className="btn small" data-tone="defne" href={contact.href}>{contact.label}</Link></div>
        <MobileMenu links={nav} langs={Langs} labels={{ menu: d.menu, close: d.close }} cta={{ href: contact.href, label: str(v, "ctaButton") }} />
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="foot">
        {!hideCta && <section className="cta wrap"><h2>{str(v, "ctaTitle")}</h2><div><p>{str(v, "ctaText")}</p><Link className="btn" data-tone="kayisi" href={contact.href}>{str(v, "ctaButton")}</Link></div></section>}
        <div className="foot-cols wrap">
          <p>{str(v, "footerText")}</p>
          <nav aria-label="Müberra Nutrition">{[...nav, ...own(["footer"])].map((n) => <Link key={n.page} href={n.href}>{n.label}</Link>)}</nav>
          <div>{s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}{s.phone && <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a>}{social.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener noreferrer">{n}</a>)}</div>
          <nav aria-label={legal[0]?.label}>{legal.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>
        </div>
        <p className="disclaimer wrap">{str(v, "disclaimer")}</p>
        <Wordmark className="foot-word" />
        <p className="copyright wrap">© {new Date().getFullYear()} Müberra Nutrition. {d.rights}</p>
      </footer>
    </>
  );
}

// ───────────────────────── Startseite ─────────────────────────
async function Home(c: Ctx, page: Item) {
  const { lang, repo } = c; const v = values(page, lang); const d = t(lang);
  const [services, articles, tips, voices, social, about, categories] = await Promise.all([repo.list("service"), repo.list("article"), repo.list("tip"), repo.list("testimonial"), repo.list("social"), repo.page("about"), repo.list("category")]);
  const hero = pic(c, v.heroImage);
  const portrait = pic(c, about?.data.shared?.portrait);
  const arts = inLang(articles, lang); const lead = arts.find((a) => a.data.shared?.featured) ?? arts[0]; const rest = arts.filter((a) => a !== lead).slice(0, 3);
  const T = inLang(tips, lang); const V = inLang(voices, lang).filter((x) => x.data.shared?.consent === true); const S = inLang(social, lang).slice(0, 4);
  return (
    <>
      <section className="hero">
        <div className="hero-text"><h1>{str(v, "heroTitle")}</h1><p>{str(v, "heroText")}</p>
          <div className="actions"><Link className="btn" data-tone="defne" href={href(lang, { page: "contact" })}>{str(v, "heroButton")}</Link><Link className="text-link" href={href(lang, { page: "services" })}>{str(v, "heroLink")}</Link></div>
        </div>
        <div className="hero-u">
          <img className="fruit f1" src="/brand/kayisi-1.webp" alt="" width={420} height={420} fetchPriority="high" /><img className="fruit f2" src="/brand/kayisi-2.webp" alt="" width={420} height={420} fetchPriority="high" />
          <div className="u-photo">{hero && <Picture media={hero} lang={lang} sizes="(max-width: 860px) 150vw, 95vw" eager />}</div>
        </div>
      </section>

      <section className="intro"><div className="wrap intro-in" data-portrait={!!portrait}>
        <h2>{str(v, "aboutTitle")}</h2>
        {portrait && <Bowl media={portrait} lang={lang} />}
        <div><p>{str(v, "aboutText")}</p><Link className="text-link" href={href(lang, { page: "about" })}>{str(v, "aboutLink")}</Link></div>
      </div></section>

      <section className="serv wrap">
        <header><h2>{str(v, "servicesTitle")}</h2><p>{str(v, "servicesText")}</p></header>
        <ServiceList c={c} items={inLang(services, lang)} level={3} />
      </section>

      <section className="steps"><div className="wrap">
        <h2>{str(v, "approachTitle")}</h2>
        <ol>{[1, 2, 3].map((n) => <li key={n}>
          <svg viewBox="0 0 180 248" aria-hidden="true"><path className={n === 3 ? "on" : "off"} d={U_PATH} /><circle className="on" cx={n === 1 ? 52 : 52} cy="34" r="26" /><circle className={n > 1 ? "on" : "off"} cx="128" cy="34" r="26" /></svg>
          <h3>{str(v, `step${n}Title`)}</h3><p>{str(v, `step${n}Text`)}</p></li>)}</ol>
      </div></section>

      {T.length > 0 && <section className="tips-sec wrap"><h2>{str(v, "tipsTitle")}</h2><Tips hint={d.tipHint} tips={T.map((x) => ({ id: x.id, title: str(values(x, lang), "title"), text: str(values(x, lang), "text") }))} /></section>}

      {lead && <section className="mag"><div className="wrap">
        <header><h2>{str(v, "journalTitle")}</h2><Link className="text-link" href={href(lang, { page: "journal" })}>{str(v, "journalLink")}</Link></header>
        <div className="mag-grid"><ArticleCard c={c} i={lead} lead cats={categories} /><div className="mag-side">{rest.map((a) => <ArticleCard key={a.id} c={c} i={a} cats={categories} />)}</div></div>
      </div></section>}

      {V.length > 0 && <section className="voices wrap"><h2>{str(v, "voicesTitle")}</h2><div>{V.map((x) => { const y = values(x, lang); return <figure key={x.id}><blockquote>{str(y, "quote")}</blockquote><figcaption>{str(y, "name")}</figcaption></figure>; })}</div></section>}

      {S.length > 0 && <section className="social wrap"><h2>{str(v, "socialTitle")}</h2><ul>{S.map((x) => { const y = values(x, lang); const m = pic(c, y.image); return <li key={x.id}><a href={str(y, "url")} target="_blank" rel="noopener noreferrer">{m && <Picture media={m} lang={lang} sizes="(max-width: 800px) 70vw, 22vw" />}<p>{str(y, "caption")}</p><span>{str(y, "platform")}: {d.view}</span></a></li>; })}</ul></section>}
    </>
  );
}

function ServiceList({ c, items, level }: { c: Ctx; items: Item[]; level: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return <ul className="serv-list">{items.map((i) => { const v = values(i, c.lang); return (
    <li key={i.id}><Link href={href(c.lang, { page: "service", slug: str(v, "slug") })}>
      <div><H>{str(v, "title")}</H><p>{str(v, "teaser")}</p></div><Bowl media={pic(c, v.image)} lang={c.lang} tone={str(v, "tone")} sizes="(max-width: 800px) 40vw, 18vw" />
    </Link></li>); })}</ul>;
}

function ArticleCard({ c, i, lead, cats, h = 3 }: { c: Ctx; i: Item; lead?: boolean; cats: Item[]; h?: 2 | 3 }) {
  const v = values(i, c.lang); const m = pic(c, v.image); const H = h === 2 ? "h2" : "h3";
  const cat = cats.find((x) => x.id === v.category); const cv = values(cat, c.lang);
  return (
    <Link className={lead ? "art lead" : "art"} href={href(c.lang, { page: "article", slug: str(v, "slug") })}>
      <div className="art-img" data-tone={str(cv, "tone") || "nane"}>{m ? <Picture media={m} lang={c.lang} sizes={lead ? "(max-width: 800px) 100vw, 58vw" : "(max-width: 800px) 34vw, 16vw"} /> : <Mark />}</div>
      <div><span className="art-cat">{str(cv, "title")}</span><H>{str(v, "title")}</H>{lead && <p>{str(v, "teaser")}</p>}</div>
    </Link>
  );
}

// ───────────────────────── Unterseiten ─────────────────────────
function About(c: Ctx, page: Item) {
  const v = values(page, c.lang); const p = pic(c, v.portrait); const q = lines(v, "qualifications");
  return (
    <>
      <section className="top about-top" data-tone="kayisi"><div className="wrap" data-portrait={!!p}><div><h1>{str(v, "title")}</h1><p>{str(v, "lead")}</p></div>{p ? <Bowl media={p} lang={c.lang} eager sizes="(max-width: 800px) 80vw, 40vw" /> : <Mark />}</div></section>
      <section className="wrap prose-row"><RichText doc={v.body} media={c.media} lang={c.lang} /></section>
      <section className="vals"><div className="wrap"><h2>{str(v, "valuesTitle")}</h2><dl>{lines(v, "values").map((x) => { const [a, b] = pair(x); return <div key={a}><dt>{a}</dt><dd>{b}</dd></div>; })}</dl></div></section>
      {q.length > 0 && <section className="quals wrap"><h2>{str(v, "qualTitle")}</h2><ul>{q.map((x) => { const [y, n, o] = pair(x); return <li key={x}><span>{y}</span><strong>{n}</strong><span>{o}</span></li>; })}</ul></section>}
    </>
  );
}
async function Services(c: Ctx, page: Item) {
  const v = values(page, c.lang);
  return <><section className="top" data-tone="nane"><div className="wrap"><h1>{str(v, "title")}</h1><p>{str(v, "lead")}</p></div></section><section className="serv solo wrap"><ServiceList c={c} items={inLang(await c.repo.list("service"), c.lang)} level={2} /><p className="note">{str(v, "note")}</p></section></>;
}
async function Service(c: Ctx, i: Item) {
  const { lang } = c; const v = values(i, lang); const d = t(lang); const pts = lines(v, "points");
  const [all, sp] = await Promise.all([c.repo.list("service"), c.repo.page("services")]); const others = inLang(all, lang).filter((x) => x.id !== i.id);
  return (
    <>
      <section className="top service-top" data-tone={str(v, "tone") || "nane"}><div className="wrap"><div><h1>{str(v, "title")}</h1><p>{str(v, "teaser")}</p><Link className="btn" data-tone={v.tone === "defne" || v.tone === "nar" ? "kayisi" : "defne"} href={`${href(lang, { page: "contact" })}?s=${i.id}`}>{d.ask}</Link></div><Bowl media={pic(c, v.image)} lang={lang} tone="kayisi" eager sizes="(max-width: 800px) 80vw, 40vw" /></div></section>
      <section className="wrap service-body"><RichText doc={v.body} media={c.media} lang={lang} />{pts.length > 0 && <aside><h2>{d.included}</h2><ul className="dots-list">{pts.map((x) => <li key={x}>{x}</li>)}</ul><p className="note">{str(values(sp, lang), "note")}</p></aside>}</section>
      {others.length > 0 && <section className="serv solo wrap"><h2 className="small-h">{d.others}</h2><ServiceList c={c} items={others} level={3} /></section>}
    </>
  );
}
async function Journal(c: Ctx, topic?: Item) {
  const { lang, repo } = c; const d = t(lang);
  const [page, cats, arts] = await Promise.all([repo.page("journal"), repo.list("category"), repo.list("article")]);
  const v = values(page, lang); const tv = values(topic, lang);
  const list = inLang(arts, lang).filter((a) => !topic || a.data.shared?.category === topic.id);
  const used = inLang(cats, lang).filter((k) => arts.some((a) => a.data[lang] && a.data.shared?.category === k.id));
  return (
    <>
      <section className="journal-top wrap"><h1>{topic ? str(tv, "title") : str(v, "title")}</h1><p>{topic ? str(tv, "description") : str(v, "lead")}</p>
        <nav className="chips" aria-label={d.service}><Link href={href(lang, { page: "journal" })} aria-current={!topic ? "page" : undefined}>{d.all}</Link>{used.map((k) => <Link key={k.id} href={href(lang, { page: "topic", slug: str(values(k, lang), "slug") })} aria-current={topic?.id === k.id ? "page" : undefined}>{str(values(k, lang), "title")}</Link>)}</nav></section>
      <section className="wrap journal-list">{list.length ? list.map((a, n) => <ArticleCard key={a.id} c={c} i={a} lead={n % 5 === 0} cats={cats} h={2} />) : <p>{d.noArticles}</p>}</section>
    </>
  );
}
async function Article(c: Ctx, i: Item) {
  const { lang, repo } = c; const v = values(i, lang); const d = t(lang); const m = pic(c, v.image); const src = lines(v, "sources");
  const [cats, arts, global] = await Promise.all([repo.list("category"), repo.list("article"), repo.page("global")]);
  const cat = cats.find((x) => x.id === v.category); const cv = values(cat, lang);
  const more = inLang(arts, lang).filter((a) => a.id !== i.id).sort((a, b) => Number(b.data.shared?.category === v.category) - Number(a.data.shared?.category === v.category)).slice(0, 3);
  const min = Math.max(1, Math.round(docText(v.body).split(/\s+/).length / 200));
  return (
    <article>
      <header className="art-head" data-tone={str(cv, "tone") || "nane"}><div className="wrap">{cat?.data[lang] && <Link href={href(lang, { page: "topic", slug: str(cv, "slug") })}>{str(cv, "title")}</Link>}<h1>{str(v, "title")}</h1><p>{str(v, "teaser")}</p>
        <small><time dateTime={i.publishedAt}>{new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: "long", timeZone: "Europe/Berlin" }).format(new Date(i.publishedAt))}</time><span>{min} {d.minutes}</span></small></div></header>
      {m && <div className="art-cover wrap"><Picture media={m} lang={lang} sizes="(max-width: 1300px) 100vw, 1240px" eager /></div>}
      <div className="wrap art-body"><RichText doc={v.body} media={c.media} lang={lang} />
        {src.length > 0 && <section className="sources"><h2>{d.sources}</h2><ul>{src.map((x) => { const [n, u] = pair(x); return <li key={x}>{u && /^https?:\/\//.test(u) ? <a href={u} target="_blank" rel="noopener noreferrer">{n}</a> : x}</li>; })}</ul></section>}
        <p className="note">{str(values(global, lang), "disclaimer")}</p>
        <ShareLinks url={`${SITE_URL}${href(lang, { page: "article", slug: str(v, "slug") })}`} title={str(v, "title")} d={d} /></div>
      {more.length > 0 && <section className="wrap next"><h2>{d.next}</h2><div>{more.map((a) => <ArticleCard key={a.id} c={c} i={a} cats={cats} />)}</div></section>}
    </article>
  );
}
async function faqGroups(c: Ctx) {
  const [cats, items] = await Promise.all([c.repo.list("faq_category"), c.repo.list("faq")]);
  return inLang(cats, c.lang).map((k) => ({ id: k.id, title: str(values(k, c.lang), "title"), items: inLang(items, c.lang).filter((i) => i.data.shared?.category === k.id).map((i) => ({ id: i.id, q: str(values(i, c.lang), "question"), a: str(values(i, c.lang), "answer") })) })).filter((g) => g.items.length);
}
function Faq({ c, page, groups }: { c: Ctx; page: Item; groups: Awaited<ReturnType<typeof faqGroups>> }) {
  const v = values(page, c.lang);
  return <><section className="top" data-tone="defne"><div className="wrap"><h1>{str(v, "title")}</h1><p>{str(v, "lead")}</p></div></section><section className="wrap"><FaqBrowser groups={groups} d={t(c.lang)} lang={c.lang} /></section></>;
}
async function Contact(c: Ctx, page: Item) {
  const { lang, settings: s } = c; const v = values(page, lang); const d = t(lang);
  const services = inLang(await c.repo.list("service"), lang).map((i) => ({ id: i.id, title: str(values(i, lang), "title") }));
  const hours = { tr: s.hoursTr, en: s.hoursEn, de: s.hoursDe }[lang]; const wa = s.whatsapp?.replace(/\D/g, "");
  const direct = !!(s.email || s.phone || wa || s.bookingUrl || hours);
  return (
    <section className="contact"><div className="wrap">
      <div className="contact-side"><h1>{str(v, "title")}</h1><p>{str(v, "lead")}</p>
        {direct && <div className="direct"><h2>{d.direct}</h2>{s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}{s.phone && <a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{d.call}: {s.phone}</a>}{wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer">{d.whatsapp}</a>}{s.bookingUrl && <a href={s.bookingUrl} target="_blank" rel="noopener noreferrer">{d.book}</a>}{hours && <p>{d.hours}: {hours}</p>}</div>}
      </div>
      <ContactForm lang={lang} d={d} services={services} consent={str(v, "consent")} privacyHref={href(lang, { page: "privacy" })} title={str(v, "formTitle")} />
    </div></section>
  );
}
