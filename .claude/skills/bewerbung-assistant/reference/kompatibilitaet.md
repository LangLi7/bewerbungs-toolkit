# Kompatibilität mit anderen Agenten und Harnesses

## Kurzantwort

Das Projekt ist **weitgehend portabel**, weil es im Kern aus Markdown-Regeln, JSON-Daten, Node.js-
Skripten und Typst-Dateien besteht. Es ist nicht an DeepSeek Harness gebunden. Zwei Einschränkungen
bleiben:

1. **Browser-Chats ohne lokalen Datei- oder Terminalzugriff** (ChatGPT im Browser, Claude im
   Browser) können das Projekt nicht direkt bedienen. Sie brauchen eine hochgeladene Kopie, ein
   Repository oder einen Connector.
2. **Einige Komfortfunktionen sind Windows-spezifisch** (Aufgabenplanung für den RAV-Server,
   PowerShell-Beispiele). Die Skripte selbst laufen auch auf macOS/Linux; der Server muss dort von
   Hand gestartet werden.

## Matrix

| Harness / Agent | Dateien lesen/schreiben | Terminal (Node, Typst) | Anleitung | Skill | E-Mail-Versand | Eignung |
|---|---|---|---|---|---|---|
| **DeepSeek Harness (AGENTS.md + `.dsh`-Skills)** | lokal | ja | `AGENTS.md`, `Bewerbungsdosier/AGENTS.md` | `skills/` + externe `.dsh/skills` | `.env` + `send-application.mjs` | vollständig |
| **Claude Code (CLI/IDE)** | lokal | ja | `CLAUDE.md` → `AGENTS.md` | `.claude/skills/bewerbung-assistant/` (automatisch) | lokale Skripte + `.env` | vollständig |
| **OpenAI Codex (CLI/IDE)** | lokal | ja | `AGENTS.md` | `.agents/skills/bewerbung-assistant/` + Plugin-Marketplace | lokale Skripte + `.env` | vollständig |
| **OpenAI Codex Cloud** | Repository | ja, Linux-Sandbox | `AGENTS.md` | Repository | nur mit hinterlegten Secrets; kein Windows-Aufgabenplaner | teilweise |
| **Cursor / Copilot / Gemini CLI** | lokal | ja | `AGENTS.md` (Copilot: `.github/copilot-instructions.md`) | `skills/` als Markdown lesen | lokale Skripte + `.env` | vollständig |
| **ChatGPT im Browser (Web/Desktop/Mobile)** | Upload, Plugin, Connectoren | nein (ausser Code-Interpreter/Connector) | Plugin/Skill | Skill-Upload oder Plugin (`plugins/bewerbungs-toolkit`) | Gmail-Connector möglich; lokale Entwürfe werden nicht automatisch genutzt | teilweise (Texte) |
| **Claude im Browser/Desktop** | nur Upload/MCP | nein (ausser Connector) | nicht automatisch | nur als hochgeladene Datei | hängt von Connectoren/MCP ab | eingeschränkt |

„Vollständig" heisst: Der Agent kann die Dateien lesen, die Skripte ausführen und die Regeln in
`AGENTS.md` automatisch finden. Die tatsächlichen Rechte hängen vom Harness und vom Betriebssystem
ab.

## Was für Portabilität bereits eingebaut ist

- `AGENTS.md` in der Projektwurzel beschreibt Zweck, Regeln, Ablauf und Datenschutz.
- `CLAUDE.md` verweist auf `AGENTS.md`; `.github/copilot-instructions.md` ebenso.
- Die Bewerbungs-Skill liegt sichtbar unter `skills/bewerbung-assistant/` und verwendet relative
  Pfade. Sie wird per `node scripts/build-agent-packages.mjs` nach `.agents/skills/` (Codex),
  `.claude/skills/` (Claude Code) und ins Plugin kopiert; das Plugin und die ZIP-Archive stehen
  unter `plugins/bewerbungs-toolkit/` und `release/`.
- Die Stildefinition steht in `docs/SCHREIBSTIL.md`, der E-Mail-Ablauf in
  `docs/EMAIL-WORKFLOW.md`.
- `scripts/send-application.mjs` verwendet keine DSH-Werkzeuge. Es braucht nur Node.js, `nodemailer`
  und Zugangsdaten in einer `.env`. Die Pfade werden relativ zum Projekt berechnet.
- `.env.example` beschreibt die nötigen Variablen (`GMAIL_USER`, `GMAIL_APP_PASSWORD`).
- Die RAV-Skripte sind reines Node.js. Der automatische Start nutzt unter Windows die
  Aufgabenplanung; auf macOS/Linux startet man den Server mit
  `node recherche/rav_server_ctl.mjs start`.
- Die Typst-Dateien verwenden keine DSH-Funktionen; nötig sind Typst 0.14.x und das Paket
  `@preview/muchpdf` (wird beim ersten Kompilieren geladen).
- `.gitignore` trennt private Daten vom veröffentlichbaren Code.

## Was für Browser-Chats fehlt

Ein Browser-Chat bei ChatGPT oder Claude hat keinen Zugriff auf `dem lokalen Projektordner`. Er kann
deshalb weder das Typst-Dossier kompilieren noch `send-application.mjs` ausführen noch den lokalen
RAV-Server starten. Möglich ist:

- Dateien (z. B. `AGENTS.md`, `docs/SCHREIBSTIL.md`, einzelne JSON-Dateien) von Hand hochladen und
  den Text dort schreiben lassen; das Ergebnis muss danach lokal in das Projekt zurückgeführt werden.
- Ein GitHub-Repository verbinden und einen Cloud-Agenten (Codex Cloud, Claude Code im Repository
  usw.) verwenden. Dann gelten aber die Regeln der jeweiligen Cloud-Umgebung, und Secrets müssen dort
  separat hinterlegt werden.
- Den Gmail-Connector des Anbieters (siehe Screenshot „OpenAI Gmail") nur für Lesen/Suchen von Mails
  verwenden. Für Bewerbungen gilt weiterhin: **Der Agent darf nur senden, wenn der vollständige
  Entwurf vorher im Chat gezeigt und ausdrücklich freigegeben wurde.** Ein Connector, der direkt auf
  das Postfach zugreift, umgeht die Entwurfsdateien und die Freigabe-Prüfung des Projekts. Wenn du
  diesen Weg nutzt, musst du die Freigabe selbst sicherstellen.

## RustMailer als Idee für die Zukunft

`https://github.com/rustmailer/rustmailer` ist ein selbst gehosteter E-Mail-Dienst für IMAP,
SMTP und Gmail API mit Weboberfläche und API. Das aktuelle Projekt nutzt für den Versand ein
schmales Node.js-Skript mit Gmail-App-Passwort und für Recherche/Entwürfe einen Assistenten. Der
Mail-Teil ist bewusst klein und noch kein vollwertiger E-Mail-Client.

RustMailer ist **nicht eingebunden**. Es dient als Vorbild für einen möglichen späteren Ausbau:
- zentrale Mail-Verwaltung mit Postfach, Entwürfen und Versandstatus,
- API für mehrere Agenten/Harnesses,
- Betrieb als eigener Dienst statt Zugangsdaten in jedem Agentenprozess.

Vor einer Übernahme muss die Lizenz des Projekts geprüft werden (auf GitHub ist sie als „Other"
gekennzeichnet). Für die nächste Ausbaustufe genügt es, die bestehende Entwurfsliste um eine
Weboberfläche zu erweitern; dafür muss kein ganzer Mail-Server neu gebaut werden.

Ein zweites Beispiel ist [JustAJobApp/jobseeker-analytics](https://github.com/JustAJobApp/jobseeker-analytics):
ein selbst hostbarer Bewerbungstracker, der ein Gmail-Konto per OAuth verbindet, Bestätigungsmails
zu Bewerbungen auswertet und den Status in einem Dashboard anzeigt. Für dieses Projekt ist das
vorbildhaft für eine spätere **automatische Statusverfolgung** (Eingang bestätigt, Absage,
Einladung, Nachfassen), ohne jede Antwort von Hand in eine Liste zu übertragen. Wichtig für einen
eigenen Nachbau: schmale Suchfilter, nur notwendige Metadaten speichern, keine Mailinhalte
unbegrenzt archivieren und die Verbindung (OAuth) eng begrenzen. Auch dieses Projekt ist **nicht
eingebunden**; es dient nur als konzeptionelles Beispiel.


## Plattform-Hinweise

### Windows

- Node.js ab Version 20, Typst 0.14.x und optional PowerShell verwenden.
- Empfohlen: Docker Desktop. Einmalig im Ordner `recherche`: `docker compose up -d --build` (oder `docker-compose up -d --build`); der
  Container startet ohne Terminalfenster und läuft dank `restart: unless-stopped` mit Docker Desktop
  neu.
- Ohne Docker: `node recherche/rav_server_ctl.mjs start` (lokaler Node-Prozess) oder optional eine
  Aufgabe in der Aufgabenplanung.
- Pfade in Beispielen mit Backslash oder als relative Pfade schreiben.

### macOS / Linux

- Node.js ab Version 20 und Typst 0.14.x installieren; Typst-Pakete werden beim ersten Kompilieren
  geladen.
- `schtasks` gibt es nicht. Der RAV-Server wird per Docker Compose oder mit
  `node recherche/rav_server_ctl.mjs start` gestartet.
- `scripts/send-application.mjs` läuft unverändert; `.env` mit Gmail-App-Passwort anlegen.
- Pfade in eigenen Skripten mit `/` schreiben; die vorhandenen Skripte verwenden `node:path`.

### Gmail

- Für den Versand wird ein Google-Konto mit aktivierter Zwei-Faktor-Authentifizierung und einem
  **App-Passwort** benötigt. Das App-Passwort ist kein Kontopasswort und gehört nur in `.env` oder
  eine Secret-Datei.
- Gmail setzt Grenzen für Anhänge (ca. 25 MB) und Versandvolumen. Ein Bewerbungsdossier sollte
  deutlich kleiner sein; Bilder und Zeugnisse komprimieren.
- Alternativ kann `MAIL_ENV_FILE` auf eine andere .env-Datei zeigen und `MAIL_SMTP_HOST` /
  `MAIL_SMTP_PORT` für einen anderen SMTP-Anbieter gesetzt werden.

## Empfehlung für einen Wechsel des Harness

1. Repository bzw. Exportordner öffnen.
2. `AGENTS.md` und `docs/SCHREIBSTIL.md` lesen lassen.
3. `npm install` und `typst compile` einmal ausführen, um die Umgebung zu prüfen.
4. `.env` aus `.env.example` anlegen; keine Secrets in den Chat schreiben.
5. Mit einer Test-Bewerbung den Ablauf Entwurf → Vorschau → Freigabe → Versand (an die eigene
   Adresse) prüfen.

