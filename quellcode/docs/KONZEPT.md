# Konzept

## 2. Marke

**Idee.** Das Ü im Namen ist eine Schale mit zwei Früchten darüber. Es ist Buchstabe, Mahlzeit und freundliches Gesicht zugleich, und es gehört nur zu diesem Namen.

**Leitsatz.** TR „Her şey sofrada başlar.“ EN “It all starts at the table.” DE „Alles beginnt am Tisch.“

**Ton.** Ruhig, warm, konkret. Sie-Form (siz). Keine Verbote, keine Wunder, keine Fachsprache ohne Erklärung.

### Farben

| Name | Wert | Einsatz |
|---|---|---|
| Nane (Minze) | `#CFE3C4` | Große helle Flächen, Einstieg |
| Defne (Lorbeer) | `#143B2C` | Text, dunkle Flächen, Hauptknöpfe |
| Kayısı (Aprikose) | `#F5A142` | Die Punkte des Ü, Akzente. Nie als Textfarbe auf hellem Grund |
| Gün (Tageslicht) | `#F4F7F1` | Seitengrund |
| Nar (Granatapfel) | `#8E1F3C` | Fehler, seltene Betonung |

Beige mit Gold wurde bewusst verworfen: So sieht fast jede Wellness-Seite aus. Minze und Aprikose kommen aus den vorhandenen Fotos.

### Schrift

- **Chonburi** für Überschriften: breit, weich, mit sehr schönem Ü. Nur ein Schnitt, nie künstlich fetten.
- **Hanken Grotesk** für Text und Bedienung.
- Beide enthalten Ç Ğ İ ı Ö Ş Ü, sind frei lizenziert (OFL) und liegen auf dem eigenen Server.

### Formen und Bilder

- **Schale:** oben gerade, unten rund. Gilt für Bilder, Knöpfe und Flächen.
- **Zwei Punkte:** Aufklappzeichen der Fragen, Aufzählungen, Übersetzungsstatus.
- **Fotos:** Tageslicht, helle Flächen, echte Lebensmittel von oben. Keine Studioposen, keine KI-Bilder.
- **Bewegung:** Die Aprikosen fallen einmal beim Laden ins Bild. Danach bewegt sich nur, was angeklickt wird. Bei „Bewegung reduzieren“ steht alles still.

### Logo-Dateien (`public/brand`)

`logo-*` Zeichen mit Wortmarke, `wordmark-*` nur Schrift, `mark-*` nur Zeichen, `icon.svg` für Profilbilder und Browser, `og.png` für geteilte Links. Schutzraum: mindestens ein Punktdurchmesser. Für Social Media: Foto in Schalenform auf Nane, zwei Aprikosen darüber, Überschrift in Chonburi.

## 3. Informationsarchitektur

Startseite, Leistungen (mit Unterseiten), Über mich, Magazin (mit Themen und Beiträgen), Fragen, Kontakt, Impressum, Datenschutz. Adressen sind übersetzt, zum Beispiel `/tr/hizmetler`, `/en/services`, `/de/leistungen`.

Eine Sprache wird erst sichtbar, wenn alle Pflichtfelder dieser Sprache ausgefüllt sind. So kann nie eine gemischte Seite entstehen.

**Sprachen.** Website und Dashboard gibt es auf Türkisch, Englisch und Deutsch. Beratung und Kontakt sind nur auf Türkisch; auf den englischen und deutschen Seiten steht das ausdrücklich. Das Dashboard merkt sich die gewählte Sprache je Gerät, Standard ist Türkisch.

## 4. Architekturentscheidung

**Gewählt:** Next.js 16 mit TypeScript und ein eigenes Supabase-Projekt (PostgreSQL, Auth, Storage).

**Gründe:** relationale Datenbank mit Zugriffsregeln direkt an den Daten, Anmeldung und Dateispeicher aus einer Hand, vorhandene Erfahrung, Region Frankfurt möglich, vollständig exportierbar.

| Alternative | Bewertung |
|---|---|
| Directus | Stark als CMS, aber eigener Server nötig und Oberfläche für Laien überladen |
| Appwrite | Ähnlicher Umfang, keine direkte SQL-Datenbank |
| Firebase | Keine relationale Datenbank, stärkste Bindung an einen Anbieter |
| PocketBase | Sehr schlank, aber Betrieb, Updates und Sicherung liegen bei Ihnen |
| Neon mit eigener Anmeldung | Gute Datenbank, aber Anmeldung und Speicher müssten selbst gebaut werden |

**Kosten (Stand Dezember 2026, vor dem Start prüfen).** Der kostenlose Supabase-Tarif erlaubt zwei aktive Projekte, pausiert sie nach einer Woche ohne Aktivität und enthält keine automatischen Sicherungen. Die zwei Plätze sind durch die bestehenden Projekte belegt.

| Posten | Monatlich |
|---|---|
| Supabase Pro in einer eigenen Organisation für Müberra | ab 25 $ |
| Vercel Pro (der kostenlose Tarif erlaubt keine geschäftliche Nutzung) | ab 20 $ |
| Domain, Postfach | je nach Anbieter |

Günstiger geht es mit einem kleinen eigenen Server für Next.js (`npm run build && npm start`), dann kommt Wartung hinzu.

**Sicherheit.** Drei Ebenen: Eingaben werden auf dem Server geprüft, jede Dashboard-Aktion prüft Sitzung und Rolle, und die Datenbank selbst lehnt Unerlaubtes ab. Entwürfe liegen in einer eigenen Tabelle, die Besucher technisch nicht lesen können. Texte werden als Struktur gespeichert, nie als HTML. Bilder werden am Inhalt erkannt, neu kodiert und von Ortsdaten befreit.

**Späterer Wechsel.** Lesen läuft über eine Schnittstelle (`Repo` in `src/server/content.ts`), Schreiben über `src/actions`. Das Schema ist normales PostgreSQL. Bilder sind einfache WebP-Dateien.

**Erweiterbar für:** Newsletter (Beiträge sind über ihre ID wiederverwendbar), Redaktionskalender (Veröffentlichungsdaten sind vorhanden), Vorlagen, Statistik. Automatisches Posten auf Instagram oder Facebook ist nicht enthalten; dafür bräuchte es Geschäftskonten und Freigaben von Meta.

## 5. Rollen

| | Administrator | Redakteur | Technischer Administrator |
|---|---|---|---|
| Inhalte und Bilder | ja | ja | nur ansehen |
| Endgültig löschen | ja | nein | nein |
| Kontaktanfragen | ja | nein | nein |
| Einstellungen | ja | nein | ja |
| Benutzer | ja | nein | nein |
