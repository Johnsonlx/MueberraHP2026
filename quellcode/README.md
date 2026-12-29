# Müberra Nutrition

Website und Dashboard (`/admin`) auf Türkisch, Englisch und Deutsch. Kontakt und Beratung nur auf Türkisch.

| Dokument | Für wen |
|---|---|
| [docs/KONZEPT.md](docs/KONZEPT.md) | Analyse, Marke, Designsystem, Architekturentscheidung |
| [docs/BETRIEB.md](docs/BETRIEB.md) | Einrichtung, Hosting, Sicherung, Fehlerbehebung |
| [docs/ANLEITUNG.md](docs/ANLEITUNG.md) | Müberra: tägliche Bedienung (Türkisch und Deutsch) |
| [docs/TESTBERICHT.md](docs/TESTBERICHT.md) | Was geprüft wurde und was nicht |

## Kurzstart

```bash
npm install
cp .env.example .env.local     # Werte eintragen, siehe docs/BETRIEB.md
npm run seed                   # Erstinhalte und Bilder
npm run create-admin -- name@beispiel.de "Vorname Nachname"
npm run dev                    # http://localhost:3000
```

## Aufbau

```
supabase/migrations   Datenbankschema mit Zugriffsregeln (Row Level Security)
src/config            Inhaltsmodell, Sprachen, Adressen, Einstellungen
src/server            Datenzugriff, Anmeldung, Prüfung (nur Server)
src/actions           Kontaktformular und Dashboard-Aktionen
src/components/site   Öffentliche Seite
src/components/admin  Dashboard
src/i18n              Texte der Bedienoberfläche in drei Sprachen
scripts               Erstinhalte, erstes Administratorkonto
tests                 Rechteprüfung und Browsertests
public/brand          Logo-Dateien
```

Ein neues Inhaltsfeld entsteht an einer Stelle: `src/config/content.ts`. Formular, Prüfung und Übersetzungsstatus folgen daraus automatisch.
