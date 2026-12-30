/**
 * Inhaltsmodell. Aus dieser einen Definition entstehen das Bearbeitungsformular im Dashboard,
 * die serverseitige Prüfung, die Übersetzungsanzeige und die Typen der öffentlichen Seite.
 * Ein neues Feld: hier eintragen und in der passenden Ansicht (components/site) ausgeben.
 */
import { LANGS, type L10n, type Lang } from "./languages";

export const KINDS = ["page", "service", "article", "category", "faq", "faq_category", "tip", "social", "testimonial"] as const;
export type Kind = (typeof KINDS)[number];

export type FieldType = "text" | "area" | "rich" | "lines" | "slug" | "url" | "image" | "select" | "ref" | "bool";
export interface Field {
  name: string;
  type: FieldType;
  scope: "lang" | "shared";
  label: L10n;
  help?: L10n;
  required?: boolean;
  max?: number;
  options?: { value: string; label: L10n }[];
  refKind?: Kind;
  group?: L10n;
}
export type Doc = { type: string; attrs?: Record<string, unknown>; content?: Doc[]; text?: string; marks?: { type: string; attrs?: Record<string, unknown> }[] };
export type Values = Record<string, unknown>;
export type ItemData = { shared?: Values } & Partial<Record<Lang, Values>>;

const l = (tr: string, en: string, de: string): L10n => ({ tr, en, de });
type Opt = Partial<Omit<Field, "name" | "type" | "scope" | "label">>;
const f = (name: string, type: FieldType, label: L10n, o: Opt = {}): Field => ({
  name, type, label, scope: "lang", max: type === "text" ? 160 : type === "area" ? 1200 : undefined, ...o,
});
const shared = (name: string, type: FieldType, label: L10n, o: Opt = {}): Field => ({ name, type, label, scope: "shared", max: type === "text" ? 160 : undefined, ...o });
const req = { required: true };

const TITLE = l("Başlık", "Title", "Titel");
const TEXT = l("Metin", "Text", "Text");
const INTRO = l("Giriş metni", "Introduction", "Einleitung");
const IMAGE = l("Görsel", "Image", "Bild");
const BUTTON = l("Buton metni", "Button label", "Button-Text");
const SEO = l("Arama motorları (SEO)", "Search engines (SEO)", "Suchmaschinen (SEO)");
const seo = (required = false): Field[] => [
  f("seoTitle", "text", l("SEO başlığı", "SEO title", "SEO-Titel"), {
    group: SEO, max: 70, required,
    help: l("Google sonuçlarında görünen başlık. En fazla 60 karakter idealdir.", "Headline shown in Google results. Ideally up to 60 characters.", "Überschrift im Google-Ergebnis. Ideal sind bis zu 60 Zeichen."),
  }),
  f("seoDescription", "area", l("SEO açıklaması", "SEO description", "SEO-Beschreibung"), {
    group: SEO, max: 170, required,
    help: l("Google sonuçlarında başlığın altındaki metin.", "Text below the headline in Google results.", "Text unter der Überschrift im Google-Ergebnis."),
  }),
];
const slug = f("slug", "slug", l("Web adresi", "Web address", "Webadresse"), {
  required: true, max: 90,
  help: l("Başlıktan otomatik oluşur. Yayınladıktan sonra değiştirmeyin, eski bağlantılar çalışmaz.", "Created from the title. Avoid changing it after publishing, old links would break.", "Entsteht aus dem Titel. Nach dem Veröffentlichen möglichst nicht ändern, sonst brechen alte Links."),
});
const TONE: Field = shared("tone", "select", l("Renk", "Colour", "Farbe"), {
  options: [
    { value: "kayisi", label: l("Kayısı", "Apricot", "Aprikose") },
    { value: "nane", label: l("Nane", "Mint", "Minze") },
    { value: "defne", label: l("Defne", "Bay leaf", "Lorbeer") },
    { value: "nar", label: l("Nar", "Pomegranate", "Granatapfel") },
  ],
});

const g = {
  hero: l("Açılış", "Opening", "Einstieg"),
  about: l("Tanışma", "Introduction", "Vorstellung"),
  services: l("Hizmetler", "Services", "Leistungen"),
  approach: l("Yaklaşım", "Approach", "Vorgehen"),
  tips: l("Küçük adımlar", "Small steps", "Kleine Schritte"),
  journal: l("Dergi", "Journal", "Magazin"),
  voices: l("Danışan yorumları", "Client voices", "Kundenstimmen"),
  social: l("Sosyal medya", "Social media", "Social Media"),
  cta: l("Davet", "Call to action", "Aufruf zum Kontakt"),
  nav: l("Menü", "Navigation", "Navigation"),
  footer: l("Alt bilgi", "Footer", "Fußbereich"),
  qual: l("Nitelikler", "Qualifications", "Qualifikationen"),
};

const legal: Field[] = [f("title", "text", TITLE, req), f("body", "rich", TEXT, req), ...seo()];

export const PAGE_FIELDS: Record<string, Field[]> = {
  home: [
    f("heroTitle", "text", TITLE, { ...req, group: g.hero, max: 60 }),
    f("heroText", "area", INTRO, { ...req, group: g.hero, max: 320 }),
    f("heroButton", "text", BUTTON, { ...req, group: g.hero, max: 40 }),
    f("heroLink", "text", l("İkinci bağlantı", "Second link", "Zweiter Link"), { ...req, group: g.hero, max: 40 }),
    shared("heroImage", "image", l("Ü içindeki görsel", "Image inside the Ü", "Bild im Ü"), { group: g.hero }),
    f("aboutTitle", "area", TITLE, { ...req, group: g.about, max: 220 }),
    f("aboutText", "area", TEXT, { ...req, group: g.about, max: 700 }),
    f("aboutLink", "text", BUTTON, { ...req, group: g.about, max: 40 }),
    f("servicesTitle", "text", TITLE, { ...req, group: g.services }),
    f("servicesText", "area", TEXT, { group: g.services, max: 400 }),
    f("approachTitle", "text", TITLE, { ...req, group: g.approach }),
    ...[1, 2, 3].flatMap((n) => [
      f(`step${n}Title`, "text", l(`Adım ${n}: başlık`, `Step ${n}: title`, `Schritt ${n}: Titel`), { ...req, group: g.approach, max: 60 }),
      f(`step${n}Text`, "area", l(`Adım ${n}: metin`, `Step ${n}: text`, `Schritt ${n}: Text`), { ...req, group: g.approach, max: 320 }),
    ]),
    f("tipsTitle", "text", TITLE, { ...req, group: g.tips }),
    f("journalTitle", "text", TITLE, { ...req, group: g.journal }),
    f("journalLink", "text", BUTTON, { ...req, group: g.journal, max: 40 }),
    f("voicesTitle", "text", TITLE, { ...req, group: g.voices }),
    f("socialTitle", "text", TITLE, { ...req, group: g.social }),
    ...seo(true),
  ],
  about: [
    f("title", "text", TITLE, req),
    f("lead", "area", INTRO, req),
    shared("portrait", "image", l("Portre fotoğrafı", "Portrait photo", "Porträtfoto"), {
      help: l("Müberra'nın gerçek bir fotoğrafı. Boşsa bölüm fotoğrafsız gösterilir.", "A real photo of Müberra. If empty, the section is shown without a photo.", "Ein echtes Foto von Müberra. Ist das Feld leer, erscheint der Bereich ohne Foto."),
    }),
    f("body", "rich", TEXT, req),
    f("valuesTitle", "text", l("İlkeler: başlık", "Values: title", "Werte: Titel"), req),
    f("values", "lines", l("İlkeler", "Values", "Werte"), { ...req, help: l("Her satıra bir ilke. Biçim: Başlık | Açıklama", "One value per line. Format: Title | Description", "Ein Wert pro Zeile. Format: Titel | Beschreibung") }),
    f("qualTitle", "text", TITLE, { ...req, group: g.qual }),
    f("qualifications", "lines", l("Eğitim ve sertifikalar", "Training and certificates", "Ausbildungen und Zertifikate"), {
      group: g.qual,
      help: l("Her satıra bir kayıt. Biçim: Yıl | Ad | Kurum. Yalnızca belgeleyebildiklerinizi girin. Boşsa bölüm sitede görünmez.", "One entry per line. Format: Year | Name | Institution. Only enter what you can document. If empty, the section stays hidden.", "Ein Eintrag pro Zeile. Format: Jahr | Bezeichnung | Institut. Nur eintragen, was belegbar ist. Ist das Feld leer, bleibt der Bereich unsichtbar."),
    }),
    ...seo(true),
  ],
  services: [f("title", "text", TITLE, req), f("lead", "area", INTRO, req), f("note", "area", l("Tıbbi not", "Medical note", "Medizinischer Hinweis"), req), ...seo(true)],
  journal: [f("title", "text", TITLE, req), f("lead", "area", INTRO, req), ...seo(true)],
  faq: [f("title", "text", TITLE, req), f("lead", "area", INTRO, req), ...seo(true)],
  contact: [
    f("title", "text", TITLE, req), f("lead", "area", INTRO, req),
    f("formTitle", "text", l("Form başlığı", "Form title", "Formular-Titel"), req),
    f("consent", "area", l("Gizlilik onayı", "Privacy consent", "Datenschutz-Zustimmung"), { ...req, max: 500 }),
    ...seo(true),
  ],
  imprint: legal, privacy: legal, terms: legal,
  global: [
    ...([["navServices", "Hizmetler", "Services", "Leistungen"], ["navAbout", "Hakkımda", "About", "Über mich"], ["navJournal", "Dergi", "Journal", "Magazin"], ["navFaq", "Sorular", "Questions", "Fragen"], ["navContact", "İletişim", "Contact", "Kontakt"]] as const)
      .map(([n, tr, en, de]) => f(n, "text", l(tr, en, de), { ...req, group: g.nav, max: 24 })),
    f("ctaTitle", "text", TITLE, { ...req, group: g.cta }),
    f("ctaText", "area", TEXT, { ...req, group: g.cta, max: 300 }),
    f("ctaButton", "text", BUTTON, { ...req, group: g.cta, max: 40 }),
    f("footerText", "area", TEXT, { ...req, group: g.footer, max: 300 }),
    f("disclaimer", "area", l("Sağlık notu", "Health note", "Gesundheitshinweis"), { ...req, group: g.footer, max: 400 }),
  ],
};
/** Selbst angelegte Seiten: Eintrag der Art "page" mit einem Schlüssel, der mit "x-" beginnt. */
export const isCustom = (key?: string | null) => !!key?.startsWith("x-");
export const isFixed = (kind: Kind, key?: string | null) => kind === "page" && !isCustom(key);
const CUSTOM_FIELDS: Field[] = [
  f("title", "text", TITLE, { ...req, max: 60 }), slug,
  f("lead", "area", INTRO, { ...req, max: 400 }),
  f("body", "rich", TEXT, req),
  shared("place", "select", l("Bağlantı nerede görünsün?", "Where should the link appear?", "Wo soll der Link erscheinen?"), { required: true, options: [
    { value: "menu", label: l("Menü ve alt bilgi", "Navigation and footer", "Menü und Fußbereich") },
    { value: "footer", label: l("Yalnızca alt bilgi", "Footer only", "Nur Fußbereich") },
    { value: "none", label: l("Hiçbir yerde, yalnızca doğrudan bağlantı", "Nowhere, direct link only", "Nirgends, nur über die direkte Adresse") },
  ] }),
  shared("image", "image", IMAGE), TONE, ...seo(),
];
export const PAGE_NAMES: Record<string, L10n> = {
  home: l("Ana sayfa", "Home", "Startseite"), about: l("Hakkımda", "About", "Über mich"),
  services: l("Hizmetler sayfası", "Services page", "Leistungsseite"), journal: l("Dergi sayfası", "Journal page", "Magazinseite"),
  faq: l("Sorular sayfası", "Questions page", "Fragenseite"), contact: l("İletişim sayfası", "Contact page", "Kontaktseite"),
  global: l("Menü, davet ve alt bilgi", "Navigation, call to action and footer", "Navigation, Kontaktaufruf und Fußbereich"),
  imprint: l("Künye", "Imprint", "Impressum"), privacy: l("Gizlilik", "Privacy", "Datenschutz"), terms: l("Koşullar", "Terms", "AGB"),
};

export const KIND_FIELDS: Record<Exclude<Kind, "page">, Field[]> = {
  service: [
    f("title", "text", TITLE, { ...req, max: 80 }), slug,
    f("teaser", "area", l("Kısa açıklama", "Short description", "Kurzbeschreibung"), { ...req, max: 260 }),
    f("body", "rich", TEXT, req),
    f("points", "lines", l("Neler dahil?", "What is included?", "Was ist enthalten?"), { help: l("Her satıra bir madde", "One item per line", "Ein Punkt pro Zeile") }),
    shared("image", "image", IMAGE), TONE, ...seo(),
  ],
  article: [
    f("title", "text", TITLE, { ...req, max: 120 }), slug,
    f("teaser", "area", l("Kısa açıklama", "Short description", "Kurzbeschreibung"), { ...req, max: 260 }),
    f("body", "rich", TEXT, req),
    f("sources", "lines", l("Kaynaklar", "Sources", "Quellen"), { help: l("Her satıra bir kaynak. Bağlantı için: Ad | https://…", "One source per line. For a link: Name | https://…", "Eine Quelle pro Zeile. Mit Link: Name | https://…") }),
    shared("image", "image", l("Kapak görseli", "Cover image", "Titelbild")),
    shared("category", "ref", l("Kategori", "Category", "Kategorie"), { required: true, refKind: "category" }),
    shared("featured", "bool", l("Ana sayfada öne çıkar", "Feature on the home page", "Auf der Startseite hervorheben")),
    ...seo(),
  ],
  category: [f("title", "text", TITLE, { ...req, max: 60 }), slug, f("description", "area", l("Açıklama", "Description", "Beschreibung"), { ...req, max: 260 }), TONE],
  faq: [
    f("question", "text", l("Soru", "Question", "Frage"), req), f("answer", "area", l("Yanıt", "Answer", "Antwort"), { ...req, max: 2000 }),
    shared("category", "ref", l("Kategori", "Category", "Kategorie"), { required: true, refKind: "faq_category" }),
  ],
  faq_category: [f("title", "text", TITLE, { ...req, max: 60 })],
  tip: [f("title", "text", TITLE, { ...req, max: 60 }), f("text", "area", TEXT, { ...req, max: 260 })],
  social: [
    f("caption", "area", l("Açıklama", "Caption", "Beschreibung"), { ...req, max: 280 }),
    shared("platform", "select", l("Platform", "Platform", "Plattform"), { required: true, options: ["Instagram", "Facebook", "YouTube", "TikTok", "Pinterest"].map((v) => ({ value: v, label: l(v, v, v) })) }),
    shared("url", "url", l("Gönderi bağlantısı", "Link to the post", "Link zum Beitrag"), req),
    shared("image", "image", IMAGE, { help: l("Görsel kendi sunucunuzdan yüklenir; ziyaretçi verisi platforma gitmez.", "The image is served from your own storage; no visitor data goes to the platform.", "Das Bild kommt aus dem eigenen Speicher; es fließen keine Besucherdaten an die Plattform.") }),
  ],
  testimonial: [
    f("quote", "area", l("Yorum", "Quote", "Zitat"), { ...req, max: 500 }),
    shared("name", "text", l("Görünen ad", "Name shown", "Angezeigter Name"), { ...req, max: 60 }),
    shared("consent", "bool", l("Kişinin yazılı izni var", "The person has given written consent", "Schriftliche Einwilligung der Person liegt vor"), { required: true }),
  ],
};

export const fieldsFor = (kind: Kind, key?: string | null): Field[] =>
  isCustom(key) ? CUSTOM_FIELDS : kind === "page" ? PAGE_FIELDS[key ?? ""] ?? [] : KIND_FIELDS[kind];

export function docText(d: unknown): string {
  const n = d as Doc | null | undefined;
  if (!n || typeof n !== "object") return "";
  return (n.text ?? "") + (n.content ?? []).map((c) => docText(c) + (c.type === "text" ? "" : " ")).join("");
}
export function isEmpty(type: FieldType, v: unknown): boolean {
  if (type === "rich") return docText(v).trim() === "";
  if (type === "bool") return v !== true;
  return typeof v !== "string" || v.trim() === "";
}
export type LangState = "complete" | "partial" | "empty";
export function langState(fields: Field[], data: ItemData, lang: Lang): LangState {
  const fs = fields.filter((x) => x.scope === "lang");
  const vals = data[lang] ?? {};
  if (fs.filter((x) => x.required).every((x) => !isEmpty(x.type, vals[x.name]))) return "complete";
  return fs.some((x) => !isEmpty(x.type, vals[x.name])) ? "partial" : "empty";
}
export const missingShared = (fields: Field[], data: ItemData) =>
  fields.filter((x) => x.scope === "shared" && x.required && isEmpty(x.type, data.shared?.[x.name]));

/** Nur vollständige Sprachen gelangen in die Veröffentlichung. So entstehen nie gemischtsprachige Seiten. */
export function buildSnapshot(kind: Kind, key: string | null, data: ItemData): { snapshot: ItemData; langs: Lang[] } | { error: "shared" | "langs" } {
  const fields = fieldsFor(kind, key);
  if (missingShared(fields, data).length) return { error: "shared" };
  const langs = LANGS.filter((x) => langState(fields, data, x) === "complete");
  if (langs.length === 0 || (isFixed(kind, key) && langs.length < LANGS.length)) return { error: "langs" };
  const snapshot: ItemData = { shared: data.shared ?? {} };
  for (const x of langs) snapshot[x] = data[x];
  return { snapshot, langs };
}
export const itemTitle = (kind: Kind, key: string | null, data: ItemData, lang: Lang): string => {
  if (isFixed(kind, key)) return PAGE_NAMES[key ?? ""]?.[lang] ?? key ?? "";
  const pick = (x: Lang) => (data[x]?.title ?? data[x]?.question ?? data[x]?.caption ?? data[x]?.quote) as string | undefined;
  return pick(lang) || LANGS.map(pick).find(Boolean) || "";
};

export function slugify(s: string, lang: Lang = "tr"): string {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", i̇: "i", ö: "o", ş: "s", ü: "u", ß: "ss", ä: "ae", â: "a", î: "i", û: "u" };
  if (lang === "de") Object.assign(map, { ö: "oe", ü: "ue" });
  return s.toLocaleLowerCase(lang).replace(/[çğıöşüßäâîû]/g, (c) => map[c] ?? c)
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
}
