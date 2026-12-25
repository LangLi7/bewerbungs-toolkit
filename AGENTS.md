# AGENTS.md — Bewerbungs-Toolkit

Diese Datei gilt für alle Agenten, die in diesem Projekt arbeiten (DeepSeek Harness, Codex, Claude
Code, Cursor, Copilot, Gemini CLI und andere). Sie beschreibt Ziel, Regeln und die Reihenfolge der
Dokumente. Verbindliche Detailregeln stehen in den verlinkten Dateien.

## 1. Zweck

Werkzeuge für eine individuelle Bewerbung als IT-Praktikant (80 %) in der Schweiz:

- **Typst-Bewerbungsdossier** aus JSON-Daten erzeugen (Deckblatt, Anschreiben, Lebenslauf, Zeugnisse).
- **Stellen- und Firmenrecherche** dokumentieren.
- **Bewerbungs-E-Mails** als Entwurf schreiben, dem Nutzer zeigen, erst nach Freigabe senden und
  anschliessend die RAV-Arbeitsbemühungen nachführen.
- **Datenschutz:** private Bewerbungsdaten und Zugangsdaten bleiben lokal.

## 2. Dokumente in der richtigen Reihenfolge lesen

1. `docs/SCHREIBSTIL.md` — verbindliche Stildefinition (Anschreiben, E-Mail, Lebenslauf).
   Setup und Werkzeugcheck: `docs/SETUP.md`.
2. `docs/EMAIL-WORKFLOW.md` — Entwurf, Liste, Vorschau, Freigabe, Versand.
3. `docs/ANTWORTEN-AUF-BEWERBUNGSRUECKMELDUNGEN.md` — Antworten auf persönliche Rückmeldungen.
4. `skills/bewerbung-assistant/SKILL.md` — Arbeitsablauf der Bewerbungs-Skill.
5. `docs/KOMPATIBILITAET.md` — Besonderheiten je Harness und Plattform.
   Für ChatGPT/Codex-Paketierung: `docs/CHATGPT.md`.
6. Für Arbeiten am Dossier zusätzlich `Bewerbungsdosier/AGENTS.md` und
   `Bewerbungsdosier/README.md` lesen.

## 3. Regeln

- **Keine erfundenen Fakten** über die Person, ihre Ausbildung, Noten, Zeugnisse oder über Firmen.
  Fehlende Angaben beim Nutzer erfragen.
- **Wahrheitspflicht bei Abschlüssen:** Ein Abschluss wird nur als abgeschlossen bezeichnet, wenn er
  belegt ist. Laufende oder geplante Abschlüsse werden ausdrücklich als solche gekennzeichnet.
- **E-Mail nur mit Freigabe:** Keine Bewerbungs-E-Mail ohne vollständige Vorschau (Empfänger,
  Betreff, Text, Signatur, Anhang) und ausdrückliche Zustimmung des Nutzers. Danach die Reihenfolge
  `approve <id>` → `send <id>` einhalten. `--send` wird absichtlich abgelehnt.
- **Privat bleibt privat:** Persönliche Daten, Bewerbungsdaten, PDFs, Fotos, Zeugnisse, .env-Dateien,
  Datenbanken, Message-IDs und Entwürfe nicht in ein Repository schreiben. Vor jedem Commit den
  Export-/Ignorierstatus prüfen. Secrets niemals lesen, ausgeben oder in Chatprotokolle kopieren.
- **Struktur nicht neu erfinden:** Das Typst-Layout in `main.typ` nicht nachbauen; Daten in
  `data/*.json` ändern und `config/variables.typ` generieren.
- **Schweizer Formalia** einhalten (`ss`, `Freundliche Grüsse`, `Beilagen`, `Nationalität`).
- **Jede Bewerbung individuell** formulieren. Keine Massenmails, kein BCC, keine erfundenen
  Ansprechpersonen.
- **Sprache:** Code, Bezeichner, Kommentare, Logs und Commit-Messages englisch; Dokumentation und
  Chat-Antworten deutsch. Kein Denglisch in ganzen Sätzen.
- **Keine Zugangsdaten** in Dateien, Skills, Doku oder Logs. Konten werden über `.env` oder
  Secret-Dateien eingebunden (siehe `.env.example`).

## 4. Standard-Ablauf für eine Bewerbung

1. **Stelle und Firma recherchieren** (Skill, Referenzdateien).
2. **Profil prüfen** (belegbare Fakten; nichts erfinden).
3. **Anschreiben** nach YOU–ME–WE–Schluss und `docs/SCHREIBSTIL.md` schreiben.
4. **Dossier bauen** (Typst-Daten, falls vorhanden):
   - `node scripts/build-variables.mjs` im Dossierordner
   - `typst compile main.typ`
5. **E-Mail-Entwurf** anlegen: `node scripts/send-application.mjs bewerbung.json`
6. **Liste und Vorschau zeigen:** `list` und `show <id>`; auf Freigabe warten.
7. **Nach Freigabe senden:** `approve <id>` und `send <id>` (aktualisiert RAV-Liste und Server).
8. **RAV:** Falls nötig `recherche/rav_console_script.js` auf arbeit.swiss ausführen.

## 4a. Installationsauftrag (z. B. „installiere das Repository“)

Wenn der Nutzer ausdrücklich sagt, du sollst dieses Repository installieren, und du hast Terminal-
und Dateizugriff:

1. Repository klonen/öffnen und `AGENTS.md` sowie `docs/SETUP.md` lesen.
2. **Windows:** `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1` ausführen.
   Der Bootstrap verwendet vorhandene Werkzeuge oder installiert fehlende portable Node.js LTS
   (mit npm) und Typst (mit SHA-256-Prüfung) nach `%LOCALAPPDATA%\BewerbungsToolkit\tools`,
   trägt sie in die Benutzer-PATH ein und richtet danach das Projekt ein. Keine Administratorrechte
   nötig. `-WithBun` installiert optional auch Bun.
3. **macOS/Linux:** Node.js 20+ und Typst 0.14+ nach `docs/SETUP.md` installieren, danach
   `node scripts/install.mjs` ausführen.
4. Anschließend `node scripts/check-tools.mjs` prüfen. Fehlende optionale Punkte (`.env`,
   `recherche/rav_entries.json`) nur nennen, nicht ungefragt mit Geheimnissen füllen.
5. Ein ausdrücklicher Installationsauftrag erlaubt die nötigen Systemänderungen; Zugangsdaten und
   persönliche Daten trotzdem weder anfordern noch ausgeben.
6. Ohne Terminal (z. B. ChatGPT Web mit Skill/Plugin): klar sagen, dass du nichts installieren
   kannst, und die Schritte aus `docs/SETUP.md` nennen.

## 5. Häufige Befehle

~~~powershell
# Werkzeuge prüfen
node scripts/check-tools.mjs

# Dossier
cd Bewerbungsdosier
node scripts/build-variables.mjs
typst compile main.typ

# E-Mail-Entwürfe und Versand (vom Projektroot)
node scripts/send-application.mjs bewerbung.json
node scripts/send-application.mjs list
node scripts/send-application.mjs show <id>
node scripts/send-application.mjs approve <id>
node scripts/send-application.mjs send <id>

# Skill-Kopien und ChatGPT-/Codex-Archive neu bauen
node scripts/build-agent-packages.mjs

# RAV-Server: Docker (empfohlen) oder lokaler Node-Prozess
cd recherche
# falls "docker compose" nicht erkannt wird: docker-compose up -d
docker compose up -d
cd ..
# ohne Docker:
node recherche/rav_server_ctl.mjs start
node recherche/rav_server_ctl.mjs status
~~~

## 6. Abhängigkeiten

- Node.js (mindestens v20; getestet mit v24 und v26 LTS)
- Typst 0.14 oder neuer (getestet mit 0.14.2 und 0.15.1), Paket `@preview/muchpdf` (wird beim ersten
  Kompilieren geladen)
- `npm install` im Projektroot für `nodemailer`
- Optional: Git, Bun/pnpm, Docker (RAV-Server-Container), PowerShell (Windows-Aufgabenplanung)

