# Bewerbungs-Toolkit (OpenAI/Codex-Plugin)

Enthält die Skill `bewerbung-assistant` für individuelle Bewerbungen in der Schweiz.

- Keine Apps oder MCP-Server: Das Plugin arbeitet nur mit Anweisungen, Referenzen und Vorlagen.
- Keine Bewerberdaten, keine Zugangsdaten, keine PDFs oder Fotos.
- Funktioniert in ChatGPT (Web, Desktop, Mobile) und in Codex, soweit Skills/Plugins dort verfügbar sind.

## Verwendung

- ChatGPT: Plugin über **Plugins → Add → Plugin-Archiv hochladen** (bzw. **Add ZIP file**) installieren
  oder die Skill separat unter **Skills → Add → Upload from your computer** hochladen.
- Codex: `codex plugin marketplace add LangLi7/bewerbungs-toolkit`, oder die Skill unter
  `.agents/skills/bewerbung-assistant/` wird im Repository automatisch erkannt.
- Alternative: `release/bewerbungs-toolkit-plugin.zip` hochladen; Details stehen in
  `docs/CHATGPT.md` des Repositories.

## Inhalt

- `plugin.json` — portables Agent-Plugins-Manifest (1.0.0) mit OpenAI-Metadaten
- `.codex-plugin/plugin.json` — Kompatibilitätsmanifest für ältere Codex-Versionen
- `skills/bewerbung-assistant/` — die vollständige Skill inklusive Referenzen
- `assets/icon.svg` — einfaches Plugin-Icon
