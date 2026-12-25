# Skills und Definitionen in diesem Projekt

## Was ist ein Skill?

Ein Skill ist eine **lesbare Anleitung für einen Agenten**: wann er sie verwendet, welchen Ablauf er
einhält, welche Vorlagen und Referenzen dazugehören und was verboten ist. Ein Skill ist kein
geheimes Plugin und kein ausführbares Programm. Deshalb liegt er hier als Markdown im Projekt und
kann von jedem Menschen und jedem Agenten gelesen werden.

## Wo liegt was?

| Datei | Inhalt |
|---|---|
| `AGENTS.md` (Projektwurzel) | Einstieg für jeden Agenten: Regeln, Arbeitsablauf, Datenschutz, Verweise. |
| `CLAUDE.md` | Einstieg für Claude Code; verweist auf `AGENTS.md`. |
| `.github/copilot-instructions.md` | Einstieg für GitHub Copilot. |
| `docs/SCHREIBSTIL.md` | Verbindliche Stildefinition für Anschreiben, E-Mail und Lebenslauf. |
| `docs/EMAIL-WORKFLOW.md` | Entwurf, Liste, Vorschau, Freigabe und Versand. |
| `docs/ANTWORTEN-AUF-BEWERBUNGSRUECKMELDUNGEN.md` | Stil, Signatur und Freigabe für Antworten auf persönliche Rückmeldungen. |
| `docs/KOMPATIBILITAET.md` | Welche Agenten/Harnesses wie mit dem Projekt arbeiten. |
| `docs/CHATGPT.md` | ChatGPT/Codex: Skill, Plugin, MCP und GitHub-Verteilung. |
| `docs/SETUP.md` | Schritt-für-Schritt-Setup, inklusive Typst-Installation und Werkzeugcheck. |
| `skills/bewerbung-assistant/SKILL.md` | Kanonische, sichtbare Skill-Fassung (Ablauf, Regeln, Referenzen). |
| `skills/bewerbung-assistant/reference/` | Vertiefungsdokumente und Kopien der Projektregeln. |
| `skills/bewerbung-assistant/profile/profil.example.json` | Fiktives Beispielprofil mit Platzhaltern. |
| `.agents/skills/bewerbung-assistant/` | Automatisch erzeugte Kopie für OpenAI Codex. |
| `.claude/skills/bewerbung-assistant/` | Automatisch erzeugte Kopie für Claude Code. |
| `plugins/bewerbungs-toolkit/` | Installierbares Plugin (portables `plugin.json`, Kompatibilitätsmanifest, Skill-Kopie). |
| `.agents/plugins/marketplace.json` | Repository-Marketplace für ChatGPT-Desktop/Codex. |
| `release/` | Fertige ZIP-Archive für Upload oder Weitergabe. |
| `Bewerbungsdosier/AGENTS.md` | Regeln für das Typst-Dossier. |

## Automatische Erkennung durch Harnesses

- **OpenAI Codex (CLI/IDE)** scannt Repository-Skills unter `.agents/skills/`. Die Skill heisst
  `bewerbung-assistant` und kann mit `$bewerbung-assistant` oder über `/skills` gewählt werden.
- **Claude Code** findet die Kopie unter `.claude/skills/`; `CLAUDE.md` verweist zusätzlich auf
  die Projektregeln.
- **ChatGPT**: Die Skill kann unter **Plugins → Skills → Add → Upload from your computer**
  hochgeladen werden; für ChatGPT Web/Desktop/Mobile ist das **Plugin** der gebündelte Weg
  (`release/bewerbungs-toolkit-plugin.zip`, **Plugins → + → Plugin-Archiv hochladen**).
- **DeepSeek Harness** lädt Skills aus `~/.dsh/skills/<name>/SKILL.md`. Die Fassung im Projekt ist
  sichtbar und versionierbar; wer sie automatisch laden will, kopiert oder verlinkt
  `skills/bewerbung-assistant/` nach `~/.dsh/skills/bewerbung-assistant/`.
- **Cursor, Copilot, Gemini CLI** lesen `AGENTS.md` (Copilot zusätzlich
  `.github/copilot-instructions.md`). Die Skill-Datei wird als normale Markdown-Datei gelesen.
- **ChatGPT/Claude im Browser** haben keinen Zugriff auf das lokale Laufwerk. Das Plugin liefert
  Regeln und Vorlagen für Texte; für Datei-, Typst-, Gmail- und RAV-Aktionen braucht es lokale
  Agenten oder einen MCP-Server. Details: `docs/CHATGPT.md`.

## Erzeugen und synchronisieren

Die Skill wird an drei Stellen gebraucht: im Projekt sichtbar, für Codex unter `.agents/skills/`,
für Claude Code unter `.claude/skills/` und im Plugin. Der Befehl hält alles synchron und baut die
ZIP-Archive neu:

~~~powershell
node scripts/build-agent-packages.mjs
~~~

Er aktualisiert ausserdem die Projektkopien (`reference/schreibstil.md`,
`reference/email-workflow.md`, `reference/kompatibilitaet.md`, `reference/typst-dossier.md`,
`reference/typst-dossier-regeln.md`, `reference/setup.md`) aus `docs/` und `Bewerbungsdosier/`. Der
Werkzeugcheck läuft mit `node scripts/check-tools.mjs` (siehe `docs/SETUP.md`). Nach Änderungen an diesen
Dateien den Befehl ausführen und die geänderten Dateien committen.

## Wie ein Agent die Skill benutzt

1. `AGENTS.md` lesen.
2. `docs/SCHREIBSTIL.md` lesen, bevor ein Text entsteht.
3. `skills/bewerbung-assistant/SKILL.md` (bzw. die automatisch erkannte Kopie) lesen, wenn eine
   Bewerbung, ein Anschreiben, eine Stellenrecherche oder ein Dossier erstellt werden soll.
4. Nur die Referenzdateien laden, die für den Schritt gebraucht werden.
5. Bei E-Mail-Versand zusätzlich `docs/EMAIL-WORKFLOW.md` befolgen.
6. Bei Antworten auf Rückmeldungen zusätzlich `docs/ANTWORTEN-AUF-BEWERBUNGSRUECKMELDUNGEN.md` lesen.

## Regeln für Skills

- Keine Passwörter, Tokens, Zugangsdaten oder persönlichen Daten in Skill-Dateien.
- Keine erfundenen Fakten über Personen oder Firmen.
- Pfade relativ zum Projektordner angeben, nicht mit Laufwerksbuchstaben.
- Änderungen an Regeln zuerst in `docs/SCHREIBSTIL.md` bzw. `AGENTS.md` vornehmen und dann in der
  Skill-Kopie nachziehen.
