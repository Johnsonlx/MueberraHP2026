import type { L10n, Lang } from "./languages";

/** Übersetzte URL-Segmente. Eine Änderung hier ändert öffentliche Adressen. */
export const SECTIONS = {
  about: { tr: "hakkimda", en: "about", de: "ueber-mich" },
  services: { tr: "hizmetler", en: "services", de: "leistungen" },
  journal: { tr: "dergi", en: "journal", de: "magazin" },
  faq: { tr: "sorular", en: "questions", de: "fragen" },
  contact: { tr: "iletisim", en: "contact", de: "kontakt" },
  imprint: { tr: "kunye", en: "imprint", de: "impressum" },
  privacy: { tr: "gizlilik", en: "privacy", de: "datenschutz" },
  terms: { tr: "kosullar", en: "terms", de: "agb" },
} satisfies Record<string, L10n>;
export type Section = keyof typeof SECTIONS;
export type PageKey = "home" | Section;

const TOPIC: L10n = { tr: "konu", en: "topic", de: "thema" };

export type Route =
  | { page: PageKey }
  | { page: "service" | "article" | "topic" | "custom"; slug: string };

export function href(lang: Lang, route: Route): string {
  switch (route.page) {
    case "home": return `/${lang}`;
    case "service": return `/${lang}/${SECTIONS.services[lang]}/${route.slug}`;
    case "article": return `/${lang}/${SECTIONS.journal[lang]}/${route.slug}`;
    case "topic": return `/${lang}/${SECTIONS.journal[lang]}/${TOPIC[lang]}/${route.slug}`;
    case "custom": return `/${lang}/${route.slug}`;
    default: return `/${lang}/${SECTIONS[route.page as Section][lang]}`;
  }
}

/** Diese Adressen gehören festen Bereichen und sind für eigene Seiten gesperrt. */
export const isReserved = (lang: Lang, slug: string) => Object.values(SECTIONS).some((s) => s[lang] === slug);

export function parseRoute(lang: Lang, path: string[]): Route | null {
  if (path.length === 0) return { page: "home" };
  const section = (Object.keys(SECTIONS) as Section[]).find((k) => SECTIONS[k][lang] === path[0]);
  if (!section) return path.length === 1 ? { page: "custom", slug: path[0] } : null;
  if (path.length === 1) return { page: section };
  if (section === "services" && path.length === 2) return { page: "service", slug: path[1] };
  if (section === "journal" && path.length === 3 && path[1] === TOPIC[lang]) return { page: "topic", slug: path[2] };
  if (section === "journal" && path.length === 2) return { page: "article", slug: path[1] };
  return null;
}
