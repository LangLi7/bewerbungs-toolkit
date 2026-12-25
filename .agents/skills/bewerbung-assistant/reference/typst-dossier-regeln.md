# AGENTS.md — Bewerbungsdossier (Typst)

Regeln für Agenten, die am Dossier arbeiten. Zusätzlich gelten `../AGENTS.md`,
`../docs/SCHREIBSTIL.md` und `../docs/EMAIL-WORKFLOW.md`.

## Ziel

Ein individuelles Bewerbungsdossier (IT-Praktikum, Lehrstelle oder Stelle) aus JSON-Daten
erzeugen: Deckblatt, Anschreiben, Lebenslauf und PDF-Anhänge.

## Struktur

~~~
main.typ                 Einstiegspunkt (moderner Sidebar-Look); Layout nicht nachbauen
main-minimal.typ         Alternative: ATS-freundlich, einspaltig
main-classic.typ         Alternative: klassisch mit Serifenschrift
config/components.typ    UI-Bausteine
config/variables.typ     GENERIERT aus data/*.json; nicht von Hand ändern
data/                    stelle, firma, anschreiben, profil (Beispiele: *.example.json)
scripts/build-variables.mjs
assets/                  full.svg, quadrat.svg, github.svg (Platzhalter)
unterlagen/              PDF-Anhänge
~~~

## Workflow

1. Firma und Stelle recherchieren; `data/stelle.json` und `data/firma.json` befüllen.
2. Anschreiben nach YOU–ME–WE–Schluss in `data/anschreiben.json` schreiben. Fett-Keywords in
   `_schema.bold_keywords` müssen im Text vorkommen.
3. Profil in `data/profil.json` pflegen.
4. `node scripts/build-variables.mjs` ausführen.
5. `typst compile main.typ` ausführen.
6. Ergebnis prüfen. E-Mail-Entwurf nach `../docs/EMAIL-WORKFLOW.md` anlegen und erst nach
   ausdrücklicher Freigabe senden.

## Konventionen

- Absatzmodell YOU–ME–WE–Schluss, 4 Absätze, maximal eine A4-Seite, 260–360 Wörter.
- 3–5 Keywords pro Absatz fett, nie ganze Sätze.
- Schweizer Formalia: `ss` statt `ß`, „Freundliche Grüsse", „Beilagen", „Nationalität", Datum
  links, Foto gern gesehen.
- Konkrete Belege statt Floskeln; keine CV-Wiederholung; keine Firmen-Slogans.
- Keine erfundenen Fakten. Abschlüsse nur als abgeschlossen nennen, wenn sie belegt sind;
  laufende oder geplante Abschlüsse ausdrücklich kennzeichnen.

## Verbote

- `config/variables.typ` nicht von Hand ändern.
- `main.typ` nicht neu erfinden; Layout beibehalten.
- Keine Bewerbungs-E-Mail ohne vollständige Vorschau und ausdrückliche Freigabe senden.
- Keine persönlichen Daten, Fotos, Zeugnisse, PDFs, Zugangsdaten oder Entwürfe committen.
- Keine erfundenen Ansprechpersonen, Adressen oder E-Mail-Adressen.

## Befehle

~~~powershell
cd Bewerbungsdosier
node scripts/build-variables.mjs
typst compile main.typ
~~~

## Referenzen

- `../docs/SCHREIBSTIL.md` — Stilregeln
- `../docs/EMAIL-WORKFLOW.md` — Entwurf, Freigabe, Versand
- `../skills/bewerbung-assistant/SKILL.md` — Bewerbungs-Skill
- `../skills/bewerbung-assistant/reference/` — Vertiefung
