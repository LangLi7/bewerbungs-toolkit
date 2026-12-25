# Bewerbungsdossier (Typst)

Ein datengetriebenes Dossier mit Deckblatt, Anschreiben, Lebenslauf und optionalen PDF-Anhängen.

## Struktur

~~~
Bewerbungsdosier/
├─ main.typ                 Einstiegspunkt (Layout und Seiten)
├─ config/
│  ├─ components.typ        wiederverwendbare Bausteine (Abschnitte, Timeline, Anschreiben)
│  └─ variables.typ         GENERIERT aus data/*.json (nicht von Hand ändern)
├─ data/
│  ├─ stelle.json           Firma, Stelle, Anrede, Bewerbungsart, Anhangliste
│  ├─ firma.json            Firmenrecherche und Anknüpfungspunkte
│  ├─ anschreiben.json      Absätze you/me/we/schluss und Fett-Keywords
│  └─ profil.json           Person, Sprachen, Skills, Beruf, Ausbildung, Hobbys
├─ scripts/build-variables.mjs   erzeugt config/variables.typ
├─ assets/                  Cover-Bild, Foto, optional Logo (Platzhalter als SVG)
└─ unterlagen/              PDF-Anhänge (Zeugnisse usw.)
~~~

Die mitgelieferten Dateien heissen `*.example.json` und enthalten fiktive Daten. Solange eine
eigene `data/stelle.json` usw. fehlt, nutzt der Generator die Beispielversion. Für eine echte
Bewerbung die Beispieldateien nach `data/stelle.json`, `data/firma.json`, `data/anschreiben.json`
und `data/profil.json` kopieren und anpassen.

## Workflow

1. **Stelle und Firma recherchieren** und in `data/stelle.json` / `data/firma.json` festhalten.
2. **Anschreiben schreiben** (Regeln: `../docs/SCHREIBSTIL.md`): vier Absätze nach
   YOU–ME–WE–Schluss in `data/anschreiben.json`; die Fett-Keywords in `_schema.bold_keywords`
   müssen im Text vorkommen.
3. **Profil pflegen** in `data/profil.json` (nur belegte Angaben).
4. **Variablen generieren:**
   ~~~powershell
   node scripts/build-variables.mjs
   ~~~
   schreibt `config/variables.typ`. Diese Datei nicht von Hand ändern.
5. **PDF kompilieren:**
   ~~~powershell
   typst compile main.typ
   # oder mit sprechendem Namen:
   typst compile main.typ "pdf/Bewerbungsdossier_<Nachname>_<Firma>.pdf"
   ~~~
   Live-Vorschau: `typst watch main.typ`.
6. **PDF prüfen** (Anschreiben vollständig, Kontaktdaten, Datum, Anhänge).
7. **E-Mail vorbereiten** nach `../docs/EMAIL-WORKFLOW.md`: Entwurf anlegen, vollständig zeigen,
   erst nach ausdrücklicher Freigabe senden.

## Lebenslauf-Varianten

Alle Varianten nutzen dieselben `data/*.json` und denselben Generator für `config/variables.typ`:

| Einstieg | Stil | Vorschau |
|---|---|---|
| `main.typ` | Modern mit dunkler Sidebar, Foto, Kenntnisbalken und Deckblatt; das ursprüngliche Design. | [Vorschau](../docs/previews/cv-modern-sidebar.png) |
| `main-minimal.typ` | ATS-freundlich: einspaltig, ohne Foto und ohne Skill-Balken, klare Abschnitte. | [Vorschau](../docs/previews/cv-minimal.png) |
| `main-classic.typ` | Klassisch-seriös mit Serifenschrift und zentrierten Abschnittsüberschriften. | [Vorschau](../docs/previews/cv-classic.png) |

Die Varianten sind komplette Dossiers mit Anschreiben, Lebenslauf und optionalen PDF-Anhängen.
`ZEIGE_ANSCHREIBEN = false` am Anfang der jeweiligen Datei lässt das Anschreiben weg, wenn nur
der Lebenslauf gebraucht wird.

~~~powershell
node scripts/build-variables.mjs
typst compile main-minimal.typ
typst compile main-classic.typ
~~~

## Felder

- `stelle.json`: `bewerben`, `beruf`, `firma_name`, `firma_adresse`, `firma_plz_ort`, `anrede`,
  `ansprechperson`, `pensum`, `dauer`, `kontakt_email`, `inserat_url`, `bemerkung`, `anhang[]`,
  `_region.formalia.schlusformel`.
- `firma.json`: `branche`, `kern`, `besonderheit`, `kultur_werte`, `projekte_aktuell`,
  `ansprechperson`, `website`, `quelle`, `bruecke_persoenlich` (für den YOU-Teil).
- `anschreiben.json`: `bausteine.you`, `.me`, `.we`, `.schluss` und `_schema.bold_keywords`.
- `profil.json`: `person` sowie `sprachen`, `skills_technik`, `skills_edv`, `berufserfahrung[]`,
  `ausbildung[]`, `hobbys`, `assets`, `zeugnisse[]`.

## Assets und Unterlagen

- `assets/full.svg`, `assets/quadrat.svg` und `assets/github.svg` sind neutrale Platzhalter.
  Eigene Fotos/Logos ablegen und in `data/profil.json` unter `assets` eintragen.
- PDF-Zeugnisse nach `unterlagen/` legen und in `data/profil.json` bei `zeugnisse` mit Pfad
  (relativ zum Dossierordner) und Seitenzahl eintragen. Siehe `unterlagen/README.md`.

## Datenschutz

Eigene `data/*.json`, `config/variables.typ`, `main.pdf`, `pdf/`, `assets/` (eigene Bilder) und
`unterlagen/` (eigene PDFs) sind in `.gitignore` ausgenommen. Vor einem Commit prüfen, dass keine
persönlichen Daten enthalten sind.
