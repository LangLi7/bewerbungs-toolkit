# E-Mail-Bewerbung – Vorlage (Schweiz)

Die verbindliche Stildefinition steht in [`../docs/SCHREIBSTIL.md`](../docs/SCHREIBSTIL.md). Diese
Datei ist die kurze Vorlage dazu.

## Ablauf

1. **Entwurf anlegen:** `node scripts/send-application.mjs bewerbung.json`
2. **Liste und Vorschau prüfen:** `list` und `show <id>`; Empfänger, Betreff, Text, Signatur und
   Anhang vollständig lesen.
3. **Änderungen einarbeiten** und den Entwurf erneut anzeigen lassen.
4. **Erst nach ausdrücklicher Freigabe:** `approve <id>` und `send <id>`.

## Kurzregeln

- **Betreff:** Anlass, Rolle/Pensum und Name, z. B.
  `Initiativbewerbung Praktikum IT (80 %) – [Vorname Nachname]`.
- **Adressat:** Wenn belegt, die zuständige Person direkt anschreiben (`Sehr geehrter Herr …` /
  `Sehr geehrte Frau …`). Keine Namen erfinden.
- **E-Mail-Text:** kurz, zwei Absätze, maximal 120–150 Wörter. Das vollständige Anschreiben gehört
  ins PDF, nicht nochmals in die E-Mail.
- **Anhang:** genau ein PDF mit Deckblatt, Anschreiben, Lebenslauf und Zeugnissen; sprechender
  Dateiname; möglichst unter 2–5 MB.
- **Signatur:** Name, Telefon, E-Mail; optional GitHub. Keine Wohnadresse in der E-Mail-Signatur.
- **Formalia Schweiz:** `ss` statt `ß`, `Freundliche Grüsse`, keine Massenmails, kein BCC, jede
  Bewerbung individuell.

## Vorlage

**Betreff:** Initiativbewerbung Praktikum IT (80 %) – [Vorname Nachname]

Sehr geehrte Frau [Nachname]

[1–2 Sätze mit konkretem Bezug zum Unternehmen und warum dort ein IT-Praktikum.]

[1–2 belegte Punkte und Hinweis auf das angehängte Dossier.]

Freundliche Grüsse
[Vorname Nachname]
[Telefon]
[E-Mail]
GitHub: [github.com/…]

## Vorher/Nachher

**Vorher (zu viel):** komplettes Anschreiben als E-Mail-Text und zusätzlich im PDF; Signatur mit
Wohnadresse, Telefon, E-Mail und GitHub in fünf Zeilen.

**Nachher (schlank):** kurzer individueller Begleittext + ein PDF-Dossier; Signatur nur mit Name,
Telefon, E-Mail und optional GitHub.
