/** Zweites Paket für das Dashboard: weitere Kategorien und Bilder. Feste Kennungen, damit nichts doppelt entsteht. */
type L = [tr: string, en: string, de: string];
export const CATEGORIES: { key: string; tone: string; title: L; text: L }[] = [
  { key: "tarifler", tone: "kayisi", title: ["Tarifler ve mutfak", "Recipes and kitchen", "Rezepte und Küche"], text: ["Az malzemeyle, her gün yapılabilecek yemekler ve mutfak ipuçları.", "Everyday dishes with few ingredients, plus tips for the kitchen.", "Alltagstaugliche Gerichte mit wenigen Zutaten und Tipps für die Küche."] },
  { key: "aliskanliklar", tone: "nane", title: ["Günlük alışkanlıklar", "Everyday habits", "Alltag und Gewohnheiten"], text: ["Küçük değişiklikler nasıl kalıcı olur? İşte, evde ve yolda.", "How small changes last: at work, at home and on the go.", "Wie kleine Veränderungen bleiben: bei der Arbeit, zu Hause und unterwegs."] },
  { key: "aile", tone: "nar", title: ["Aile ve çocuklar", "Family and children", "Familie und Kinder"], text: ["Aynı sofrada herkes için yemek: planlama, alışveriş ve birlikte pişirme.", "One table for everyone: planning, shopping and cooking together.", "Ein Tisch für alle: planen, einkaufen und gemeinsam kochen."] },
  { key: "alisveris", tone: "defne", title: ["Alışveriş ve saklama", "Shopping and storage", "Einkaufen und Vorrat"], text: ["Etiket okumak, mevsiminde almak ve yiyecekleri doğru saklamak.", "Reading labels, buying in season and storing food well.", "Etiketten lesen, saisonal einkaufen und Lebensmittel richtig lagern."] },
  { key: "mevsim", tone: "kayisi", title: ["Mevsim sofrası", "Seasonal table", "Saisonküche"], text: ["Pazarda şu an ne var ve ondan neler yapılır?", "What the market offers right now, and what to make of it.", "Was der Markt gerade bietet und was man daraus macht."] },
  { key: "icecekler", tone: "nane", title: ["Su ve içecekler", "Water and drinks", "Trinken"], text: ["Su, çay, kahve ve diğer içecekler üzerine.", "About water, tea, coffee and other drinks.", "Rund um Wasser, Tee, Kaffee und andere Getränke."] },
  { key: "dinlenme", tone: "defne", title: ["Uyku ve dinlenme", "Sleep and rest", "Schlaf und Erholung"], text: ["Akşam rutinleri, molalar ve günü sakin bitirmenin yolları.", "Evening routines, breaks and calm ways to end the day.", "Abendroutinen, Pausen und ruhige Wege, den Tag zu beenden."] },
  { key: "farkindalik", tone: "nar", title: ["Farkındalık ve nefes", "Mindfulness and breathing", "Achtsamkeit und Atem"], text: ["Bilinçli yemek, nefes ve gün içinde kısa duraklar.", "Mindful eating, breathing and short pauses during the day.", "Bewusst essen, atmen und kurze Pausen im Tag."] },
];
export const FAQ_CATEGORIES: { key: string; title: L }[] = [
  { key: "online", title: ["Online görüşme", "Online sessions", "Online-Termine"] },
  { key: "randevu", title: ["Randevu ve iptal", "Appointments and cancellation", "Termine und Absagen"] },
  { key: "ucret", title: ["Ücret ve ödeme", "Prices and payment", "Preise und Bezahlung"] },
  { key: "gunluk", title: ["Günlük beslenme", "Everyday nutrition", "Ernährung im Alltag"] },
  { key: "aile", title: ["Aile ve çocuklar", "Family and children", "Familie und Kinder"] },
  { key: "gizlilik", title: ["Gizlilik ve veriler", "Privacy and data", "Datenschutz"] }, // muss am Ende stehen, siehe needsExtra()
];
/** Alle Fotos: Pexels-Lizenz, https://www.pexels.com/license/ */
export const IMAGES: { file: string; folder: string; source: number; by: string; alt: L }[] = [
  { file: "sebze-kasesi", folder: "food", source: 1640777, by: "Ella Olsson", alt: ["Kinoa, brokoli, havuç ve kabaklı renkli bir kase", "Colourful bowl with quinoa, broccoli, carrots and courgette", "Bunte Schüssel mit Quinoa, Brokkoli, Karotten und Zucchini"] },
  { file: "zeytinyagi", folder: "food", source: 1022385, by: "Mareefe", alt: ["Cam sürahide zeytinyağı ve zeytinler", "Olive oil with olives in a glass jug", "Olivenöl mit Oliven in einem Glaskännchen"] },
  { file: "kuruyemis", folder: "food", source: 12955793, by: "freestockpro", alt: ["Fındık, badem, ceviz ve kuru meyveler", "Hazelnuts, almonds, walnuts and dried fruit", "Haselnüsse, Mandeln, Walnüsse und Trockenfrüchte"] },
  { file: "pazar", folder: "food", source: 12556639, by: "Sinem Ayyildiz", alt: ["Pazardan çilek, domates, patlıcan ve yeşillikler", "Strawberries, tomato, aubergine and greens from the market", "Erdbeeren, Tomate, Aubergine und Blattgemüse vom Markt"] },
  { file: "mercimek-corbasi", folder: "food", source: 40135526, by: "mehmetakifarts", alt: ["Mercimek çorbası, limon ve kıtır ekmek", "Lentil soup with lemon and croutons", "Linsensuppe mit Zitrone und Croûtons"] },
  { file: "mercimek-yemegi", folder: "food", source: 9928340, by: "Dora Klimova", alt: ["Maydanozlu kırmızı mercimek yemeği ve ekmek", "Red lentil stew with parsley and bread", "Rotes Linsengericht mit Petersilie und Brot"] },
  { file: "mercimek", folder: "food", source: 6086414, by: "Eva Bronzini", alt: ["Kuru yeşil mercimek, yakın çekim", "Dried green lentils, close-up", "Getrocknete grüne Linsen in Nahaufnahme"] },
  { file: "yogurt-kasesi", folder: "food", source: 6823370, by: "shkrabaanthony", alt: ["Meyveli ve granolalı yoğurt kaseleri", "Yoghurt bowls with fruit and granola", "Joghurtschalen mit Obst und Granola"] },
  { file: "meyve-sofrasi", folder: "food", source: 5677798, by: "Viktoria Slowikowska", alt: ["Ahşap masada karpuz, nar, üzüm, muz ve ananas", "Watermelon, pomegranate, grapes, bananas and pineapple on a wooden table", "Wassermelone, Granatapfel, Trauben, Bananen und Ananas auf einem Holztisch"] },
  { file: "limonlu-su", folder: "food", source: 1320998, by: "Julia Zolotova", alt: ["Sürahide limonlu su", "Jug of water with lemon slices", "Krug Wasser mit Zitronenscheiben"] },
  { file: "cay", folder: "food", source: 28617425, by: "thefullonmonet", alt: ["İnce belli bardakta çay tutan bir el", "Hand holding a glass of Turkish tea", "Hand mit einem Glas türkischem Tee"] },
  { file: "mutfakta-eller", folder: "food", source: 5446785, by: "Ivan S.", alt: ["Birlikte hamur çırpan eller", "Hands whisking batter together", "Hände rühren gemeinsam einen Teig"] },
  { file: "esneme", folder: "movement", source: 6303447, by: "Klaus Nielsen", alt: ["Mavi minderde esneyen biri, el ve ayak", "Person stretching on a blue mat, hand and foot", "Dehnung auf einer blauen Matte, Hand und Fuß"] },
  { file: "minderler", folder: "movement", source: 6339731, by: "Pavel Danilyuk", alt: ["Rulo kırmızı minderler ve iki küçük dambıl", "Rolled red mats and two small dumbbells", "Gerollte rote Matten und zwei kleine Hanteln"] },
  { file: "dere", folder: "general", source: 27407411, by: "Sophors", alt: ["Kayaların arasından akan dere ve yeşillik", "Stream flowing between rocks and greenery", "Bach zwischen Felsen und Grün"] },
  { file: "yatak", folder: "general", source: 31145676, by: "Leticia Alvares", alt: ["Keten nevresimli yatak ve tepside bir fincan", "Bed with soft linen and a mug on a tray", "Bett mit weicher Bettwäsche und Tasse auf einem Tablett"] },
  { file: "bilgisayar", folder: "general", source: 6893340, by: "Mikhail Nilov", alt: ["Beyaz masada dizüstü bilgisayar ve defter", "Laptop and notebook on a white desk", "Laptop und Notizbuch auf einem weißen Schreibtisch"] },
];
