import type { Lang } from "@/config/languages";
const tr = {
  skip: "İçeriğe geç", menu: "Menü", close: "Kapat", language: "Dil", home: "Ana sayfa",
  more: "Devamını okuyun", included: "Neler dahil?", others: "Diğer hizmetler", ask: "Bu hizmet için yazın",
  minutes: "dakikalık okuma", sources: "Kaynaklar", next: "Sıradaki yazılar", all: "Tümü", published: "Yayın tarihi",
  noArticles: "Bu konuda henüz yazı yok.", search: "Sorularda ara", clear: "Aramayı temizle", noResults: "Bu aramaya uygun soru bulunamadı. Başka bir kelime deneyin ya da bana yazın.", results: "{n} soru",
  tipHint: "Bir kayısı seçin", share: "Paylaşın", copy: "Bağlantıyı kopyala", copied: "Bağlantı kopyalandı",
  name: "Adınız", email: "E-posta adresiniz", phone: "Telefon", optional: "isteğe bağlı", service: "Konu", serviceAny: "Henüz bilmiyorum", message: "Mesajınız", writeTurkish: "", messageHint: "Lütfen sağlık bilgilerinizi burada ayrıntılı paylaşmayın; bunları görüşmede konuşuruz.",
  send: "Mesajı gönder", sending: "Gönderiliyor", privacyLink: "Gizlilik metnini okuyun",
  sentTitle: "Mesajınız ulaştı.", sentText: "Teşekkür ederim. En kısa sürede size döneceğim.",
  errName: "Lütfen adınızı yazın.", errEmail: "Lütfen geçerli bir e-posta adresi yazın.", errPhone: "Lütfen telefon numarasını kontrol edin.", errMessage: "Lütfen en az 10 karakterlik bir mesaj yazın.", errConsent: "Göndermek için lütfen onay verin.",
  errLimit: "Kısa sürede çok fazla mesaj gönderildi. Lütfen bir saat sonra tekrar deneyin.", errServer: "Mesaj gönderilemedi. Lütfen biraz sonra tekrar deneyin.", errCheck: "Lütfen işaretli alanları kontrol edin.",
  direct: "Doğrudan ulaşın", whatsapp: "WhatsApp'tan yazın", book: "Randevu seçin", hours: "Görüşme saatleri", call: "Arayın",
  notFoundTitle: "Bu sofrada bir şey yok.", notFoundText: "Aradığınız sayfa taşınmış ya da hiç olmamış olabilir.", toHome: "Ana sayfaya dönün",
  preview: "Önizleme: Bu sayfa henüz yayında değil.", rights: "Tüm hakları saklıdır.", follow: "Takip edin", view: "Gönderiyi açın", draftMissing: "Bu dilde henüz içerik yok.",
};
type Dict = typeof tr;
const en: Dict = {
  skip: "Skip to content", menu: "Menu", close: "Close", language: "Language", home: "Home",
  more: "Read more", included: "What is included?", others: "Other services", ask: "Ask about this service",
  minutes: "min read", sources: "Sources", next: "Read next", all: "All", published: "Published",
  noArticles: "There are no articles on this topic yet.", search: "Search the questions", clear: "Clear search", noResults: "No question matches your search. Try another word or write to me.", results: "{n} questions",
  tipHint: "Pick an apricot", share: "Share", copy: "Copy link", copied: "Link copied",
  name: "Your name", email: "Your email address", phone: "Phone", optional: "optional", service: "Topic", serviceAny: "Not sure yet", message: "Your message", writeTurkish: "Please write in Turkish.", messageHint: "Please don't share detailed health information here; we can talk about it in our call.",
  send: "Send message", sending: "Sending", privacyLink: "Read the privacy notice",
  sentTitle: "Your message has arrived.", sentText: "Thank you. I will get back to you as soon as I can.",
  errName: "Please enter your name.", errEmail: "Please enter a valid email address.", errPhone: "Please check the phone number.", errMessage: "Please write a message of at least 10 characters.", errConsent: "Please give your consent to send the message.",
  errLimit: "Too many messages were sent in a short time. Please try again in an hour.", errServer: "The message could not be sent. Please try again shortly.", errCheck: "Please check the marked fields.",
  direct: "Reach me directly", whatsapp: "Write on WhatsApp", book: "Choose an appointment", hours: "Hours", call: "Call",
  notFoundTitle: "Nothing on this table.", notFoundText: "The page you are looking for may have moved or never existed.", toHome: "Back to the home page",
  preview: "Preview: this page is not live yet.", rights: "All rights reserved.", follow: "Follow", view: "Open post", draftMissing: "There is no content in this language yet.",
};
const de: Dict = {
  skip: "Zum Inhalt springen", menu: "Menü", close: "Schließen", language: "Sprache", home: "Startseite",
  more: "Weiterlesen", included: "Was ist enthalten?", others: "Weitere Leistungen", ask: "Zu dieser Leistung schreiben",
  minutes: "Min. Lesezeit", sources: "Quellen", next: "Als Nächstes lesen", all: "Alle", published: "Veröffentlicht",
  noArticles: "Zu diesem Thema gibt es noch keine Beiträge.", search: "Fragen durchsuchen", clear: "Suche leeren", noResults: "Keine Frage passt zu dieser Suche. Probieren Sie ein anderes Wort oder schreiben Sie mir.", results: "{n} Fragen",
  tipHint: "Wählen Sie eine Aprikose", share: "Teilen", copy: "Link kopieren", copied: "Link kopiert",
  name: "Ihr Name", email: "Ihre E-Mail-Adresse", phone: "Telefon", optional: "freiwillig", service: "Thema", serviceAny: "Weiß ich noch nicht", message: "Ihre Nachricht", writeTurkish: "Bitte auf Türkisch schreiben.", messageHint: "Bitte teilen Sie hier keine ausführlichen Gesundheitsdaten mit; darüber sprechen wir persönlich.",
  send: "Nachricht senden", sending: "Wird gesendet", privacyLink: "Datenschutzhinweise lesen",
  sentTitle: "Ihre Nachricht ist angekommen.", sentText: "Vielen Dank. Ich melde mich so bald wie möglich bei Ihnen.",
  errName: "Bitte geben Sie Ihren Namen ein.", errEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.", errPhone: "Bitte prüfen Sie die Telefonnummer.", errMessage: "Bitte schreiben Sie mindestens 10 Zeichen.", errConsent: "Bitte stimmen Sie zu, damit die Nachricht gesendet werden kann.",
  errLimit: "Es wurden zu viele Nachrichten in kurzer Zeit gesendet. Bitte versuchen Sie es in einer Stunde erneut.", errServer: "Die Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es gleich noch einmal.", errCheck: "Bitte prüfen Sie die markierten Felder.",
  direct: "Direkt erreichen", whatsapp: "Per WhatsApp schreiben", book: "Termin auswählen", hours: "Sprechzeiten", call: "Anrufen",
  notFoundTitle: "Auf diesem Tisch steht nichts.", notFoundText: "Die gesuchte Seite wurde verschoben oder hat nie existiert.", toHome: "Zur Startseite",
  preview: "Vorschau: Diese Seite ist noch nicht veröffentlicht.", rights: "Alle Rechte vorbehalten.", follow: "Folgen", view: "Beitrag öffnen", draftMissing: "In dieser Sprache gibt es noch keinen Inhalt.",
};
const DICT = { tr, en, de };
export type SiteDict = Dict;
export const t = (lang: Lang): Dict => DICT[lang];
