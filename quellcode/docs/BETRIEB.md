# Einrichtung und Betrieb

Bestehende Supabase-Projekte werden nirgends benötigt oder berührt.

## 0. Gewählter Betrieb: Cloudflare und Supabase, ohne eigenen Server

Der Ordner `cloudflare/` im Repository enthält die fertige Website samt Dashboard unter `/admin/`. Cloudflare liefert ihn aus, alles Weitere erledigt der Browser direkt mit Supabase. Einen geheimen Schlüssel braucht diese Fassung nirgends; die Rechte prüft allein die Datenbank (Row Level Security).

1. **Supabase, SQL Editor:** beide Dateien aus `supabase/migrations/` nacheinander je einmal ausführen.
2. **Supabase, Authentication → Users → Add user:** eigenes Konto mit „Auto Confirm User“ anlegen.
3. **Supabase, SQL Editor:** das Konto freischalten: `update public.profiles set role = 'admin', active = true, name = 'Name' where email = 'name@beispiel.de';`
4. **Cloudflare, Workers & Pages → Create application → Git-Repository:** Name `mueberra-nutrition`, Build command leer, Deploy command `npx wrangler deploy`. Den Rest regelt `wrangler.jsonc` im Hauptordner des Repositorys.
5. `/admin/` öffnen, anmelden, „Inhalte laden“ drücken.

**Änderungen im Dashboard** sind sofort öffentlich. Jede Seite vergleicht beim Öffnen eine Prüfsumme mit Supabase und lädt nur bei Unterschied nach. Fällt Supabase aus, bleibt der ausgelieferte Stand lesbar. Suchmaschinen und Link-Vorschauen sehen den Stand der Dateien; nach größeren Änderungen deshalb neu erzeugen:

```bash
NEXT_PUBLIC_SITE_URL=https://ADRESSE npm run build && npm start
node statisch/build.mjs ../cloudflare https://ADRESSE https://PROJEKT.supabase.co ÖFFENTLICHER_SCHLÜSSEL "postgres://…lokale Datenbank…"
```

**Übersetzung:** `worker/index.js` nimmt Texte aus dem Dashboard an und übersetzt sie mit Cloudflare Workers AI. Nur Konten mit Bearbeitungsrecht dürfen das. Auf dem kostenlosen Plan gilt ein Tageskontingent; ist es aufgebraucht, meldet das Dashboard dies und die Übersetzung geht am nächsten Tag wieder. Quellenangaben werden nicht übersetzt. Vorlage der Datei: `statisch/worker/index.js`.

**Nur das Programm erneuern:** Mit `NUR_PROGRAMM=1` vor `node statisch/build.mjs …` bleiben die erzeugten Seiten unverändert; nur Dashboard und Live-Ansicht werden ersetzt.

**Eigene Seiten:** Einträge der Art `page` mit einem Schlüssel, der mit `x-` beginnt. Adressen fester Bereiche sind gesperrt.

**Unterschiede zur Server-Fassung:** Weitere Benutzer werden in Supabase angelegt und danach unter „Benutzer“ im Dashboard freigeschaltet. Bei neuen Anfragen kommt keine E-Mail; sie stehen im Dashboard. Vergessenes Passwort: im SQL Editor `update auth.users set encrypted_password = extensions.crypt('NEUES PASSWORT', extensions.gen_salt('bf')) where email = 'name@beispiel.de';` ausführen, danach die Abfrage dort löschen und das Passwort im Dashboard unter „Mein Konto“ nochmals ändern.

Die folgenden Abschnitte beschreiben den Betrieb mit eigenem Server.

## 1. Supabase einrichten

1. Auf supabase.com eine **eigene Organisation** für Müberra Nutrition anlegen, am besten mit ihrem Konto als Eigentümerin.
2. Neues Projekt, Region **Frankfurt (eu-central-1)**. Für Tests ein zweites, getrenntes Projekt.
3. SQL Editor öffnen, die Dateien aus `supabase/migrations/` der Reihe nach je einmal ausführen.
4. Authentication → Sign In / Providers: **Neuregistrierungen ausschalten**. Mindestlänge für Passwörter: 12.
5. Project Settings → API Keys: Projektadresse, öffentlichen Schlüssel (publishable) und geheimen Schlüssel (secret) kopieren.

## 2. Umgebungsvariablen

Lokal in `.env.local`, beim Hosting in den Projekteinstellungen. Vorlage: `.env.example`.

| Variable | Bedeutung |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Adresse der Website, z. B. `https://www.beispiel.de` |
| `NEXT_PUBLIC_SUPABASE_URL` | Projektadresse |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Öffentlicher Schlüssel, darf im Browser stehen |
| `SUPABASE_SECRET_KEY` | **Geheim.** Nur Server. Nie weitergeben oder ins Repository legen |
| `RATE_LIMIT_SECRET`, `CRON_SECRET` | Zufallswerte: `openssl rand -hex 32` |
| `SMTP_URL`, `SMTP_FROM` | Optional: Hinweis bei neuen Anfragen, z. B. `smtps://name:passwort@smtp.anbieter.de:465` |

Produktion und Entwicklung bekommen verschiedene Projekte und verschiedene Werte. `NEXT_PUBLIC_`-Werte werden beim Bauen eingesetzt: nach Änderungen neu veröffentlichen.

## 3. Inhalte und erstes Konto

```bash
npm install
npm run seed
npm run create-admin -- name@beispiel.de "Vorname Nachname"
```

`seed` bricht ab, sobald Inhalte vorhanden sind; es überschreibt nichts. `create-admin` gibt einen Link aus, der einmal und eine Stunde lang gilt. Der Befehl hilft auch, wenn das letzte Administratorpasswort verloren ging.

## 4. Veröffentlichen

**Vercel:** Repository verbinden, Variablen eintragen, Domain hinzufügen. HTTPS richtet Vercel selbst ein. `vercel.json` legt Frankfurt als Region fest und startet täglich den Aufräumdienst.

**Eigener Server:** `npm ci && npm run build && npm start` hinter einem Proxy mit HTTPS. Der Proxy muss `X-Real-IP` selbst setzen und Werte von außen überschreiben, sonst lässt sich die Begrenzung für Formular und Login umgehen. Täglich aufrufen:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://www.beispiel.de/api/cron/cleanup
```

**GitHub Pages (Zwischenlösung):** `scripts/export-static.mjs` erzeugt eine statische Fassung ohne Dashboard und ohne Kontaktformular. Der Aufruf steht am Anfang der Datei. Für den vollen Umfang genügt GitHub Pages nicht, weil Dashboard und Formular einen Server brauchen.

**Danach:** Einstellungen im Dashboard ausfüllen, Rechtstexte ergänzen, zuletzt „Website für Suchmaschinen freigeben“ einschalten und `/sitemap.xml` in der Google Search Console einreichen.

## 5. Datenbank

| Tabelle | Inhalt |
|---|---|
| `content_items` | Entwürfe aller Inhalte, nur für das Team |
| `content_published` | Veröffentlichte Fassung, für Besucher lesbar |
| `content_revisions` | Änderungsverlauf |
| `media` und Storage `media` | Bilder mit Beschreibungen in drei Sprachen |
| `contact_requests` | Anfragen, nur Administratoren |
| `settings` | Öffentliche und interne Einstellungen |
| `profiles` | Benutzer und Rollen |
| `activity_log` | Protokoll, 12 Monate |
| `rate_limits` | Zähler gegen Missbrauch, ohne IP-Adressen im Klartext |

Schemaänderungen immer als neue Datei in `supabase/migrations`, erst im Testprojekt.

## 6. Sicherung und Wiederherstellung

- **Datenbank:** Supabase Pro sichert täglich (7 Tage). Zusätzlich monatlich und vor jedem Update:
  `pg_dump "$DATABASE_URL" --schema=public --schema=auth -Fc -f sicherung-$(date +%F).dump`
- **Bilder** sind in der Datenbanksicherung **nicht** enthalten. Den Bucket `media` regelmäßig herunterladen, etwa über den S3-Zugang von Supabase.
- **Wiederherstellen:** im Supabase-Dashboard unter Database → Backups. Einmal im Halbjahr im Testprojekt üben.
- Sicherungen enthalten personenbezogene Daten: verschlüsselt aufbewahren, nach Fristablauf löschen.
- Einzelne Texte: im Dashboard über den Änderungsverlauf oder den Papierkorb.

## 7. Wenn etwas nicht geht

| Problem | Prüfen |
|---|---|
| Seite zeigt eine Fehlermeldung | Ist das Supabase-Projekt aktiv (nicht pausiert)? Stimmen Adresse und Schlüssel? |
| Änderung nicht sichtbar | Veröffentlicht oder nur gespeichert? Eine Minute warten. Alle Pflichtfelder der Sprache ausgefüllt? |
| Keine E-Mail bei Anfragen | `SMTP_*` gesetzt? Adresse in den Einstellungen? Anfragen stehen immer im Dashboard |
| Login gesperrt | Nach 8 Versuchen 15 Minuten warten |
| Bilder fehlen | Bucket `media` vorhanden und öffentlich? |

Technische Meldungen stehen im Protokoll des Hostings. Updates: monatlich `npm outdated`, danach `npm run build` und die Tests.

## 8. Tests

`npm run test:rls` prüft Zugriffsrechte, `npm run test:e2e` den ganzen Ablauf im Browser. Beide legen Testdaten an und laufen nur lokal beziehungsweise gegen ein Testprojekt. Für die Browsertests: frische Erstinhalte, `npm run build && npm start`, einmalig `npx playwright install chromium`.
