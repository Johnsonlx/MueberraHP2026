export const LANGS = ["tr", "en", "de"] as const;
export type Lang = (typeof LANGS)[number];
export type L10n = Record<Lang, string>;
export const LANG_NAMES: L10n = { tr: "Türkçe", en: "English", de: "Deutsch" };
export const LOCALES: L10n = { tr: "tr-TR", en: "en-GB", de: "de-DE" };
export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);
