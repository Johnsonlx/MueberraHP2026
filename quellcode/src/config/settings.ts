import type { L10n } from "./languages";
const l = (tr: string, en: string, de: string): L10n => ({ tr, en, de });
/** Öffentliche Einstellungen (alles hier ist für Besucher sichtbar). */
export interface PublicSettings {
  businessName?: string; ownerName?: string; street?: string; city?: string; country?: string; vatId?: string;
  email?: string; phone?: string; whatsapp?: string; bookingUrl?: string;
  hoursTr?: string; hoursEn?: string; hoursDe?: string;
  instagram?: string; facebook?: string; youtube?: string; tiktok?: string;
  defaultLang?: string; indexable?: boolean; logo?: string; favicon?: string; shareImage?: string;
}
/** Interne Einstellungen, nur für Administratoren lesbar. */
export interface PrivateSettings { notifyEmail?: string; retentionMonths?: number }

export type SettingType = "text" | "email" | "tel" | "url" | "bool" | "lang" | "image" | "number";
export interface SettingField { name: string; type: SettingType; label: L10n; help?: L10n; open?: boolean; store?: "private" }
export const SETTINGS: { title: L10n; fields: SettingField[] }[] = [
  { title: l("İşletme bilgileri", "Business details", "Unternehmensangaben"), fields: [
    { name: "businessName", type: "text", label: l("İşletme adı", "Business name", "Unternehmensname") },
    { name: "ownerName", type: "text", label: l("Ad soyad (sahibi)", "Owner's full name", "Vor- und Nachname (Inhaberin)"), open: true },
    { name: "street", type: "text", label: l("Sokak ve numara", "Street and number", "Straße und Hausnummer"), open: true },
    { name: "city", type: "text", label: l("Posta kodu ve şehir", "Postcode and city", "PLZ und Ort"), open: true },
    { name: "country", type: "text", label: l("Ülke", "Country", "Land") },
    { name: "vatId", type: "text", label: l("Vergi no. (varsa)", "VAT ID (if any)", "USt-IdNr. (falls vorhanden)") },
  ] },
  { title: l("İletişim", "Contact", "Kontakt"), fields: [
    { name: "email", type: "email", label: l("E-posta", "Email", "E-Mail"), open: true },
    { name: "phone", type: "tel", label: l("Telefon", "Phone", "Telefon"), help: l("Uluslararası biçimde, örn. +49 …", "International format, e.g. +49 …", "Internationales Format, z. B. +49 …") },
    { name: "whatsapp", type: "tel", label: l("WhatsApp numarası", "WhatsApp number", "WhatsApp-Nummer"), help: l("Boşsa WhatsApp gösterilmez.", "If empty, WhatsApp is not shown.", "Ist das Feld leer, wird WhatsApp nicht angezeigt.") },
    { name: "bookingUrl", type: "url", label: l("Randevu sistemi bağlantısı", "Booking tool link", "Link zum Buchungsdienst"), help: l("Örn. Cal.com. Boşsa gösterilmez.", "E.g. Cal.com. Hidden if empty.", "Z. B. Cal.com. Ohne Eintrag unsichtbar.") },
    { name: "hoursTr", type: "text", label: l("Görüşme saatleri (TR)", "Hours (TR)", "Sprechzeiten (TR)") },
    { name: "hoursEn", type: "text", label: l("Görüşme saatleri (EN)", "Hours (EN)", "Sprechzeiten (EN)") },
    { name: "hoursDe", type: "text", label: l("Görüşme saatleri (DE)", "Hours (DE)", "Sprechzeiten (DE)") },
  ] },
  { title: l("Sosyal medya", "Social media", "Social Media"), fields: [
    { name: "instagram", type: "url", label: l("Instagram", "Instagram", "Instagram"), open: true },
    { name: "facebook", type: "url", label: l("Facebook", "Facebook", "Facebook"), open: true },
    { name: "youtube", type: "url", label: l("YouTube", "YouTube", "YouTube") },
    { name: "tiktok", type: "url", label: l("TikTok", "TikTok", "TikTok") },
  ] },
  { title: l("Site ve arama motorları", "Website and search engines", "Website und Suchmaschinen"), fields: [
    { name: "indexable", type: "bool", label: l("Site arama motorlarında görünsün", "Allow search engines to list the site", "Website für Suchmaschinen freigeben"), open: true, help: l("Yasal bilgiler tamamlanınca açın. Kapalıyken site Google'da listelenmez.", "Switch on once the legal details are complete. While off, Google will not list the site.", "Erst einschalten, wenn die rechtlichen Angaben vollständig sind. Solange aus, listet Google die Seite nicht.") },
    { name: "defaultLang", type: "lang", label: l("Varsayılan dil", "Default language", "Standardsprache"), help: l("Tarayıcı dili Türkçe, İngilizce veya Almanca değilse kullanılır.", "Used when the browser language is not Turkish, English or German.", "Gilt, wenn die Browsersprache weder Türkisch, Englisch noch Deutsch ist.") },
    { name: "logo", type: "image", label: l("Logo (isteğe bağlı)", "Logo (optional)", "Logo (optional)"), help: l("Boşsa marka logosu kullanılır.", "If empty, the brand logo is used.", "Ohne Bild wird das Markenlogo verwendet.") },
    { name: "favicon", type: "image", label: l("Tarayıcı simgesi", "Favicon", "Favicon") },
    { name: "shareImage", type: "image", label: l("Paylaşım görseli", "Sharing image", "Vorschaubild beim Teilen") },
  ] },
  { title: l("Gelen talepler", "Incoming requests", "Eingehende Anfragen"), fields: [
    { name: "notifyEmail", type: "email", store: "private", label: l("Bildirim e-postası", "Notification email", "E-Mail für Benachrichtigungen"), help: l("Yeni talepte bu adrese kısa bir bildirim gider (SMTP kurulumu gerekir).", "A short notice goes here for each new request (requires SMTP setup).", "Bei neuen Anfragen geht ein kurzer Hinweis an diese Adresse (SMTP-Einrichtung nötig).") },
    { name: "retentionMonths", type: "number", store: "private", label: l("Talepleri şu kadar ay sonra sil", "Delete requests after (months)", "Anfragen löschen nach (Monaten)") },
  ] },
];
