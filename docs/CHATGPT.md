# ChatGPT, Codex und GitHub: Skill, Plugin, MCP

Diese Seite beschreibt, wie das Projekt für ChatGPT und Codex aufbereitet ist und was davon
tatsächlich in welcher Oberfläche funktioniert.

## Die drei Ebenen

| Ebene | Dateien | Zweck |
|---|---|---|
| **Skill** | `skills/bewerbung-assistant/` | Anweisungen, Referenzen und Beispielvorlagen für wiederkehrende Bewerbungsarbeit. |
| **Plugin** | `plugins/bewerbungs-toolkit/` + `.agents/plugins/marketplace.json` | Installierbares Paket, das die Skill (später auch MCP-Server) bündelt. |
| **MCP** | noch nicht enthalten | Werkzeuge für echte Aktionen (Dateien, Typst, Gmail, RAV). Ein Plugin kann später einen MCP-Server mitliefern. |

Die Skill ist eigenständig: Alle Regeln, auf die sie verweist, liegen in ihrem Ordner unter
`reference/`. Das Plugin kopiert dieselbe Skill nach `plugins/bewerbungs-toolkit/skills/`. Die
Kopien werden mit einem Befehl synchron gehalten:

~~~powershell
node scripts/build-agent-packages.mjs
~~~

Der Befehl aktualisiert `.agents/skills/`, `.claude/skills/` und die Plugin-Skill und baut danach
die beiden Archive unter `release/` neu.

## Sofort in ChatGPT verwenden

### Variante A: Plugin-Archiv hochladen (empfohlen für ChatGPT Web/Desktop/Mobile)

1. In ChatGPT links **Plugins** öffnen.
2. **+ → Plugin-Archiv hochladen** (in der englischen Oberfläche teilweise **Add ZIP file**).
3. `release/bewerbungs-toolkit-plugin.zip` auswählen und importieren.
4. Das Plugin in einem neuen Chat über **@** auswählen und z. B. schreiben:
   „Hilf mir, ein individuelles Anschreiben für diese Stelle zu schreiben. Hier ist meine Stelle:"

Das ist ein **persönlicher Import**: Der Import ist eine Kopie und bekommt keine automatischen
Updates aus dem GitHub-Repository. Für eine neue Version das aktualisierte Archiv hochladen. In
verwalteten Workspaces braucht das Hochladen eine Berechtigung bzw. einen Administrator.

### Variante B: Skill einzeln hochladen

1. **Plugins → Skills → Add → Upload from your computer** öffnen.
2. `release/bewerbung-assistant-skill.zip` auswählen (das ZIP enthält genau einen obersten Ordner
   `bewerbung-assistant/` mit `SKILL.md`).
3. ChatGPT prüft die Skill automatisch. Je nach Inhalt kann sie sofort verfügbar sein, als
   **Needs Review** markiert werden oder als **Blocked** abgelehnt werden. Vor dem Hochladen lohnt
   sich ein Blick in `SKILL.md` und `reference/`.

Ob Standalone-Skills in der eigenen ChatGPT-Oberfläche verfügbar sind, hängt vom Plan, Workspace
und Ausrollstand ab. **Wenn der Skill-Upload in deinem Konto oder deiner Oberfläche nicht angeboten
wird, ist das kein Problem: Nimm Variante A (Plugin). Die Skill ist im Plugin enthalten und wird
zusammen mit ihm installiert.** Variante B ist nur eine Alternative, kein notwendiger Zwischenschritt.

## Werkzeugcheck (Typst, Node, Docker)

Bevor Dateien gebaut oder E-Mails versendet werden, kann ein Agent prüfen, welche Werkzeuge
installiert sind:

~~~powershell
node scripts/check-tools.mjs
~~~

Das Skript benötigt nur Node.js und prüft u. a. Node.js, npm, Typst, Git, Docker/Compose,
`nodemailer`, `.env`, die RAV-Datei und die Typst-Vorlagen. Ein maschinenlesbarer Bericht mit
`--json` hilft Agenten. Die vollständige Installationsanleitung inklusive Typst (Windows, macOS,
Linux, Rust, Docker) und typischen Fehlern steht in [`SETUP.md`](SETUP.md).

Im Chat mit dem Plugin kann ChatGPT den Befehl nicht selbst ausführen: Es erklärt anhand von
`reference/setup.md`, was zu tun ist. In Codex/Claude Code/DeepSeek Harness genügt der Satz
„Prüfe meine Werkzeuge mit `node scripts/check-tools.mjs`“. Im Plugin-Paket liegt die Anleitung
als `reference/setup.md` bei.

## Installation durch Codex (Beispiel)

Codex CLI/IDE und andere Agenten mit Terminalzugriff können das Repository auf Zuruf einrichten:

> Öffne https://github.com/LangLi7/bewerbungs-toolkit, lies AGENTS.md und installiere das Projekt
> unter Windows mit `powershell -NoProfile -ExecutionPolicy Bypass -File .\install.ps1`.
> Der Bootstrap installiert fehlende Werkzeuge (Node.js, Typst) automatisch und prüft das Ergebnis
> mit `node scripts/check-tools.mjs`.

Der Agent klont das Repository, liest die Anleitung und führt den Windows-Bootstrap aus. Der
Bootstrap installiert fehlende Werkzeuge (Node.js LTS mit npm und Typst) selbstständig portabel nach
`%LOCALAPPDATA%\BewerbungsToolkit\tools`, prüft die Prüfsummen und richtet danach das Projekt ein.
Er braucht dafür Terminalzugriff und den ausdrücklichen Installationsauftrag. ChatGPT Web mit
Skill/Plugin hat diesen Zugriff nicht. macOS/Linux: Werkzeuge nach docs/SETUP.md installieren,
dann `node scripts/install.mjs`.

## In Codex und im ChatGPT-Desktop

- **Codex CLI/IDE** erkennt Repository-Skills unter `.agents/skills/` automatisch. Die Skill heisst
  `bewerbung-assistant` und wird in Codex mit `$bewerbung-assistant` (oder `/skills`) aufgerufen.
- **Claude Code** findet die Kopie unter `.claude/skills/` automatisch.
- Das Repository enthält eine Repo-Marketplace-Datei unter `.agents/plugins/marketplace.json`.
  Codex kann die veröffentlichte Quelle mit
  `codex plugin marketplace add LangLi7/bewerbungs-toolkit` hinzufügen; im ChatGPT-Desktop kann
  dieselbe Marketplace-Quelle über **Marketplace hinzufügen** verwendet werden, sofern die
  Oberfläche diesen Weg anbietet.
- Voraussetzung für die automatische Erkennung ist, dass der Agent im Repository (oder einem
  Unterordner) gestartet wurde.

## In GitHub

Das Repository ist öffentlich unter <https://github.com/LangLi7/bewerbungs-toolkit> veröffentlicht. Neue Änderungen werden mit
normalem Git-Ablauf hochgeladen:

~~~powershell
git add .
git commit -m "Beschreibung der Änderung"
git push
~~~

Verbreitungswege:

1. **Repo-Marketplace (GitHub):** Das Repository ist die Quelle für Codex/ChatGPT-Desktop
   (`codex plugin marketplace add LangLi7/bewerbungs-toolkit`).
2. **Persönliches Plugin-ZIP:** `release/bewerbungs-toolkit-plugin.zip` weitergeben oder selbst
   importieren. Empfänger importieren eine Kopie; automatische Updates gibt es nicht.
3. **Öffentliches Plugin-Verzeichnis:** Einreichung über die OpenAI-Developer-Seite. Das ist ein
   eigener Prüfprozess mit Identitätsprüfung, Datenschutzerklärung und Review. Plugins, die nur aus
   Skills bestehen, sind laut OpenAI derzeit nur für ausgewählte Publisher zur öffentlichen
   Einreichung zugelassen. GitHub bleibt deshalb der zuverlässigere Verteilungsweg.

## Was das Plugin kann – und was nicht

**Kann:**
- Bewerbungstexte planen, schreiben und prüfen (YOU–ME–WE, Schweizer Formalia, Länge, Verbote).
- Stellen- und Firmenrecherche strukturieren und Anforderungen mit dem Profil abgleichen.
- E-Mail-Entwürfe und ein Typst-Dossier als Text/Markdown vorbereiten.
- Referenzen und Beispielvorlagen aus der Skill lesen.

**Kann nicht (ohne zusätzlichen MCP-Server):**
- Auf das lokale Projektverzeichnis zugreifen, Dateien ändern oder `typst`/`node` ausführen.
- Gmail direkt lesen oder senden, den RAV-Server starten oder die RAV-Liste aktualisieren.
- Den lokalen Freigabe-Fingerabdruck des E-Mail-Skripts prüfen.

Für echte Datei-, Druck-, Mail- und RAV-Aktionen braucht es entweder einen lokalen Agenten mit
Datei- und Terminalzugriff (Codex CLI/IDE, Claude Code, DeepSeek Harness, Cursor usw.) oder einen
**MCP-Server**. Ein Plugin kann einen MCP-Server mitliefern; für die Veröffentlichung im ChatGPT-
Verzeichnis wird ein öffentlich erreichbarer HTTPS-Server mit passender Authentifizierung verlangt.
Ein lokaler MCP-Server ist nur für Desktop-Umgebungen geeignet. Dieser Schritt ist noch offen und
nicht Teil dieses Pakets.

## Sicherheit und Datenschutz

- Die Skill enthält **keine persönlichen Daten**, keine Zugangsdaten und keine Fotos/PDFs.
- Das Profil wird im Chat bereitgestellt oder aus dem privaten Projekt geladen; es gehört nicht in
  ein öffentliches Repository.
- Hochgeladene Skills werden vom Anbieter gescannt; der Scan ersetzt keine eigene Prüfung.
- Ein Gmail-Connector in ChatGPT ist kein Ersatz für den Entwurfsprozess: Wenn ein Connector direkt
  senden darf, muss die Freigabe durch den Menschen weiterhin sichergestellt werden.

## Quellen

- [OpenAI: Build skills](https://learn.chatgpt.com/docs/build-skills)
- [OpenAI: Package your plugin](https://developers.openai.com/plugins/build/plugins)
- [OpenAI: Skills & Plugins](https://learn.chatgpt.com/docs/skills-and-plugins)
- [OpenAI Help Center: Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)
- [OpenAI Help Center: Plugins in ChatGPT](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt)
- [Agent Plugins schema 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json)
- [OpenAI plugins repository (Beispiele)](https://github.com/openai/plugins)

