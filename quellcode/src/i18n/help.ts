import type { Lang } from "@/config/languages";
type H = [string, string[]][];
export const HELP: Record<Lang, H> = {
  tr: [
    ["Bir metni nasıl değiştiririm?", ["Soldaki menüden Sayfalar'ı açın ve sayfayı seçin.", "Üstten dili seçin (Türkçe, English, Deutsch) ve metni değiştirin.", "Önizleme ile kontrol edin.", "Değişiklikleri yayınla'ya basın. Site bir dakika içinde güncellenir."]],
    ["Yeni bir yazı nasıl yayınlarım?", ["Genel bakış'ta Yazı oluştur'a basın.", "Başlık, kısa açıklama ve metni yazın. Taslak kendiliğinden kaydedilir.", "Sağda kapak görseli ve kategori seçin.", "Tek bir dil yeterli: diğer diller yayınlarken otomatik çevrilir. Çeviriyi kısaca kontrol edin.", "Yayınla'ya basın ya da ileri bir yayın tarihi seçin."]],
    ["Yeni bir sayfa nasıl eklerim?", ["Sayfalar'ı açın ve Yeni sayfa'ya basın.", "Başlık, giriş ve metni yazın.", "Bağlantının nerede görüneceğini seçin: menü, alt bilgi ya da hiçbir yer.", "Yayınla'ya basın."]],
    ["Görsel nasıl eklerim veya değiştiririm?", ["Görseller'i açın ve Görsel yükle'ye basın.", "Üç dilde kısa bir açıklama yazın ve kaydedin.", "Aynı görseli her yerde değiştirmek için üzerine tıklayın ve Görseli değiştir'i seçin."]],
    ["Gelen bir talebi nasıl yanıtlarım?", ["Talepler'i açın ve kişiye tıklayın.", "E-posta ile yanıtla'ya basın.", "Durumu Tamamlandı olarak değiştirin."]],
    ["Yanlış bir şey yaptım. Geri alabilir miyim?", ["Metinler: İçeriği açın, Değişiklik geçmişi'nden eski bir sürüm seçin.", "Silinen içerik: İlgili listede Çöp kutusu'nu açın ve Geri yükle'ye basın."]],
    ["Instagram bağlantımı nasıl eklerim?", ["Ayarlar'ı açın.", "Sosyal medya bölümüne profil adresinizi yapıştırın ve kaydedin."]],
  ],
  en: [
    ["How do I change a text?", ["Open Pages in the menu and choose the page.", "Choose the language at the top (Türkçe, English, Deutsch) and change the text.", "Check it with Preview.", "Press Publish changes. The site updates within a minute."]],
    ["How do I publish a new article?", ["Press Create article on the overview.", "Write the title, short description and text. The draft saves itself.", "Choose a cover image and category on the right.", "One language is enough: the others are translated automatically when you publish. Please check the translation briefly.", "Press Publish or choose a future publication date."]],
    ["How do I add a new page?", ["Open Pages and press New page.", "Write the title, introduction and text.", "Choose where the link appears: navigation, footer or nowhere.", "Press Publish."]],
    ["How do I add or replace an image?", ["Open Images and press Upload images.", "Write a short description in three languages and save.", "To replace an image everywhere, click it and choose Replace image."]],
    ["How do I answer a request?", ["Open Requests and click the person.", "Press Reply by email.", "Set the status to Done."]],
    ["I made a mistake. Can I undo it?", ["Texts: open the entry and choose an older version under Version history.", "Deleted entries: open Trash in the list and press Restore."]],
    ["How do I add my Instagram link?", ["Open Settings.", "Paste your profile address under Social media and save."]],
  ],
  de: [
    ["Wie ändere ich einen Text?", ["Im Menü Seiten öffnen und die Seite auswählen.", "Oben die Sprache wählen (Türkçe, English, Deutsch) und den Text ändern.", "Mit Vorschau prüfen.", "Auf Änderungen veröffentlichen klicken. Die Website aktualisiert sich innerhalb einer Minute."]],
    ["Wie veröffentliche ich einen neuen Beitrag?", ["In der Übersicht auf Beitrag erstellen klicken.", "Titel, Kurzbeschreibung und Text schreiben. Der Entwurf speichert sich selbst.", "Rechts Titelbild und Kategorie wählen.", "Eine Sprache genügt: Die anderen werden beim Veröffentlichen automatisch übersetzt. Bitte die Übersetzung kurz prüfen.", "Auf Veröffentlichen klicken oder ein späteres Datum wählen."]],
    ["Wie füge ich eine neue Seite hinzu?", ["Seiten öffnen und auf Neue Seite klicken.", "Titel, Einleitung und Text schreiben.", "Auswählen, wo der Link erscheint: Menü, Fußbereich oder nirgends.", "Auf Veröffentlichen klicken."]],
    ["Wie füge ich ein Bild hinzu oder ersetze es?", ["Bilder öffnen und auf Bilder hochladen klicken.", "Eine kurze Beschreibung in drei Sprachen eintragen und speichern.", "Um ein Bild überall auszutauschen, darauf klicken und Bild ersetzen wählen."]],
    ["Wie beantworte ich eine Anfrage?", ["Anfragen öffnen und die Person anklicken.", "Auf Per E-Mail antworten klicken.", "Den Status auf Erledigt setzen."]],
    ["Ich habe einen Fehler gemacht. Kann ich das rückgängig machen?", ["Texte: Eintrag öffnen und unter Änderungsverlauf eine ältere Version laden.", "Gelöschte Einträge: In der Liste den Papierkorb öffnen und auf Wiederherstellen klicken."]],
    ["Wie hinterlege ich meinen Instagram-Link?", ["Einstellungen öffnen.", "Die Profiladresse unter Social Media einfügen und speichern."]],
  ],
};
