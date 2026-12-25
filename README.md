# Bewerbungs-Toolkit: Typst-Dossier, RAV-Hilfe und E-Mail-Entwürfe

Öffentliches Repository: <https://github.com/LangLi7/bewerbungs-toolkit>

Werkzeuge für eine individuelle Bewerbung (z. B. Praktikum oder Lehrstelle) in der Schweiz:

- **Typst-Bewerbungsdossier** aus JSON-Daten: Deckblatt, Anschreiben, Lebenslauf und PDF-Anhänge.
- **E-Mail-Entwürfe mit Freigabe:** Entwurf anlegen, als Liste und vollständig lesen, erst nach
  ausdrücklicher Freigabe senden; danach wird die RAV-Liste ergänzt.
- **RAV-Arbeitsbemühungen:** ein Browser-Console-Script füllt das Formular auf arbeit.swiss aus
  einer lokalen JSON-Datei.
- **Lesbare Regeln und Skills** im Repository: Stildefinition, Arbeitsabläufe, Skill-Definitionen
  und Hinweise für andere Agenten/Harnesses.

Alle mitgelieferten Beispiele sind **fiktiv** (Max Muster, Beispielfirma AG, Musterhausen). Es sind
keine echten Bewerbungsdaten, Fotos, Zeugnisse, Zugangsdaten oder Postfächer enthalten.

## Schnellinstallation (Windows, automatisch)

Der Windows-Bootstrap installiert fehlende Werkzeuge selbst und richtet danach das Projekt ein:

~~~powershell
git clone https://github.com/LangLi7/bewerbungs-toolkit.git
cd bewerbungs-toolkit
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
~~~

Alternativ `install.cmd` doppelklicken. Der Bootstrap:

- prüft Node.js und Typst und verwendet vorhandene Installationen;
- lädt bei Bedarf portables **Node.js LTS (mit npm)** und **Typst** von den offiziellen
  Release-Seiten, prüft die SHA-256-Prüfsummen und legt sie unter
  `%LOCALAPPDATA%\BewerbungsToolkit\tools` ab (ohne Administratorrechte);
- trägt die neuen Werkzeugordner in die Benutzer-PATH ein;
- führt danach `scripts/install.mjs` aus: `npm install`, `config/variables.typ`, Demo-PDF.

Optionen:

~~~powershell
# Optional auch Bun installieren (wird für dieses Repository nicht benötigt):
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -WithBun
# Werkzeuge woanders ablegen:
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -ToolsDir C:\Tools\bewerbungs-toolkit
# PATH nicht dauerhaft ändern:
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1 -NoPersistPath
~~~

**Bun und pnpm sind für dieses Repository nicht nötig**; Docker wird nicht automatisch installiert
(optional für den RAV-Server). macOS/Linux: Node.js und Typst nach
[`docs/SETUP.md`](docs/SETUP.md) installieren, danach `node scripts/install.mjs`.

Mit einem Agenten, der Dateien und ein Terminal bedienen darf (OpenAI Codex CLI/IDE, ChatGPT Codex,
Claude Code, DeepSeek Harness, Cursor), kann man z. B. schreiben:

> Öffne https://github.com/LangLi7/bewerbungs-toolkit, lies AGENTS.md und installiere das Projekt
> unter Windows mit `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1`.
> Der Bootstrap installiert fehlende Werkzeuge (Node.js, Typst) automatisch und prüft das Ergebnis.

Das funktioniert nur, wenn der Agent ein Terminal ausführen darf. **ChatGPT im Browser mit einem
reinen Skill-/Plugin-Chat kann nichts auf deinem Rechner installieren**; dort werden nur Texte
erzeugt. Die Details stehen in [`docs/CHATGPT.md`](docs/CHATGPT.md).

## Voraussetzungen und Werkzeugcheck

- Node.js (mindestens v20; getestet mit v24 und v26 LTS)
- npm (bei Node.js enthalten; für `nodemailer`)
- Typst 0.14 oder neuer (getestet mit 0.14.2 und 0.15.1); das Paket `@preview/muchpdf` wird beim
  ersten Kompilieren geladen
- Optional: Git, Bun/pnpm, Docker (RAV-Server), PowerShell (Windows-Aufgabenplanung)

Prüfen, was bereits installiert ist:

~~~powershell
node scripts/check-tools.mjs
# maschinenlesbar:
node scripts/check-tools.mjs --json
~~~

Installationshilfe für Node.js, Typst, Git und Docker Schritt für Schritt: [`docs/SETUP.md`](docs/SETUP.md).

## Schnellstart: Dossier

~~~powershell
cd Bewerbungsdosier
node scripts/build-variables.mjs
typst compile main.typ
~~~

Das Dossier nutzt `data/*.json`. Solange eine eigene Datei fehlt, verwendet der Generator die
mitgelieferten `data/*.example.json` (fiktive Beispieldaten). Für eine echte Bewerbung:

1. `data/stelle.example.json` → `data/stelle.json` kopieren und anpassen.
2. `data/firma.example.json` → `data/firma.json` kopieren und anpassen.
3. `data/anschreiben.example.json` → `data/anschreiben.json` kopieren und anpassen.
4. `data/profil.example.json` → `data/profil.json` kopieren und anpassen.

Die eigenen `data/*.json`, erzeugte `config/variables.typ`, PDFs, Fotos und Zeugnisse sind in
`.gitignore` ausgenommen. Weitere Details stehen in [`Bewerbungsdosier/README.md`](Bewerbungsdosier/README.md).

Die sichtbaren Platzhalter in `assets/` (SVG) ersetzen passende Fotos; Zeugnisse kommen nach
`unterlagen/` (siehe die README-Dateien dort).

## Lebenslauf-Varianten (Typst)

Neben dem modernen Sidebar-Dossier `Bewerbungsdosier/main.typ` enthält der Export zwei weitere
Layouts, die dieselben `data/*.json` verwenden:

- [`main-minimal.typ`](Bewerbungsdosier/main-minimal.typ) — ATS-freundlich, einspaltig, ohne Foto.
- [`main-classic.typ`](Bewerbungsdosier/main-classic.typ) — klassisch mit Serifenschrift.

Vorschauen: [modern](docs/previews/cv-modern-sidebar.png) · [minimal](docs/previews/cv-minimal.png) · [klassisch](docs/previews/cv-classic.png). Details: [`Bewerbungsdosier/README.md`](Bewerbungsdosier/README.md).

## E-Mail-Entwürfe und Versand

Eine Bewerbungs-E-Mail wird **nie direkt** versendet. Der Ablauf ist:

~~~powershell
npm install
# .env.example nach .env kopieren und Gmail-App-Passwort eintragen (nicht committen)

node scripts/send-application.mjs bewerbung.json   # Entwurf anlegen und vollständig anzeigen
node scripts/send-application.mjs list             # Liste aller Entwürfe
node scripts/send-application.mjs show <id>        # vollständige Vorschau
node scripts/send-application.mjs approve <id>     # erst nach ausdrücklicher Freigabe
node scripts/send-application.mjs send <id>        # senden + RAV aktualisieren
~~~

Die Entwürfe liegen als JSON unter `recherche/email_entwuerfe/` und sind in `.gitignore`
ausgenommen. `send` prüft einen Freigabe-Fingerabdruck; ändert sich der Entwurf nach der Freigabe,
muss erneut freigegeben werden. Ein direktes `--send` gibt es absichtlich nicht.
Zusätzlich entsteht nach jeder Änderung `recherche/email_entwuerfe/ENTWUERFE.md` – die Liste mit
allen vollständigen Entwurfstexten zum Lesen im Editor.

Für den Versand werden `GMAIL_USER` und `GMAIL_APP_PASSWORD` in `.env` benötigt (Gmail-App-Passwort,
nicht das Kontopasswort) oder eine andere SMTP-Konfiguration über `MAIL_ENV_FILE`/`MAIL_SMTP_HOST`.
Regeln und Vorlage: [`recherche/email-vorlage.md`](recherche/email-vorlage.md) und
[`docs/EMAIL-WORKFLOW.md`](docs/EMAIL-WORKFLOW.md).

## RAV-Arbeitsbemühungen

1. `recherche/rav_entries.example.json` nach `recherche/rav_entries.json` kopieren und mit den
   eigenen Einträgen füllen (die Datei ist in `.gitignore`).
2. Server starten – mit Docker (plattformübergreifend):

   ~~~powershell
   cd recherche
   docker compose up -d
   cd ..
   ~~~

   Wird `docker compose` nicht erkannt, `docker-compose up -d` verwenden.

   Ohne Docker: `node recherche/rav_server_ctl.mjs start`.
3. Auf arbeit.swiss das Formular „Nachweis der persönlichen Arbeitsbemühungen" öffnen und
   `recherche/rav_console_script.js` in die Browser-Konsole einfügen.

Anleitung: [`recherche/rav_console_anleitung.md`](recherche/rav_console_anleitung.md). Der Server
läuft plattformübergreifend per Docker Compose; ohne Docker startet man ihn direkt mit Node.js.
Unter Windows kann optional zusätzlich eine Aufgabe in der Aufgabenplanung verwendet werden.

## ChatGPT / Codex

Die Skill ist zusätzlich als ChatGPT-/Codex-Paket vorbereitet:

- `release/bewerbungs-toolkit-plugin.zip` — in ChatGPT über **Plugins → + → Plugin-Archiv hochladen**
  importieren (persönliche Kopie).
- `release/bewerbung-assistant-skill.zip` — in ChatGPT unter **Plugins → Skills → Add → Upload from
  your computer** hochladen; das ZIP enthält genau einen obersten Ordner `bewerbung-assistant/`.
- Repository-Marketplace: `.agents/plugins/marketplace.json`; Plugin-Ordner:
  `plugins/bewerbungs-toolkit/`.
- Codex erkennt `.agents/skills/bewerbung-assistant/` automatisch, Claude Code
  `.claude/skills/bewerbung-assistant/`.

Die Skill kann Texte planen und schreiben, hat aber ohne MCP-Server keinen Zugriff auf dein lokales
Laufwerk, Gmail oder Typst. **Falls dein Konto den separaten Skill-Upload nicht anbietet: Nimm das
Plugin; die Skill ist darin bereits enthalten.** Schritt-für-Schritt-Anleitung, Grenzen und Quellen:
[`docs/CHATGPT.md`](docs/CHATGPT.md). Nach Änderungen an der Skill oder den Regeln:
`node scripts/build-agent-packages.mjs`.

## Dokumentation, Stil und Skills

| Datei | Inhalt |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Einstieg für Agenten (DSH, Codex, Cursor, Gemini, Copilot u. a.) |
| [`CLAUDE.md`](CLAUDE.md) | Einstieg für Claude Code |
| [`docs/SCHREIBSTIL.md`](docs/SCHREIBSTIL.md) | Verbindliche Stildefinition (Anschreiben, E-Mail, Lebenslauf) |
| [`docs/EMAIL-WORKFLOW.md`](docs/EMAIL-WORKFLOW.md) | Entwurf, Vorschau, Freigabe, Versand |
| [`docs/SKILLS.md`](docs/SKILLS.md) | Skills, automatische Erkennung, Nutzung |
| [`docs/KOMPATIBILITAET.md`](docs/KOMPATIBILITAET.md) | Harnesses, Browser-Chats, Windows/macOS/Linux, Gmail |
| [`docs/ANTWORTEN-AUF-BEWERBUNGSRUECKMELDUNGEN.md`](docs/ANTWORTEN-AUF-BEWERBUNGSRUECKMELDUNGEN.md) | Antworten auf Absagen, Einladungen, Zwischenstände und Rückfragen |
| [`docs/CHATGPT.md`](docs/CHATGPT.md) | ChatGPT/Codex: Skill-Upload, Plugin-ZIP, Marketplace, MCP-Grenzen |
| [`docs/SETUP.md`](docs/SETUP.md) | Installation von Node.js, Typst, Git und Docker; Werkzeugcheck |
| [`skills/bewerbung-assistant/SKILL.md`](skills/bewerbung-assistant/SKILL.md) | Bewerbungs-Skill (Ablauf, Regeln, Referenzen) |
| [`Bewerbungsdosier/README.md`](Bewerbungsdosier/README.md) | Aufbau und Bedienung des Typst-Dossiers |

## Kompatibilität

Das Projekt ist nicht an einen bestimmten Agenten gebunden. **Claude Code, OpenAI Codex, DeepSeek
Harness, Cursor, Copilot und Gemini CLI** können lokal mit Dateien und Terminal arbeiten; die
gemeinsame Anleitung ist `AGENTS.md`, für Claude Code zusätzlich `CLAUDE.md`. **ChatGPT und Claude
im Browser** haben keinen Zugriff auf das lokale Laufwerk oder Terminal; sie benötigen Uploads, ein
Repository oder Connectoren. Ein Gmail-Connector eines Browser-Chats umgeht die lokale
Entwurfsprüfung; die Freigabe muss dann manuell sichergestellt werden. Details und eine Matrix
stehen in [`docs/KOMPATIBILITAET.md`](docs/KOMPATIBILITAET.md).

## Assistent (Flue, optional)

Unter `flue-bewerbung-assistant/` liegt ein kleiner optionaler Agent für Jobsuche, Firmenrecherche
und Anschreiben (Flue, TypeScript). Er verweist auf dieselben Regeln:

~~~powershell
cd flue-bewerbung-assistant
pnpm install
# .env.example nach .env kopieren und den Modell-Schlüssel eintragen (nicht committen)
pnpm exec flue run src/agents/bewerbung-assistant.ts --message "Hilf mir, eine Bewerbung zu schreiben."
~~~

Ohne Flue lassen sich dieselben Regeln in jedem anderen Agenten über `AGENTS.md` nutzen.

## Datenschutz und Veröffentlichung

- Keine Zugangsdaten, `.env`-Dateien, persönlichen Daten, Fotos, Zeugnisse, PDFs, Datenbanken,
  Entwürfe oder Bewerbungslisten committen.
- `.gitignore` schützt die Arbeitsdaten. Vor einem Push mit `git status` prüfen, was wirklich
  enthalten ist.
- Das Repository enthält keine Lizenzdatei; vor einer Veröffentlichung entscheiden, unter welcher
  Lizenz der Code stehen soll.

## Ausblick

Der Mail-Teil ist bewusst klein (Node.js + Gmail-App-Passwort) und noch kein vollwertiger
E-Mail-Client. [RustMailer](https://github.com/rustmailer/rustmailer) ist als Beispiel für einen
möglichen späteren Ausbau genannt (IMAP/SMTP/Gmail-API-Middleware mit Weboberfläche und API), aber
nicht eingebunden. Siehe [`docs/KOMPATIBILITAET.md`](docs/KOMPATIBILITAET.md).

Ein zweites Beispiel ist [JustAJobApp/jobseeker-analytics](https://github.com/JustAJobApp/jobseeker-analytics):
ein selbst hostbarer Bewerbungstracker, der Gmail per OAuth verbindet und Bestätigungsmails zu
Bewerbungen in einem Dashboard sammelt. Das ist ein Vorbild für eine spätere automatische
Statusverfolgung (Eingang, Absage, Einladung, Nachfassen); auch dieses Projekt ist nicht eingebunden.
