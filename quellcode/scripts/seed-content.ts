/** Erstinhalte. Fließtexte in Mini-Markdown: "## " Überschrift, "- " Liste, "**fett**", Leerzeile = Absatz. */
type T = { tr: string; en: string; de: string };
type Fields = Record<string, T>;
export interface SeedItem { kind: string; key?: string; shared?: Record<string, unknown>; fields: Fields; rich?: string[]; draft?: boolean; hidden?: boolean }
const t = (tr: string, en: string, de: string): T => ({ tr, en, de });

export const IMAGES = [
  { id: "kayisilar", file: "kayisilar.jpg", folder: "food", alt: t("Beyaz masada kayısılar ve çiçekli dallar", "Apricots and flowering branches on a white table", "Aprikosen und blühende Zweige auf einem weißen Tisch") },
  { id: "meyveler", file: "meyveler.jpg", folder: "food", alt: t("Muz, çilek, mandalina ve ananas arasında bir bardak smoothie", "A glass of smoothie among bananas, strawberries, tangerines and pineapple", "Ein Glas Smoothie zwischen Bananen, Erdbeeren, Mandarinen und Ananas") },
  { id: "ekmek", file: "ekmek.jpg", folder: "food", alt: t("Ahşap masada bir dilim ekmek ve yeşil yapraklar", "A slice of bread and green leaves on a wooden table", "Eine Scheibe Brot und grüne Blätter auf einem Holztisch") },
  { id: "dilimler", file: "kayisi-dilimleri.jpg", folder: "food", alt: t("Beyaz masada bütün ve yarım kayısılar", "Whole and halved apricots on a white table", "Ganze und halbierte Aprikosen auf einem weißen Tisch") },
  { id: "ahududu", file: "ahududu.jpg", folder: "food", alt: t("Smoothie, ahududu ve mandalinalar", "Smoothie, raspberries and tangerines", "Smoothie, Himbeeren und Mandarinen") },
  { id: "yapraklar", file: "yapraklar.jpg", folder: "movement", alt: t("Yeşil yapraklar ve beyaz çiçekler", "Green leaves and white blossoms", "Grüne Blätter und weiße Blüten") },
];

export const ITEMS: SeedItem[] = [
  { kind: "page", key: "global", fields: {
    navServices: t("Hizmetler", "Services", "Leistungen"), navAbout: t("Hakkımda", "About", "Über mich"), navJournal: t("Dergi", "Journal", "Magazin"), navFaq: t("Sorular", "Questions", "Fragen"), navContact: t("İletişim", "Contact", "Kontakt"),
    ctaTitle: t("Bir sandalye çekin, konuşalım.", "Pull up a chair, let's talk.", "Nehmen Sie Platz, wir reden."),
    ctaText: t("İlk tanışma görüşmesi ücretsizdir ve sizi hiçbir şeye bağlamaz. Ne istediğinizi yazmanız yeterli.", "The first introductory call is free and commits you to nothing. Just tell me what you are looking for. We speak Turkish.", "Das erste Kennenlerngespräch ist kostenlos und unverbindlich. Schreiben Sie mir einfach, worum es Ihnen geht. Wir sprechen Türkisch."),
    ctaButton: t("Ücretsiz görüşme isteyin", "Request a free call", "Kostenloses Gespräch anfragen"),
    footerText: t("Beslenme danışmanlığı, yoga ve pilates. Türkçe, online veya yüz yüze.", "Nutrition consulting, yoga and pilates. Held in Turkish, online or in person.", "Ernährungsberatung, Yoga und Pilates. In türkischer Sprache, online oder vor Ort."),
    disclaimer: t("Bu sitedeki içerikler genel bilgilendirme amaçlıdır; tıbbi teşhis veya tedavinin yerini tutmaz. Hastalık, gebelik veya ilaç kullanımı durumunda lütfen önce doktorunuza danışın.", "The content on this site is general information and does not replace medical diagnosis or treatment. If you are ill, pregnant or taking medication, please speak to your doctor first.", "Die Inhalte dieser Website dienen der allgemeinen Information und ersetzen keine ärztliche Diagnose oder Behandlung. Bitte sprechen Sie bei Erkrankungen, in der Schwangerschaft oder bei Medikamenteneinnahme zuerst mit Ihrer Ärztin oder Ihrem Arzt."),
  } },
  { kind: "page", key: "home", shared: { heroImage: "img:kayisilar" }, fields: {
    heroTitle: t("Her şey sofrada başlar.", "It all starts at the table.", "Alles beginnt am Tisch."),
    heroText: t("Ben Müberra. Beslenme danışmanlığı, yoga ve pilatesle, günlük hayatınıza gerçekten uyan alışkanlıklar kurmanıza eşlik ediyorum.", "I'm Müberra. With nutrition consulting, yoga and pilates I help you build habits that truly fit your everyday life.", "Ich bin Müberra. Mit Ernährungsberatung, Yoga und Pilates begleite ich Sie zu Gewohnheiten, die wirklich in Ihren Alltag passen."),
    heroButton: t("Ücretsiz görüşme isteyin", "Request a free call", "Kostenloses Gespräch anfragen"),
    heroLink: t("Hizmetlere göz atın", "See the services", "Leistungen ansehen"),
    aboutTitle: t("Beslenme, yemekten çok daha fazlası. Nasıl yaşadığımızla ilgili.", "Nutrition is about much more than food. It is about how we live.", "Ernährung ist viel mehr als Essen. Es geht darum, wie wir leben."),
    aboutText: t("Bu yüzden yalnızca tabağa bakmıyorum. Nasıl hareket ettiğiniz, nasıl dinlendiğiniz ve gününüzün nasıl geçtiği de konuşmamızın bir parçası. Yasak listeleri yerine, size uyan ve uzun süre sürdürebileceğiniz bir düzen arıyoruz.", "That is why I don't look only at the plate. How you move, how you rest and what your days look like are part of the conversation too. Instead of lists of forbidden foods, we look for a rhythm that suits you and that you can keep up.", "Deshalb schaue ich nicht nur auf den Teller. Wie Sie sich bewegen, wie Sie zur Ruhe kommen und wie Ihre Tage aussehen, gehört genauso dazu. Statt Verbotslisten suchen wir einen Rhythmus, der zu Ihnen passt und den Sie lange beibehalten können."),
    aboutLink: t("Beni daha yakından tanıyın", "Get to know me", "Mehr über mich"),
    servicesTitle: t("Size nasıl eşlik edebilirim?", "How can I support you?", "Wie kann ich Sie begleiten?"),
    servicesText: t("Her hizmet tek başına da işe yarar. Birlikte ise birbirini tamamlarlar.", "Each service works on its own. Together they complement each other.", "Jede Leistung steht für sich. Zusammen ergänzen sie sich."),
    approachTitle: t("Üç adımda birlikte çalışıyoruz", "We work together in three steps", "Wir arbeiten in drei Schritten zusammen"),
    step1Title: t("Tanışma", "Getting to know you", "Kennenlernen"),
    step1Text: t("Kısa ve ücretsiz bir görüşmede ne istediğinizi dinliyorum. Birbirimize uygun olup olmadığımıza sakince karar veriyoruz.", "In a short, free call I listen to what you are looking for. Then we calmly decide whether we are a good match.", "In einem kurzen, kostenlosen Gespräch höre ich zu, worum es Ihnen geht. Dann entscheiden wir in Ruhe, ob es passt."),
    step2Title: t("Size özel plan", "Your own plan", "Ihr eigener Plan"),
    step2Text: t("Yaşınız, günlük temponuz, hareketiniz ve damak zevkiniz planı belirler. Şablon diyet listeleri yok.", "Your age, daily pace, activity and taste shape the plan. No off-the-shelf diet sheets.", "Ihr Alter, Ihr Alltag, Ihre Bewegung und Ihr Geschmack bestimmen den Plan. Keine Diätlisten von der Stange."),
    step3Title: t("Birlikte yol almak", "Walking it together", "Gemeinsam dranbleiben"),
    step3Text: t("Nelerin işlediğine bakıyor, zorlananı değiştiriyoruz. Ta ki yeni alışkanlıklar kendiliğinden gelene kadar.", "We look at what works and change what doesn't, until the new habits come naturally.", "Wir schauen, was funktioniert, und ändern, was hakt. So lange, bis die neuen Gewohnheiten von selbst laufen."),
    tipsTitle: t("Bugün için küçük bir adım seçin", "Pick a small step for today", "Wählen Sie einen kleinen Schritt für heute"),
    journalTitle: t("Dergiden", "From the journal", "Aus dem Magazin"),
    journalLink: t("Tüm yazıları okuyun", "Read all articles", "Alle Beiträge lesen"),
    voicesTitle: t("Danışanlarım anlatıyor", "In my clients' words", "Was Kundinnen und Kunden erzählen"),
    socialTitle: t("Mutfaktan ve mattan", "From the kitchen and the mat", "Aus der Küche und von der Matte"),
    seoTitle: t("Müberra Nutrition: Beslenme, Yoga ve Pilates", "Müberra Nutrition: Nutrition, Yoga and Pilates", "Müberra Nutrition: Ernährung, Yoga und Pilates"),
    seoDescription: t("Kişiye özel beslenme danışmanlığı, yoga ve pilates. Türkçe, online veya yüz yüze. İlk görüşme ücretsiz.", "Personal nutrition consulting, yoga and pilates, held in Turkish, online or in person. The first call is free.", "Persönliche Ernährungsberatung, Yoga und Pilates auf Türkisch, online oder vor Ort. Das erste Gespräch ist kostenlos."),
  } },
  { kind: "page", key: "about", rich: ["body"], fields: {
    title: t("Merhaba, ben Müberra.", "Hello, I'm Müberra.", "Hallo, ich bin Müberra."),
    lead: t("İnsanlara daha sağlıklı ve dolu bir hayata giden yolda eşlik etmek benim tutkum.", "Accompanying people towards a healthier, fuller life is my passion.", "Menschen auf dem Weg zu einem gesünderen, erfüllteren Leben zu begleiten, ist meine Leidenschaft."),
    body: t(
`Beslenme danışmanlığını, yogayı ve pilatesi bir araya getiriyorum, çünkü beden bunları birbirinden ayırmaz. İyi beslenen ama hiç dinlenmeyen biri kendini iyi hissetmez. Her gün spor yapan ama aceleyle yemek yiyen biri de öyle.

## Nasıl çalışıyorum?

Önce dinliyorum. Alışkanlıklarınızı yargılamak için değil, anlamak için soruyorum. Sonra birlikte küçük ve gerçekçi değişiklikler seçiyoruz. Bir hafta değil, uzun yıllar sürebilecek türden.

Bilgiye dayalı ama sade anlatmayı seviyorum. Moda diyetler ve mucize vaatleri burada yok.

## Kimlerle çalışıyorum?

Türkçe konuşan; sağlıklı beslenmeyi günlük hayatına yerleştirmek, daha çok hareket etmek veya kendine daha iyi bakmak isteyen herkesle.`,
`I combine nutrition consulting, yoga and pilates because the body doesn't separate them. Someone who eats well but never rests won't feel well. Nor will someone who trains every day but eats in a rush.

## How I work

First I listen. I ask about your habits to understand them, not to judge them. Then we choose small, realistic changes together. The kind that last for years, not a week.

I like to explain things simply and based on evidence. You won't find fad diets or miracle promises here.

## Who I work with

Anyone who speaks Turkish and wants to make healthy eating part of everyday life, move more or take better care of themselves.`,
`Ich verbinde Ernährungsberatung, Yoga und Pilates, weil der Körper das nicht voneinander trennt. Wer gut isst, aber nie zur Ruhe kommt, fühlt sich nicht wohl. Wer täglich trainiert, aber im Stehen isst, auch nicht.

## So arbeite ich

Zuerst höre ich zu. Ich frage nach Ihren Gewohnheiten, um sie zu verstehen, nicht um sie zu bewerten. Dann wählen wir gemeinsam kleine, realistische Veränderungen. Solche, die Jahre halten und nicht nur eine Woche.

Ich erkläre gern einfach und auf Grundlage gesicherten Wissens. Modediäten und Wunderversprechen gibt es hier nicht.

## Mit wem ich arbeite

Mit allen, die Türkisch sprechen und gesunde Ernährung in ihren Alltag holen, sich mehr bewegen oder besser für sich sorgen möchten.`),
    valuesTitle: t("Nelere inanıyorum?", "What I believe in", "Woran ich glaube"),
    values: t(
`Yasak yok | Hiçbir yiyecek tek başına iyi ya da kötü değildir. Önemli olan bütün.
Küçük adımlar | Sürdürebildiğiniz küçük bir değişiklik, yarım kalan büyük bir plandan değerlidir.
Kültürünüz masada | Mercimek çorbası, zeytinyağlılar, bayram sofraları planın parçasıdır.
Dürüstlük | Bir konu doktorunuzun alanına giriyorsa bunu açıkça söylerim.`,
`Nothing is forbidden | No single food is good or bad on its own. The whole picture counts.
Small steps | A small change you can keep is worth more than a big plan you abandon.
Your culture is at the table | Lentil soup, olive oil dishes and holiday feasts are part of the plan.
Honesty | If something belongs with your doctor, I will tell you so.`,
`Keine Verbote | Kein Lebensmittel ist für sich genommen gut oder schlecht. Es zählt das Ganze.
Kleine Schritte | Eine kleine Veränderung, die bleibt, ist mehr wert als ein großer Plan, der liegen bleibt.
Ihre Kultur sitzt mit am Tisch | Linsensuppe, Olivenölgerichte und Festessen gehören zum Plan.
Ehrlichkeit | Wenn etwas in ärztliche Hände gehört, sage ich das offen.`),
    qualTitle: t("Eğitim ve sertifikalar", "Training and certificates", "Ausbildungen und Zertifikate"),
    qualifications: t("", "", ""),
    seoTitle: t("Müberra kimdir? Yaklaşımım ve ilkelerim", "About Müberra: my approach and values", "Über Müberra: Ansatz und Werte"),
    seoDescription: t("Beslenme danışmanlığı, yoga ve pilatesi neden bir araya getirdiğimi ve nasıl çalıştığımı okuyun.", "Read why I combine nutrition consulting, yoga and pilates, and how I work.", "Lesen Sie, warum ich Ernährungsberatung, Yoga und Pilates verbinde und wie ich arbeite."),
  } },
  { kind: "page", key: "services", fields: {
    title: t("Hizmetler", "Services", "Leistungen"),
    lead: t("Tek bir konudan başlayabilir ya da hepsini birleştirebilirsiniz. Görüşmeler Türkçe, online veya yüz yüze yapılır.", "Start with one topic or combine them all. Sessions are held in Turkish, online or in person.", "Beginnen Sie mit einem Thema oder verbinden Sie alles miteinander. Die Termine finden auf Türkisch statt, online oder vor Ort."),
    note: t("Hizmetlerim tıbbi teşhis veya tedavi içermez ve onların yerini tutmaz.", "My services do not include medical diagnosis or treatment and do not replace them.", "Meine Leistungen umfassen keine medizinische Diagnostik oder Therapie und ersetzen diese nicht."),
    seoTitle: t("Beslenme danışmanlığı, yoga ve pilates", "Nutrition consulting, yoga and pilates", "Ernährungsberatung, Yoga und Pilates"),
    seoDescription: t("Kişisel beslenme danışmanlığı, yoga ve meditasyon, pilates ve hareket: online veya yüz yüze.", "Personal nutrition consulting, yoga and meditation, pilates and movement: online or in person.", "Persönliche Ernährungsberatung, Yoga und Meditation, Pilates und Bewegung: online oder vor Ort."),
  } },
  { kind: "page", key: "journal", fields: {
    title: t("Dergi", "Journal", "Magazin"),
    lead: t("Beslenme, hareket ve günlük hayat üzerine; abartısız ve kaynaklı yazılar.", "On food, movement and everyday life: down to earth and with sources.", "Über Ernährung, Bewegung und Alltag: bodenständig und mit Quellen."),
    seoTitle: t("Dergi: beslenme ve yaşam yazıları", "Journal: articles on nutrition and living", "Magazin: Beiträge über Ernährung und Leben"),
    seoDescription: t("Günlük beslenme, vitaminler, yaygın mitler, yoga ve pilates üzerine anlaşılır yazılar.", "Clear articles on everyday eating, vitamins, common myths, yoga and pilates.", "Verständliche Beiträge zu Alltagsernährung, Vitaminen, Ernährungsmythen, Yoga und Pilates."),
  } },
  { kind: "page", key: "faq", fields: {
    title: t("Sorularınız", "Your questions", "Ihre Fragen"),
    lead: t("Aradığınızı yazın ya da bir konu seçin. Bulamazsanız bana doğrudan sorun.", "Type what you are looking for or choose a topic. If it isn't here, ask me directly.", "Tippen Sie ein, was Sie suchen, oder wählen Sie ein Thema. Wenn nichts passt, fragen Sie mich direkt."),
    seoTitle: t("Sık sorulan sorular", "Frequently asked questions", "Häufige Fragen"),
    seoDescription: t("İlk görüşme, online danışmanlık, kişisel plan ve ders seviyeleri hakkında yanıtlar.", "Answers about the first call, online consulting, personal plans and class levels.", "Antworten zu Erstgespräch, Online-Beratung, persönlichem Plan und Kursniveau."),
  } },
  { kind: "page", key: "contact", fields: {
    title: t("Bana yazın", "Write to me", "Schreiben Sie mir"),
    lead: t("Kısaca ne aradığınızı anlatın. İlk görüşme ücretsiz ve bağlayıcı değildir.", "Tell me briefly what you are looking for. I speak Turkish, so please write to me in Turkish. The first call is free and non-binding.", "Erzählen Sie kurz, wonach Sie suchen. Ich spreche Türkisch, bitte schreiben Sie mir deshalb auf Türkisch. Das erste Gespräch ist kostenlos und unverbindlich."),
    formTitle: t("Görüşme isteği", "Request a call", "Gespräch anfragen"),
    consent: t("Bilgilerimin talebimi yanıtlamak için işlenmesini kabul ediyorum. Onayımı istediğim zaman geri çekebilirim.", "I agree that my details are processed to answer my request. I can withdraw this consent at any time.", "Ich willige ein, dass meine Angaben zur Beantwortung meiner Anfrage verarbeitet werden. Die Einwilligung kann ich jederzeit widerrufen."),
    seoTitle: t("İletişim ve ücretsiz ilk görüşme", "Contact and free first call", "Kontakt und kostenloses Erstgespräch"),
    seoDescription: t("Müberra ile ücretsiz bir tanışma görüşmesi isteyin. Görüşmeler Türkçe yapılır.", "Request a free introductory call with Müberra. All conversations are in Turkish.", "Fragen Sie ein kostenloses Kennenlerngespräch mit Müberra an. Alle Gespräche finden auf Türkisch statt."),
  } },
  { kind: "page", key: "imprint", rich: ["body"], fields: {
    title: t("Künye", "Imprint", "Impressum"),
    body: t(
`## Hizmet sağlayıcı

Müberra Nutrition
Müberra Gödren
Karşıyaka, İzmir, Türkiye

## İletişim

E-posta: mueberra@gmail.com

## Fotoğraflar

Lum3n, Element5 Digital ve Lukas Blazek (Pexels)`,
`## Service provider

Müberra Nutrition
Müberra Gödren
Karşıyaka, Izmir, Türkiye

## Contact

Email: mueberra@gmail.com

## Photos

Lum3n, Element5 Digital and Lukas Blazek (Pexels)`,
`## Diensteanbieter

Müberra Nutrition
Müberra Gödren
Karşıyaka, Izmir, Türkei

## Kontakt

E-Mail: mueberra@gmail.com

## Fotos

Lum3n, Element5 Digital und Lukas Blazek (Pexels)`),
    seoTitle: t("Künye", "Imprint", "Impressum"), seoDescription: t("Müberra Nutrition yasal bilgileri.", "Legal details of Müberra Nutrition.", "Rechtliche Angaben zu Müberra Nutrition."),
  } },
  { kind: "page", key: "privacy", rich: ["body"], fields: {
    title: t("Gizlilik", "Privacy", "Datenschutz"),
    body: t(
`## Sorumlu

Müberra Gödren, Karşıyaka, İzmir, Türkiye
mueberra@gmail.com

## Barındırma

Bu site Cloudflare Pages üzerinde yayınlanır (Cloudflare, Inc., ABD). Güncel içerikler ve görseller Supabase üzerinden yüklenir (Supabase, Inc., ABD). Siteyi açtığınızda bu hizmet sağlayıcılar, siteyi gösterebilmek ve korumak için IP adresinizi işler.

## İletişim formu

Formu gönderdiğinizde adınız, e-posta adresiniz, isteğe bağlı telefon numaranız, sitedeki diliniz, hizmet seçiminiz ile mesajınız Supabase veritabanına kaydedilir. Bu bilgiler yalnızca talebinizi yanıtlamak için kullanılır ve 6 ay sonra otomatik olarak silinir.

## Kötüye kullanımdan korunma

Formu korumak için IP adresinizden geri döndürülemeyen bir kod oluşturulur ve birkaç gün içinde silinir. IP adresinin kendisi bizim tarafımızdan kaydedilmez.

## E-posta

Bana e-posta yazarsanız, gönderdiğiniz bilgiler yalnızca talebinizi yanıtlamak için kullanılır. Posta kutusu Google Gmail üzerindedir.

## Çerezler

Bu site ziyaretçiler için çerez, izleme veya reklam aracı kullanmaz. Yazı tipleri sitenin kendisinden yüklenir.`,
`## Controller

Müberra Gödren, Karşıyaka, Izmir, Türkiye
mueberra@gmail.com

## Hosting

This site is hosted on Cloudflare Pages (Cloudflare, Inc., USA). Current content and images are loaded from Supabase (Supabase, Inc., USA). When you open the site, these providers process your IP address in order to display and protect it.

## Contact form

When you send the form, your name, email address, optional phone number, website language, chosen service and your message are stored in a Supabase database. They are used only to answer your request and are deleted automatically after 6 months.

## Protection against abuse

To protect the form, an irreversible code is derived from your IP address and deleted within a few days. We do not store the IP address itself.

## Email

If you email me, the details you send are used only to answer your request. The mailbox is hosted by Google Gmail.

## Cookies

This site uses no cookies, tracking or advertising tools for visitors. Fonts are loaded from the site itself.`,
`## Verantwortliche Stelle

Müberra Gödren, Karşıyaka, Izmir, Türkei
mueberra@gmail.com

## Hosting

Diese Website liegt bei Cloudflare Pages (Cloudflare, Inc., USA). Aktuelle Inhalte und Bilder werden von Supabase geladen (Supabase, Inc., USA). Beim Aufruf verarbeiten diese Anbieter Ihre IP-Adresse, um die Website anzuzeigen und zu schützen.

## Kontaktformular

Beim Absenden werden Name, E-Mail-Adresse, freiwillig die Telefonnummer, die Sprache der Website, die gewählte Leistung und Ihre Nachricht in einer Supabase-Datenbank gespeichert. Die Angaben dienen nur der Beantwortung Ihrer Anfrage und werden nach 6 Monaten automatisch gelöscht.

## Schutz vor Missbrauch

Zum Schutz des Formulars wird aus Ihrer IP-Adresse ein nicht umkehrbarer Code gebildet und innerhalb weniger Tage gelöscht. Die IP-Adresse selbst speichern wir nicht.

## E-Mail

Wenn Sie mir eine E-Mail schreiben, werden Ihre Angaben nur zur Beantwortung Ihrer Anfrage verwendet. Das Postfach liegt bei Google Gmail.

## Cookies

Diese Website setzt für Besucher keine Cookies, kein Tracking und keine Werbedienste ein. Schriften werden von der Website selbst geladen.`),
    seoTitle: t("Gizlilik", "Privacy", "Datenschutz"), seoDescription: t("Kişisel verilerinizin nasıl işlendiği.", "How your personal data is processed.", "Wie Ihre personenbezogenen Daten verarbeitet werden."),
  } },
  { kind: "page", key: "terms", draft: true, rich: ["body"], fields: {
    title: t("Koşullar", "Terms", "AGB"),
    body: t("**TASLAK: yayınlanmadı.** Eski sitede iptal için 24 saat, ön ödeme (havale, kredi kartı, PayPal) ve Alman hukuku belirtilmişti. Lütfen onaylayın ve hukuken kontrol ettirin.",
      "**DRAFT: not published.** The previous site stated 24 hours' notice for cancellations, payment in advance (bank transfer, credit card, PayPal) and German law. Please confirm and have this reviewed legally.",
      "**ENTWURF: nicht veröffentlicht.** Auf der bisherigen Website standen 24 Stunden Absagefrist, Vorauszahlung (Überweisung, Kreditkarte, PayPal) und deutsches Recht. Bitte bestätigen und rechtlich prüfen lassen."),
  } },

  { kind: "service", shared: { image: "img:meyveler", tone: "kayisi" }, rich: ["body"], fields: {
    title: t("Beslenme danışmanlığı", "Nutrition consulting", "Ernährungsberatung"),
    teaser: t("Yaşam tarzınıza ve damak zevkinize göre hazırlanan, sürdürebileceğiniz kişisel bir beslenme planı.", "A personal eating plan shaped around your lifestyle and taste, one you can actually keep up.", "Ein persönlicher Ernährungsplan, der zu Ihrem Alltag und Geschmack passt und den Sie durchhalten."),
    body: t(
`Kalori saymak zorunda değilsiniz. Birlikte ne yediğinize, ne zaman yediğinize ve neden öyle yediğinize bakıyoruz. Buradan size özel, uygulanabilir bir plan çıkıyor.

## Hangi konularda?

- Günlük hayatta dengeli beslenme
- Düzenli öğünler ve alışveriş planı
- Etiket okuma, vitamin ve mineraller
- Aile sofrası, iş yeri ve seyahatte beslenme

Beslenme günlüğü tutmak zorunlu değildir, ama isterseniz birlikte değerlendiririz.`,
`You don't have to count calories. Together we look at what you eat, when you eat and why. From that comes a practical plan made for you.

## What we can cover

- Balanced eating in everyday life
- Regular meals and shopping plans
- Reading labels, vitamins and minerals
- Eating at the family table, at work and on the road

Keeping a food diary is not required, but if you like we can go through one together.`,
`Kalorien zählen müssen Sie nicht. Gemeinsam schauen wir, was Sie essen, wann Sie essen und warum. Daraus entsteht ein umsetzbarer Plan, der für Sie gemacht ist.

## Mögliche Themen

- Ausgewogen essen im Alltag
- Regelmäßige Mahlzeiten und Einkaufsplanung
- Etiketten verstehen, Vitamine und Mineralstoffe
- Essen am Familientisch, bei der Arbeit und unterwegs

Ein Ernährungstagebuch ist keine Pflicht. Wenn Sie möchten, werten wir es gemeinsam aus.`),
    points: t("Kişisel görüşme, online veya yüz yüze\nYaşınıza, hareketinize ve hedeflerinize göre plan\nPlanın birlikte gözden geçirilmesi", "Personal session, online or in person\nA plan based on your age, activity and goals\nReviewing the plan together", "Persönliches Gespräch, online oder vor Ort\nPlan nach Alter, Bewegung und Zielen\nGemeinsames Nachjustieren des Plans"),
  } },
  { kind: "service", shared: { image: "img:yapraklar", tone: "nane" }, rich: ["body"], fields: {
    title: t("Yoga ve meditasyon", "Yoga and meditation", "Yoga und Meditation"),
    teaser: t("Bedeninizi daha iyi hissetmek ve zihninizi dinlendirmek için, her seviyeye uygun seanslar.", "Sessions for every level, to feel your body better and give your mind a rest.", "Einheiten für jedes Niveau, um den Körper besser zu spüren und den Kopf zur Ruhe zu bringen."),
    body: t(
`Yoga için esnek olmanız gerekmez. Nefesle başlıyor, bedeninizin bugün neye izin verdiğine bakıyoruz.

## Bir seans nasıl geçer?

- Kısa bir varış ve nefes çalışması
- Seviyenize uygun duruşlar
- Sakin bir kapanış veya kısa meditasyon

Bir sakatlığınız veya rahatsızlığınız varsa lütfen önce doktorunuza sorun ve bana bildirin.`,
`You don't need to be flexible to do yoga. We begin with the breath and see what your body allows today.

## What a session looks like

- Arriving and a short breathing practice
- Postures that suit your level
- A calm close or short meditation

If you have an injury or a medical condition, please ask your doctor first and let me know.`,
`Für Yoga müssen Sie nicht beweglich sein. Wir beginnen mit dem Atem und schauen, was Ihr Körper heute zulässt.

## So läuft eine Einheit ab

- Ankommen und eine kurze Atemübung
- Haltungen, die zu Ihrem Niveau passen
- Ein ruhiger Ausklang oder eine kurze Meditation

Bei Verletzungen oder Beschwerden fragen Sie bitte zuerst Ihre Ärztin oder Ihren Arzt und sagen Sie mir Bescheid.`),
    points: t("Başlangıçtan ileri seviyeye\nNefes, duruş ve dinlenme\nOnline veya yüz yüze", "From beginner to advanced\nBreath, posture and rest\nOnline or in person", "Vom Einstieg bis fortgeschritten\nAtem, Haltung und Entspannung\nOnline oder vor Ort"),
  } },
  { kind: "service", shared: { tone: "defne" }, rich: ["body"], fields: {
    title: t("Pilates ve hareket", "Pilates and movement", "Pilates und Bewegung"),
    teaser: t("Pilates ve fonksiyonel egzersizlerle, kondisyonunuza göre hazırlanan hareket programları.", "Movement programmes built around your fitness, with pilates and functional exercises.", "Bewegungsprogramme mit Pilates und funktionellen Übungen, abgestimmt auf Ihre Fitness."),
    body: t(
`Pilates, gövde kaslarını sakin ve kontrollü hareketlerle çalıştırır. Amaç yorulmak değil, hareketi doğru hissetmektir.

## Programda neler var?

- Karın, sırt ve kalça için temel egzersizler
- Denge ve duruş çalışmaları
- Evde tek başınıza yapabileceğiniz kısa diziler

Programı kondisyonunuza göre kuruyor, siz ilerledikçe geliştiriyoruz.`,
`Pilates trains the muscles of your core with calm, controlled movements. The aim is not exhaustion but feeling the movement properly.

## What the programme includes

- Basic exercises for abdomen, back and hips
- Work on balance and posture
- Short routines you can do on your own at home

We set the programme to your fitness and develop it as you progress.`,
`Pilates trainiert die Rumpfmuskulatur mit ruhigen, kontrollierten Bewegungen. Es geht nicht um Erschöpfung, sondern darum, die Bewegung richtig zu spüren.

## Das gehört zum Programm

- Grundübungen für Bauch, Rücken und Hüfte
- Arbeit an Gleichgewicht und Haltung
- Kurze Abläufe, die Sie allein zu Hause machen können

Wir richten das Programm nach Ihrer Fitness aus und entwickeln es mit Ihnen weiter.`),
    points: t("Kondisyonunuza göre program\nEv için kısa egzersiz dizileri\nHer seviyeye uygun", "A programme matched to your fitness\nShort routines for home\nSuitable for every level", "Programm passend zu Ihrer Fitness\nKurze Übungsabläufe für zu Hause\nFür jedes Niveau geeignet"),
  } },
  { kind: "service", draft: true, shared: { image: "img:ekmek", tone: "nane" }, rich: ["body"], fields: {
    title: t("Kilo yönetimi", "Weight management", "Gewichtsmanagement"),
    teaser: t("TASLAK: Bu hizmeti sunuyorsanız metni tamamlayıp yayınlayın.", "DRAFT: If you offer this service, complete the text and publish it.", "ENTWURF: Wenn Sie diese Leistung anbieten, Text ergänzen und veröffentlichen."),
  } },
  { kind: "service", draft: true, shared: { image: "img:meyveler", tone: "nar" }, rich: ["body"], fields: {
    title: t("Bağırsak dostu beslenme", "Gut-friendly eating", "Darmfreundliche Ernährung"),
    teaser: t("TASLAK: Yalnızca niteliğiniz belgelenebiliyorsa yayınlayın. Tedavi vaadi içermemelidir.", "DRAFT: Publish only if your qualification can be documented. Must not promise treatment.", "ENTWURF: Nur veröffentlichen, wenn die Qualifikation belegbar ist. Kein Heilversprechen."),
  } },

  { kind: "category", key: "beslenme", shared: { tone: "kayisi" }, fields: { title: t("Sağlıklı beslenme", "Healthy eating", "Gesunde Ernährung"), description: t("Günlük hayatta uygulanabilir beslenme bilgisi.", "Nutrition knowledge you can use every day.", "Ernährungswissen, das im Alltag funktioniert.") } },
  { kind: "category", key: "vitaminler", shared: { tone: "nar" }, fields: { title: t("Vitamin ve mineraller", "Vitamins and minerals", "Vitamine und Mineralstoffe"), description: t("Hangi besin neyi sağlar?", "Which food provides what?", "Welches Lebensmittel liefert was?") } },
  { kind: "category", key: "mitler", shared: { tone: "nane" }, fields: { title: t("Beslenme mitleri", "Nutrition myths", "Ernährungsmythen"), description: t("Sık duyulan iddialara sakin bir bakış.", "A calm look at claims you often hear.", "Ein ruhiger Blick auf oft gehörte Behauptungen.") } },
  { kind: "category", key: "hareket", shared: { tone: "defne" }, fields: { title: t("Yoga ve hareket", "Yoga and movement", "Yoga und Bewegung"), description: t("Matta ve günlük hayatta hareket.", "Movement on the mat and in daily life.", "Bewegung auf der Matte und im Alltag.") } },

  { kind: "article", shared: { image: "img:dilimler", category: "category:beslenme", featured: true }, rich: ["body"], fields: {
    title: t("Tabağın yarısı renkli olsun", "Make half your plate colourful", "Die Hälfte des Tellers darf bunt sein"),
    teaser: t("Sağlıklı beslenmek için karmaşık kurallara gerek yok. Beş basit alışkanlık iyi bir başlangıçtır.", "Healthy eating doesn't need complicated rules. Five simple habits are a good start.", "Gesund essen braucht keine komplizierten Regeln. Fünf einfache Gewohnheiten sind ein guter Anfang."),
    body: t(
`Beslenme önerileri çoğu zaman yasaklarla başlar. Oysa neyi eklediğinize bakmak daha kolaydır. Tabağınızın yarısını sebze ve meyveye ayırın; gerisi kendiliğinden dengelenmeye başlar.

## Beş alışkanlık

- **Renk ekleyin.** Alman Beslenme Derneği günde beş porsiyon sebze ve meyve önerir. Bir porsiyon yaklaşık bir avuçtur.
- **Tam tahılı seçin.** Esmer ekmek, bulgur ve yulaf daha çok lif içerir ve uzun süre tok tutar.
- **Baklagilleri unutmayın.** Mercimek, nohut ve fasulye haftada en az bir kez sofrada olsun. Türk mutfağı burada büyük avantaj sağlar.
- **Su için.** Sağlıklı yetişkinler için günde yaklaşık 1,5 litre su veya şekersiz çay iyi bir ölçüdür.
- **Acele etmeyin.** Yavaş yemek, doyduğunuzu fark etmenizi kolaylaştırır.

## Nereden başlamalı?

Beşinden yalnızca birini seçin ve iki hafta deneyin. Oturduğunda bir sonrakine geçin. Küçük ve kalıcı değişiklikler, kısa süren büyük planlardan daha çok işe yarar.`,
`Eating advice often starts with what is forbidden. Looking at what you add is much easier. Give half your plate to vegetables and fruit, and the rest starts to balance itself.

## Five habits

- **Add colour.** The German Nutrition Society recommends five portions of vegetables and fruit a day. One portion is roughly a handful.
- **Choose whole grains.** Wholemeal bread, bulgur and oats contain more fibre and keep you full for longer.
- **Remember pulses.** Lentils, chickpeas and beans should be on the table at least once a week. Turkish cooking has a real advantage here.
- **Drink water.** For healthy adults, around 1.5 litres of water or unsweetened tea a day is a good guide.
- **Take your time.** Eating slowly makes it easier to notice when you are full.

## Where to begin

Pick just one of the five and try it for two weeks. Once it sticks, move on to the next. Small lasting changes do more than big plans that fade quickly.`,
`Ernährungstipps beginnen oft mit Verboten. Dabei ist es leichter, auf das zu schauen, was dazukommt. Geben Sie Gemüse und Obst die Hälfte des Tellers, und der Rest gleicht sich fast von selbst aus.

## Fünf Gewohnheiten

- **Farbe dazu.** Die Deutsche Gesellschaft für Ernährung empfiehlt fünf Portionen Gemüse und Obst am Tag. Eine Portion ist etwa eine Handvoll.
- **Vollkorn wählen.** Vollkornbrot, Bulgur und Haferflocken enthalten mehr Ballaststoffe und halten länger satt.
- **An Hülsenfrüchte denken.** Linsen, Kichererbsen und Bohnen gehören mindestens einmal pro Woche auf den Tisch. Die türkische Küche ist hier klar im Vorteil.
- **Wasser trinken.** Für gesunde Erwachsene sind rund 1,5 Liter Wasser oder ungesüßter Tee am Tag ein guter Richtwert.
- **Zeit lassen.** Wer langsam isst, merkt leichter, wann er satt ist.

## Womit anfangen?

Wählen Sie nur einen der fünf Punkte und probieren Sie ihn zwei Wochen lang aus. Wenn er sitzt, kommt der nächste. Kleine, bleibende Veränderungen bringen mehr als große Pläne, die schnell verpuffen.`),
    sources: t("DGE: Gut essen und trinken (2024) | https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/", "DGE: Eat and drink well (2024) | https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/", "DGE: Gut essen und trinken (2024) | https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/"),
  } },
  { kind: "article", shared: { image: "img:ahududu", category: "category:vitaminler" }, rich: ["body"], fields: {
    title: t("Süper gıda diye bir şey var mı?", "Is there such a thing as a superfood?", "Gibt es überhaupt Superfoods?"),
    teaser: t("Yaban mersini, ıspanak, ceviz: Bu besinler gerçekten değerli. Ama tek başlarına mucize yaratmazlar.", "Blueberries, spinach, walnuts: these foods really are valuable. But none of them works miracles alone.", "Heidelbeeren, Spinat, Walnüsse: Diese Lebensmittel sind wertvoll. Aber keines wirkt allein Wunder."),
    body: t(
`„Süper gıda“ bilimsel bir terim değil, bir pazarlama sözcüğüdür. Yine de bu adla anılan birçok besin gerçekten zengindir. Üstelik çoğu pahalı veya egzotik değildir.

## Tanıdık beş besin

- **Yaban mersini:** C vitamini, lif ve renk veren bitkisel maddeler içerir.
- **Ispanak:** Folat ve K vitamini kaynağıdır. İçindeki demir, limon gibi C vitamini içeren besinlerle daha iyi emilir.
- **Somon:** Omega-3 yağ asitleri ve D vitamini sağlar.
- **Avokado:** Doymamış yağlar ve lif içerir.
- **Ceviz:** Bitkisel omega-3 kaynağıdır. Günde küçük bir avuç kuruyemiş yeterlidir.

## Asıl mesele çeşitlilik

Hiçbir besin, geri kalan beslenmenin eksiklerini kapatmaz. Mevsiminde ve çeşitli yemek, tek bir ürüne güvenmekten iyidir. Besin takviyesi düşünüyorsanız önce doktorunuzla konuşun.`,
`"Superfood" is a marketing word, not a scientific term. Still, many foods with that label really are rich in nutrients. And most of them are neither expensive nor exotic.

## Five familiar foods

- **Blueberries** contain vitamin C, fibre and the plant compounds that give them their colour.
- **Spinach** is a source of folate and vitamin K. Its iron is absorbed better together with foods rich in vitamin C, such as lemon.
- **Salmon** provides omega-3 fatty acids and vitamin D.
- **Avocado** contains unsaturated fats and fibre.
- **Walnuts** are a plant source of omega-3. A small handful of nuts a day is enough.

## Variety is what counts

No single food makes up for gaps in the rest of your diet. Eating seasonally and with variety beats relying on one product. If you are considering supplements, talk to your doctor first.`,
`„Superfood“ ist ein Marketingwort und kein wissenschaftlicher Begriff. Viele Lebensmittel mit diesem Etikett sind trotzdem reich an Nährstoffen. Und die meisten sind weder teuer noch exotisch.

## Fünf gute Bekannte

- **Heidelbeeren** enthalten Vitamin C, Ballaststoffe und die Pflanzenstoffe, die ihnen ihre Farbe geben.
- **Spinat** liefert Folat und Vitamin K. Sein Eisen wird zusammen mit Vitamin-C-reichen Lebensmitteln wie Zitrone besser aufgenommen.
- **Lachs** liefert Omega-3-Fettsäuren und Vitamin D.
- **Avocado** enthält ungesättigte Fette und Ballaststoffe.
- **Walnüsse** sind eine pflanzliche Omega-3-Quelle. Eine kleine Handvoll Nüsse am Tag genügt.

## Entscheidend ist die Vielfalt

Kein einzelnes Lebensmittel gleicht aus, was sonst fehlt. Saisonal und abwechslungsreich zu essen ist besser, als sich auf ein Produkt zu verlassen. Wenn Sie über Nahrungsergänzung nachdenken, sprechen Sie zuerst mit Ihrer Ärztin oder Ihrem Arzt.`),
  } },
  { kind: "article", shared: { image: "img:ekmek", category: "category:mitler" }, rich: ["body"], fields: {
    title: t("Ekmek kilo aldırır mı? Beş mit", "Does bread make you gain weight? Five myths", "Macht Brot dick? Fünf Mythen"),
    teaser: t("Karbonhidrat, yağ, detoks, kahvaltı ve organik: Sık duyduğumuz beş cümleye daha yakından bakalım.", "Carbs, fat, detox, breakfast and organic: a closer look at five sentences we hear all the time.", "Kohlenhydrate, Fett, Detox, Frühstück und Bio: fünf oft gehörte Sätze aus der Nähe betrachtet."),
    body: t(
`Beslenme hakkında herkesin bir fikri var. Bazıları o kadar sık tekrarlanır ki doğru sanılır.

## „Karbonhidrat kilo aldırır“

Kiloyu belirleyen tek bir besin grubu değil, uzun vadedeki toplam enerji dengesidir. Tam tahıllar, sebzeler ve baklagiller iyi karbonhidrat kaynaklarıdır.

## „Yağsız olan daha sağlıklıdır“

Vücudun yağa ihtiyacı vardır. Zeytinyağı, kuruyemiş ve balık iyi seçimlerdir. „Light“ ürünlerde ise yağın yerini bazen şeker alır.

## „Detoks vücudu temizler“

Sağlıklı bir vücutta bu işi karaciğer ve böbrekler zaten yapar. Detoks kürlerinin yararı güvenilir biçimde kanıtlanmamıştır.

## „Kahvaltıyı atlamak zayıflatır“

Kimi insan kahvaltıyla, kimi kahvaltısız daha iyi hisseder. Kilo için belirleyici olan tek bir öğün değil, günün bütünüdür.

## „Organikse kalorisi azdır“

Organik, ürünün nasıl yetiştirildiğini anlatır; kalorisini değil. Organik bir kurabiye de kurabiyedir.`,
`Everyone has an opinion about food. Some are repeated so often that they sound true.

## "Carbs make you gain weight"

Weight depends on your overall energy balance over time, not on a single food group. Whole grains, vegetables and pulses are good sources of carbohydrates.

## "Fat-free is healthier"

The body needs fat. Olive oil, nuts and fish are good choices. In "light" products, sugar sometimes takes the place of fat.

## "Detox cleanses the body"

In a healthy body the liver and kidneys already do that job. There is no reliable proof that detox cures are of benefit.

## "Skipping breakfast makes you slim"

Some people feel better with breakfast, others without. What matters for weight is the whole day, not one meal.

## "Organic means fewer calories"

Organic describes how something was grown, not how many calories it has. An organic biscuit is still a biscuit.`,
`Zum Essen hat jeder eine Meinung. Manche Sätze hört man so oft, dass sie wahr klingen.

## „Kohlenhydrate machen dick“

Das Gewicht hängt von der gesamten Energiebilanz über längere Zeit ab, nicht von einer einzelnen Nährstoffgruppe. Vollkorn, Gemüse und Hülsenfrüchte sind gute Kohlenhydratquellen.

## „Fettfrei ist gesünder“

Der Körper braucht Fett. Olivenöl, Nüsse und Fisch sind eine gute Wahl. In „Light“-Produkten ersetzt manchmal Zucker das Fett.

## „Detox reinigt den Körper“

Bei gesunden Menschen erledigen das bereits Leber und Nieren. Ein Nutzen von Detox-Kuren ist nicht verlässlich belegt.

## „Ohne Frühstück nimmt man ab“

Manche fühlen sich mit Frühstück wohler, andere ohne. Für das Gewicht zählt der ganze Tag, nicht eine einzelne Mahlzeit.

## „Bio hat weniger Kalorien“

Bio beschreibt, wie etwas erzeugt wurde, nicht wie viele Kalorien es hat. Ein Biokeks bleibt ein Keks.`),
  } },
  { kind: "article", shared: { image: "img:yapraklar", category: "category:hareket" }, rich: ["body"], fields: {
    title: t("Yogaya başlarken bilmeniz gerekenler", "What to know when starting yoga", "Was Sie zum Yoga-Einstieg wissen sollten"),
    teaser: t("Esnek değilseniz de olur. İlk haftalar için birkaç sade öneri.", "You don't have to be flexible. A few simple tips for the first weeks.", "Beweglich müssen Sie nicht sein. Ein paar einfache Hinweise für die ersten Wochen."),
    body: t(
`Yoga, nefesi ve hareketi bir araya getiren çok eski bir uygulamadır. Birçok kişi düzenli çalışınca kendini daha esnek ve daha sakin hissettiğini anlatır. Bunun için saatler gerekmez.

## İlk haftalar için

- **Kısa başlayın.** Haftada iki kez yirmi dakika iyi bir başlangıçtır.
- **Nefesi izleyin.** Nefesiniz sıkışıyorsa duruştan biraz geri çekilin.
- **Ağrıya karşı çalışmayın.** Gerilme hissi normaldir, keskin ağrı değildir.
- **Yardımcı kullanın.** Yastık, battaniye veya sandalye işinizi kolaylaştırır.

## Ne kadar hareket yeterli?

Dünya Sağlık Örgütü yetişkinlere haftada en az 150 dakika orta tempolu hareket ve iki gün kas güçlendirici egzersiz önerir. Yoga bunun güzel bir parçası olabilir; yürüyüş de öyle.`,
`Yoga is a very old practice that brings breath and movement together. Many people say regular practice makes them feel more supple and calmer. It doesn't take hours.

## For the first weeks

- **Start short.** Twenty minutes twice a week is a good beginning.
- **Follow your breath.** If it feels tight, ease out of the pose a little.
- **Don't work against pain.** A stretch is normal, sharp pain is not.
- **Use props.** A cushion, blanket or chair makes things easier.

## How much movement is enough?

The World Health Organization recommends at least 150 minutes of moderate activity a week for adults, plus muscle-strengthening exercise on two days. Yoga can be a lovely part of that, and so can walking.`,
`Yoga ist eine sehr alte Praxis, die Atem und Bewegung verbindet. Viele Menschen erzählen, dass sie sich durch regelmäßiges Üben beweglicher und ruhiger fühlen. Dafür braucht es keine Stunden.

## Für die ersten Wochen

- **Kurz beginnen.** Zweimal pro Woche zwanzig Minuten sind ein guter Anfang.
- **Dem Atem folgen.** Wird er eng, gehen Sie ein Stück aus der Haltung heraus.
- **Nicht gegen Schmerz arbeiten.** Dehnung ist normal, stechender Schmerz nicht.
- **Hilfsmittel nutzen.** Kissen, Decke oder Stuhl machen vieles leichter.

## Wie viel Bewegung reicht?

Die Weltgesundheitsorganisation empfiehlt Erwachsenen mindestens 150 Minuten moderate Bewegung pro Woche und an zwei Tagen Muskelkräftigung. Yoga kann ein schöner Teil davon sein, Spazierengehen auch.`),
    sources: t("WHO: Fiziksel aktivite rehberi (2020) | https://www.who.int/publications/i/item/9789240015128", "WHO: Guidelines on physical activity (2020) | https://www.who.int/publications/i/item/9789240015128", "WHO: Leitlinien zu körperlicher Aktivität (2020) | https://www.who.int/publications/i/item/9789240015128"),
  } },
  { kind: "article", shared: { category: "category:hareket" }, rich: ["body"], fields: {
    title: t("Pilates: yavaş hareketin gücü", "Pilates: the strength of slow movement", "Pilates: die Kraft der langsamen Bewegung"),
    teaser: t("Pilateste tekrar sayısı değil, kontrol önemlidir. Evde deneyebileceğiniz bir giriş.", "In pilates, control matters more than repetitions. An introduction you can try at home.", "Beim Pilates zählt Kontrolle mehr als Wiederholungen. Ein Einstieg für zu Hause."),
    body: t(
`Pilates, karın, sırt ve kalça çevresindeki derin kasları çalıştırır. Hareketler yavaştır ve nefesle birlikte yapılır. Bu yüzden kolay görünür, ama dikkat ister.

## Evde ilk deneme

- Sırtüstü yatın, dizlerinizi bükün, ayaklarınızı yere basın.
- Nefes verirken karnınızı hafifçe içeri alın.
- Omurganızı yavaşça yerden kaldırın, kısa süre bekleyin.
- Nefes vererek omur omur geri inin. Altı kez tekrarlayın.

## Neye dikkat etmeli?

Boynunuz ve omuzlarınız yumuşak kalsın. Bel veya sırt ağrınız varsa başlamadan önce doktorunuza sorun.`,
`Pilates trains the deep muscles around the abdomen, back and hips. The movements are slow and follow the breath. That makes it look easy, but it takes concentration.

## A first try at home

- Lie on your back, bend your knees and place your feet on the floor.
- As you breathe out, gently draw in your abdomen.
- Slowly lift your spine off the floor and pause briefly.
- Breathe out and roll back down, vertebra by vertebra. Repeat six times.

## What to watch for

Keep your neck and shoulders soft. If you have back pain, ask your doctor before you begin.`,
`Pilates trainiert die tiefe Muskulatur rund um Bauch, Rücken und Hüfte. Die Bewegungen sind langsam und folgen dem Atem. Das sieht leicht aus, verlangt aber Konzentration.

## Ein erster Versuch zu Hause

- Legen Sie sich auf den Rücken, stellen Sie die Beine an, die Füße stehen am Boden.
- Ziehen Sie beim Ausatmen den Bauch sanft nach innen.
- Heben Sie die Wirbelsäule langsam vom Boden ab und halten Sie kurz.
- Rollen Sie beim Ausatmen Wirbel für Wirbel zurück. Sechsmal wiederholen.

## Darauf achten

Nacken und Schultern bleiben weich. Bei Rückenschmerzen fragen Sie bitte vor dem Start Ihre Ärztin oder Ihren Arzt.`),
  } },

  { kind: "faq_category", key: "ilk", fields: { title: t("İlk görüşme", "Getting started", "Der Anfang") } },
  { kind: "faq_category", key: "danismanlik", fields: { title: t("Danışmanlık", "Consulting", "Beratung") } },
  { kind: "faq_category", key: "dersler", fields: { title: t("Yoga ve pilates", "Yoga and pilates", "Yoga und Pilates") } },
  ...([
    ["ilk", t("İlk görüşme ücretli mi?", "Does the first call cost anything?", "Kostet das erste Gespräch etwas?"), t("Hayır. Yaklaşık 30 dakikalık tanışma görüşmesi ücretsizdir ve sizi hiçbir şeye bağlamaz.", "No. The introductory call of around 30 minutes is free and commits you to nothing.", "Nein. Das Kennenlerngespräch von etwa 30 Minuten ist kostenlos und unverbindlich.")],
    ["ilk", t("Online görüşme mümkün mü?", "Can we meet online?", "Geht das auch online?"), t("Evet. Görüşmeler video ile veya yüz yüze yapılabilir. Size uygun olanı seçersiniz.", "Yes. Sessions can take place by video or in person. You choose what suits you.", "Ja. Die Gespräche sind per Video oder persönlich möglich. Sie wählen, was Ihnen passt.")],
    ["ilk", t("Hangi dillerde çalışıyorsunuz?", "Which languages do you work in?", "In welchen Sprachen arbeiten Sie?"), t("Görüşmeler, dersler ve yazışmalar Türkçedir. Web sitesini Türkçe, İngilizce ve Almanca okuyabilirsiniz.", "Sessions, classes and messages are in Turkish. You can read the website in Turkish, English and German.", "Gespräche, Kurse und Nachrichten sind auf Türkisch. Die Website können Sie auf Türkisch, Englisch und Deutsch lesen.")],
    ["danismanlik", t("Plan gerçekten bana özel mi?", "Is the plan really made for me?", "Ist der Plan wirklich auf mich zugeschnitten?"), t("Evet. Yaşınız, günlük temponuz, hareketiniz, zevkleriniz ve hedefleriniz planın temelidir.", "Yes. Your age, daily routine, activity, tastes and goals are the basis of the plan.", "Ja. Alter, Tagesablauf, Bewegung, Vorlieben und Ziele sind die Grundlage des Plans.")],
    ["danismanlik", t("Bu bir diyet programı mı?", "Is this a diet programme?", "Ist das ein Diätprogramm?"), t("Hayır. Kısa süreli bir diyet değil, uzun süre sürdürebileceğiniz alışkanlıklar hedefliyoruz.", "No. We aim for habits you can keep for a long time, not a short-term diet.", "Nein. Es geht um Gewohnheiten, die Sie lange beibehalten können, nicht um eine kurzfristige Diät.")],
    ["danismanlik", t("Sonuçları ne zaman fark ederim?", "When will I notice results?", "Wann merke ich etwas?"), t("Bu kişiden kişiye değişir; başlangıç noktanıza ve hedefinize bağlıdır. Bu yüzden süre veya sonuç garantisi vermiyorum.", "That differs from person to person and depends on where you start and what you aim for. That is why I don't promise timeframes or results.", "Das ist von Mensch zu Mensch verschieden und hängt von Ausgangslage und Ziel ab. Deshalb verspreche ich weder Zeiträume noch Ergebnisse.")],
    ["danismanlik", t("Beslenme günlüğü tutmam gerekiyor mu?", "Do I have to keep a food diary?", "Muss ich ein Ernährungstagebuch führen?"), t("Zorunlu değil. Ama alışkanlıklarınızı görmek için faydalı olabilir ve isterseniz birlikte değerlendiririz.", "It's not required. But it can help you see your habits, and we can go through it together if you like.", "Das ist keine Pflicht. Es kann aber helfen, Gewohnheiten zu erkennen, und auf Wunsch werten wir es gemeinsam aus.")],
    ["danismanlik", t("Bir rahatsızlığım var. Size gelebilir miyim?", "I have a medical condition. Can I still come?", "Ich habe eine Erkrankung. Kann ich trotzdem kommen?"), t("Lütfen önce doktorunuzla konuşun. Danışmanlığım tıbbi teşhis veya tedavinin yerini tutmaz, ama doktorunuzun onayıyla onu tamamlayabilir.", "Please speak to your doctor first. My consulting does not replace medical diagnosis or treatment, but with your doctor's approval it can complement it.", "Bitte sprechen Sie zuerst mit Ihrer Ärztin oder Ihrem Arzt. Meine Beratung ersetzt keine Diagnose oder Behandlung, kann sie nach ärztlicher Rücksprache aber ergänzen.")],
    ["dersler", t("Hiç deneyimim yok. Katılabilir miyim?", "I have no experience. Can I join?", "Ich habe keine Vorerfahrung. Kann ich mitmachen?"), t("Elbette. Başlangıçtan ileri seviyeye kadar her seviyeye uygun çalışmalar var.", "Of course. There is something for every level, from beginner to advanced.", "Natürlich. Es gibt passende Einheiten für jedes Niveau, vom Einstieg bis fortgeschritten.")],
  ] as [string, T, T][]).map(([c, question, answer]) => ({ kind: "faq", shared: { category: `faq_category:${c}` }, fields: { question, answer } })),

  { kind: "tip", fields: { title: t("Bir bardak su", "A glass of water", "Ein Glas Wasser"), text: t("Masanıza bir sürahi su koyun. Gözünüzün önünde olan daha kolay içilir. Sağlıklı yetişkinler için günde yaklaşık 1,5 litre iyi bir ölçüdür.", "Put a jug of water on your desk. What you see, you drink. Around 1.5 litres a day is a good guide for healthy adults.", "Stellen Sie eine Karaffe Wasser auf den Tisch. Was man sieht, trinkt man eher. Rund 1,5 Liter am Tag sind für gesunde Erwachsene ein guter Richtwert.") } },
  { kind: "tip", fields: { title: t("Bir renk daha", "One more colour", "Eine Farbe mehr"), text: t("Bugünkü öğününüze bir renk ekleyin: kırmızı biber, havuç, taze ot. Ne eksilteceğinizi düşünmeyin, ne ekleyeceğinizi seçin.", "Add one colour to today's meal: red pepper, carrot, fresh herbs. Don't think about what to cut, choose what to add.", "Geben Sie Ihrer Mahlzeit heute eine Farbe dazu: Paprika, Karotte, frische Kräuter. Überlegen Sie nicht, was weg muss, sondern was dazukommt.") } },
  { kind: "tip", fields: { title: t("Çatalı bırakın", "Put the fork down", "Gabel ablegen"), text: t("Lokmalar arasında çatalı masaya bırakın. Yavaş yiyince doyduğunuzu daha rahat fark edersiniz.", "Put your fork down between bites. When you eat slowly, it is easier to notice you are full.", "Legen Sie die Gabel zwischen den Bissen ab. Wer langsam isst, merkt leichter, wann er satt ist.") } },
  { kind: "tip", fields: { title: t("On dakika yürüyüş", "Ten-minute walk", "Zehn Minuten gehen"), text: t("Yemekten sonra on dakika yürüyün. Telefon cebinizde, bakışınız ileride. Her hareket sayılır.", "Walk for ten minutes after a meal. Phone in your pocket, eyes ahead. Every bit of movement counts.", "Gehen Sie nach dem Essen zehn Minuten spazieren. Handy in der Tasche, Blick nach vorn. Jede Bewegung zählt.") } },
];
