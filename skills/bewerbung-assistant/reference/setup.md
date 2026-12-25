# Setup und Werkzeugcheck (Schritt für Schritt)

Diese Anleitung führt von einem leeren Rechner bis zum fertigen Dossier und zu einer
Bewerbungs-E-Mail. Alle Pfade sind relativ zum Repository. Es gibt **keinen festen Laufwerkspfad**:
Die Skripte finden den Projektordner über ihren eigenen Speicherort, und die Skill/ das Plugin
verwenden relative Verweise. Wenn das Repository an einem anderen Ort liegt, funktioniert alles
genauso.

## 1. Repository bereitstellen

Option A: von GitHub klonen:

~~~powershell
git clone https://github.com/LangLi7/bewerbungs-toolkit.git
cd bewerbungs-toolkit
~~~

Option B: ein ZIP/Archiv des Repositories entpacken und den Ordner öffnen.

### Windows: automatisch (Plug and Play)

Auf Windows genügt nach dem Klonen oder Entpacken ein Befehl im Projektordner:

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1
~~~

Alternativ `install.cmd` doppelklicken. Der Bootstrap:

1. verwendet vorhandene Node.js- und Typst-Installationen, wenn sie mindestens 20 bzw. 0.14 sind;
2. lädt sonst portables **Node.js LTS mit npm** von nodejs.org und **Typst** von den
   GitHub-Releases, prüft die SHA-256-Prüfsummen und legt beides unter
   `%LOCALAPPDATA%\BewerbungsToolkit\tools` ab (keine Administratorrechte nötig);
3. trägt die Werkzeugordner in die Benutzer-PATH ein (abschaltbar mit `-NoPersistPath`);
4. startet `node scripts/install.mjs`: `npm install`, `config/variables.typ` erzeugen,
   `Bewerbungsdosier/main.pdf` kompilieren.

Optionen: `-WithBun` installiert zusätzlich Bun (optional, wird für dieses Repository nicht
gebraucht), `-ToolsDir <Ordner>` wählt ein anderes Zielverzeichnis. Bun, pnpm und Docker sind
optionale Zusatzwerkzeuge; Node.js, npm und Typst werden automatisch installiert.

### Wenn die Werkzeuge schon vorhanden sind

Dann genügt:

~~~powershell
node scripts/install.mjs
~~~

Das Skript prüft die Werkzeuge (siehe Abschnitt 3), installiert `nodemailer`, erzeugt
`config/variables.typ` und kompiliert das Demo-Dossier `Bewerbungsdosier/main.pdf`. Fehlen Node.js
oder Typst, bricht es mit einem Hinweis auf `install.ps1` (Windows) bzw. `docs/SETUP.md` ab.
Mit einem Codex/Claude-Code/DSH-Agenten kannst du direkt sagen: „Lies AGENTS.md und installiere das
Projekt.“ Auf Windows führt der Agent `install.ps1` aus, das die fehlenden Werkzeuge selbst
installiert.

### macOS und Linux

Node.js und Typst zuerst wie in Abschnitt 2 beschrieben installieren, danach
`node scripts/install.mjs` ausführen. Ein automatischer Bootstrap für macOS/Linux ist derzeit
nicht enthalten.

## 2. Werkzeuge installieren (manuell / macOS und Linux)

### Node.js (Pflicht, mindestens Version 20)

1. Node.js von <https://nodejs.org/> installieren (LTS-Version).
2. Terminal neu öffnen und prüfen:
   ~~~powershell
   node --version
   npm --version
   ~~~

### Typst (Pflicht, mindestens Version 0.14)

Typst ist der Satz- und PDF-Generator für das Dossier.

**Windows:**

~~~powershell
winget install --id Typst.Typst -e
~~~

Falls `winget` nicht installiert ist oder nicht funktioniert: das passende ZIP von
<https://github.com/typst/typst/releases> herunterladen, `typst.exe` in einen Ordner im `PATH`
legen (z. B. `C:\Tools\typst`) oder Docker verwenden (siehe unten).

**macOS:**

~~~bash
brew install typst
~~~

**Linux:** Paket der Distribution installieren oder das Release-ZIP von
<https://github.com/typst/typst/releases> verwenden.

**Mit Rust:**

~~~bash
cargo install --locked typst-cli
~~~

**Mit Docker (wenn Docker vorhanden ist):**

~~~bash
docker run --rm -v "$PWD":/work -w /work ghcr.io/typst/typst:latest compile Bewerbungsdosier/main.typ
~~~

Danach Terminal neu öffnen und prüfen:

~~~powershell
typst --version
~~~

Spätere Updates: `typst update` (bei Installation über das Release-ZIP) oder die
Paketverwaltung erneut ausführen.

Beim ersten Kompilieren lädt Typst das Paket `@preview/muchpdf` aus Typst Universe. Dafür wird
einmalig eine Internetverbindung benötigt.

### Optional: Git, Docker, npm

- **Git:** <https://git-scm.com/> — für GitHub-Veröffentlichung.
- **Docker + Compose:** optional für den RAV-JSON-Server. Auf manchen Installationen heisst der
  Befehl `docker compose`, auf anderen `docker-compose`. Beides funktioniert; die Skripte probieren
  beide Varianten.
- **npm:** wird mit Node.js installiert und nur für den E-Mail-Versand (`nodemailer`) gebraucht.

## 3. Automatischer Werkzeugcheck

Im Projektordner ausführen:

~~~powershell
node scripts/check-tools.mjs
~~~

Das Skript prüft Node.js, Typst, npm, Git, Docker/Compose, `nodemailer`, `.env`, die
RAV-Beispieldatei und die Typst-Vorlagen. Es verändert nichts. Auf Windows installiert
`install.ps1` fehlende Pflichtwerkzeuge automatisch; danach genügt `node scripts/install.mjs`. Ein maschinenlesbarer Bericht für
Agenten:

~~~powershell
node scripts/check-tools.mjs --json
~~~

Typische Ausgabe:

~~~text
[OK]   Node.js >= 20: v24.x.x
[OK]   Typst >= 0.14: typst 0.14.x
[WARN] nodemailer: not installed
Required tools are available.
~~~

`WARN` bei optionalen Punkten bedeutet nur, dass ein Zusatzschritt fehlt (z. B. E-Mail-Versand
oder RAV-Daten). `FAIL` bei Node.js oder Typst muss zuerst behoben werden.

### Den Check durch einen Agenten/Plugin ausführen lassen

- **Codex, Claude Code, DeepSeek Harness, Cursor:** Im Repository starten und fragen:
  „Prüfe mit `node scripts/check-tools.mjs`, ob Node, Typst und die optionalen Werkzeuge
  installiert sind, und erkläre mir die fehlenden Schritte.“
- **ChatGPT (Plugin/Skill):** Im Chat fragen: „Welche Werkzeuge brauche ich für das
  Bewerbungs-Toolkit, und wie prüfe ich, ob Typst installiert ist?“ Das Plugin kann den Befehl im
  Chat nicht selbst ausführen, liefert aber die Schritte aus `reference/setup.md`; den Befehl
  führst du lokal in PowerShell/Terminal aus und kannst die Ausgabe zurückgeben.
- Der Skill liegt dafür als `reference/setup.md` auch im Plugin-Paket.

## 4. Abhängigkeiten installieren

~~~powershell
npm install
~~~

Installiert `nodemailer` für den E-Mail-Versand. Ohne E-Mail-Versand kann dieser Schritt
übersprungen werden. Beim Flue-Assistenten zusätzlich:

~~~powershell
cd flue-bewerbung-assistant
pnpm install
cd ..
~~~

## 5. Dossier bauen

~~~powershell
cd Bewerbungsdosier
# Fiktive Beispieldaten für eine echte Bewerbung kopieren und anpassen:
Copy-Item data\stelle.example.json data\stelle.json
Copy-Item data\firma.example.json data\firma.json
Copy-Item data\anschreiben.example.json data\anschreiben.json
Copy-Item data\profil.example.json data\profil.json
node scripts/build-variables.mjs
typst compile main.typ
~~~

Die eigene `data/*.json` und die generierte `config/variables.typ` werden nicht eingecheckt.
Weitere Layouts:

~~~powershell
typst compile main-minimal.typ
typst compile main-classic.typ
~~~

## 6. Bewerbungs-E-Mail (optional)

1. `.env.example` nach `.env` kopieren und `GMAIL_USER` sowie `GMAIL_APP_PASSWORD` eintragen.
   Das App-Passwort wird im Google-Konto mit Zwei-Faktor-Authentifizierung erzeugt.
2. `scripts/application.example.json` nach `bewerbung.json` kopieren, Empfänger, Betreff, Text,
   Signatur und PDF-Pfad anpassen.
3. Ablauf vom Projektroot:

~~~powershell
node scripts/send-application.mjs bewerbung.json   # Entwurf anlegen und anzeigen
node scripts/send-application.mjs list             # Entwürfe als Liste
node scripts/send-application.mjs show <id>        # vollständiger Text
node scripts/send-application.mjs approve <id>     # erst nach ausdrücklicher Freigabe
node scripts/send-application.mjs send <id>        # senden + RAV aktualisieren
~~~

## 7. RAV-Server (optional)

~~~powershell
Copy-Item recherche\rav_entries.example.json recherche\rav_entries.json
cd recherche
docker-compose up -d
# oder, falls die Compose-Integration installiert ist:
docker compose up -d
cd ..
~~~

Ohne Docker: `node recherche/rav_server_ctl.mjs start`. Danach auf arbeit.swiss das Formular
öffnen und `recherche/rav_console_script.js` in die Konsole einfügen.

## 8. ChatGPT/Codex-Plugin

Siehe [`CHATGPT.md`](CHATGPT.md). Kurz:

1. Plugin-ZIP [`../release/bewerbungs-toolkit-plugin.zip`](../release/bewerbungs-toolkit-plugin.zip)
   in ChatGPT unter **Plugins → + → Plugin-Archiv hochladen** importieren.
2. Das Repository ist unter <https://github.com/LangLi7/bewerbungs-toolkit> veröffentlicht. Als Marketplace hinzufügen
   (ChatGPT Desktop/Codex) mit `codex plugin marketplace add LangLi7/bewerbungs-toolkit`.
3. Codex kann das Projekt unter Windows auch direkt installieren lassen:
   `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1` installiert fehlende
   Werkzeuge (Node.js, Typst) automatisch und richtet danach alles ein.

## 9. Fehlerbehebung

- **`typst` wird nicht gefunden:** Terminal neu öffnen (PATH wird erst dann neu geladen),
  Installationspfad prüfen oder `typst.exe` in einen Ordner im PATH kopieren.
- **`muchpdf` kann nicht geladen werden:** Internetverbindung/Proxy prüfen und erneut kompilieren;
  Typst lädt das Paket einmalig aus Typst Universe.
- **`npm` wird nicht gefunden:** Node.js neu installieren; das Terminal neu öffnen.
- **`docker compose` wird nicht erkannt:** `docker-compose` verwenden. Der Helfer probiert beides.
- **Plugin-Import schlägt fehl:** Prüfen, ob `plugin.json` im ZIP ganz oben liegt (nicht in einem
  Unterordner). Das Plugin-Archiv unter `release/` verwenden oder neu bauen:
  `node scripts/build-agent-packages.mjs`.
- **Skill allein lässt sich nicht hochladen:** Das ist je nach Konto/Oberfläche möglich. Dann das
  Plugin verwenden; die Skill ist darin enthalten.

