# Testbericht (29.12.2026)

Getestet wurde der Produktions-Build gegen einen lokal laufenden Supabase-Stack: PostgreSQL 16, Supabase Auth 2.180, PostgREST 13 und Supabase Storage 1.33. Kein Teil davon war simuliert.

| Prüfung | Ergebnis |
|---|---|
| Zugriffsrechte direkt an der API (`npm run test:rls`) | 38 von 38 bestanden |
| Ablauf im Browser (`npm run test:e2e`) | 59 von 59 bestanden |
| Interne Links | 60 Seiten, keine defekt |
| Sprachen | Keine gemischten Seiten, Hreflang und Canonical überall |
| Barrierefreiheit (axe, WCAG 2.2 AA) | 8 öffentliche Seiten je Desktop und Handy, 7 Dashboard-Seiten: keine Befunde |
| Lighthouse mobil | Leistung 96–97, Barrierefreiheit 100, Best Practices 100 |
| Lighthouse SEO | 66–69, weil die Seite absichtlich noch für Google gesperrt ist |
| Datenbanksicherung und Wiederherstellung | Mit `pg_dump` und `pg_restore` durchgespielt |
| Bekannte Schwachstellen in Paketen (`npm audit`) | keine |

Dabei gefunden und behoben: Die Rolle neuer Benutzer wurde nicht übernommen. Bilder im Fließtext ließen sich nicht speichern. Der Texteditor blieb nach dem Laden leer. Der E-Mail-Versand konnte das Kontaktformular aufhalten.

## Cloudflare-Fassung ohne Server

`tests/e2e-static.ts` läuft gegen eine leere Datenbank mit beiden Migrationen: Login, abgelehnte Konten, Import, alle Bereiche, Bild-Upload im Browser (auch der Ersatzweg für Safari), Veröffentlichen, neuer Beitrag, Kontaktformular mit Begrenzung, Handyansicht, Ausfall von Supabase. Alle Prüfungen bestanden, ebenso die Rechteprüfung (`tests/rls.ts`) nach der zweiten Migration. Geprüft in Chromium, nicht auf einem echten iPhone.

Ergänzt am 30.12.2026: eigene Seiten, Zusatzpaket mit Kategorien und Bildern, automatische Übersetzung (mit nachgestelltem Dienst), Menümarkierung. Alle Prüfungen bestanden.

## Nicht geprüft

- Betrieb in der Supabase-Cloud und bei Vercel. Dafür fehlen Konten und Zugang.
- Versand über einen echten Mailanbieter. Getestet wurde mit einem lokalen Mailserver.
- Safari, Firefox und echte Geräte. Getestet wurde mit Chromium in den Breiten 320 bis 1440 Pixel.
- Ladezeiten über das Internet. Die Werte stammen von einem lokalen Server.
- Türkisch und Englisch durch Muttersprachler, Ernährungstexte durch eine Fachperson, Rechtstexte durch eine Anwältin oder einen Anwalt.
- Ein unabhängiger Sicherheitstest.
