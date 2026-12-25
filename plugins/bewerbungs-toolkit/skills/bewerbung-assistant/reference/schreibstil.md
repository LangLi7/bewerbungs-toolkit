# Schreibstil für Bewerbungen

Diese Datei ist die **verbindliche Stildefinition** für Anschreiben, E-Mails und Lebensläufe in
diesem Projekt. Sie gilt für Menschen und für KI-Agenten. Wenn eine ältere Vorlage oder ein älterer
Chatverlauf etwas anderes sagt, gilt diese Datei.

Die Regeln sind absichtlich konkret. Ein Agent, der nur „schreib natürlich" liest, schreibt nicht
natürlich; er braucht Beispiele, Grenzen und Verbote.

## 1. Grundhaltung

- **Ehrlich und belegbar.** Jede Behauptung über die eigene Person stützt sich auf ein Projekt, eine
  Station, eine Zahl oder eine konkrete Aufgabe. Abschlüsse werden nur so genannt, wie sie belegt
  sind; laufende oder geplante Abschlüsse werden als solche gekennzeichnet.
- **Ruhig selbstbewusst.** Keine Superlative, keine Selbstvermarktung. Die Fakten sprechen lassen.
- **Konkret statt allgemein.** „Ich habe einen Discord-Bot mit Pycord und SQLite gebaut" ist besser
  als „Ich bin technisch versiert". Nenne Namen, Werkzeuge, Ergebnisse.
- **Die Firma zuerst.** Der erste Satz handelt von der Firma, der Stelle oder dem konkreten Problem –
  nicht von der eigenen Person.
- **Persönlich, aber nicht privat.** Erzähle den eigenen Weg (z. B. Elektrotechnik → Informatik) nur
  dort, wo er für die Stelle relevant ist. Keine Familienangaben, keine Krankheitsdaten, keine
  Religion, keine politischen Aussagen.
- **Kein KI-Ton.** Keine glatten Übergangsfloskeln, keine Ketten von Adjektiven, keine
  „Im Zeitalter der Digitalisierung"-Sätze, keine erfundenen Anekdoten.

## 2. Sprache und Schweizer Formalia

- Sprache ist **Deutsch (Schweizer Hochdeutsch)**, sofern die Stelle nichts anderes verlangt.
- **`ss` statt `ß`**: Gruss, Grüsse, gross, schliessen, heisst.
- Grussformel: **Freundliche Grüsse** (nicht „Mit freundlichen Grüßen").
- **Beilagen** statt „Anlagen"; **Nationalität** statt „Staatsangehörigkeit"; **Zivilstand** statt
  „Familienstand".
- Datum in Schweizer Form: **21. Dezember 2026** (Tag ohne führende Null, Monat ausgeschrieben).
  Zahlen mit Apostroph als Tausendertrenner: 10'000.
- Anrede: `Sehr geehrter Herr [Nachname]` / `Sehr geehrte Frau [Nachname]`. Wenn die zuständige
  Person nicht belegt ist: `Sehr geehrte Damen und Herren`. Keine erfundenen Namen.
- Kein Denglisch. Englische Fachbegriffe, die in der Branche üblich sind (Repository, Docker, API),
  bleiben stehen. Ganze englische Sätze nur, wenn die Stelle oder die Firma das verlangt.
- Siezen, ausser die Ausschreibung verwendet ausdrücklich das Du.

## 3. Anschreiben (PDF)

### Aufbau: YOU – ME – WE – Schluss

Vier Absätze in dieser Reihenfolge:

| Absatz | Funktion | Inhalt |
|---|---|---|
| **YOU** | Firma und Stelle | Konkreter Bezug zur Firma/Stelle, ein nachprüfbarer Anknüpfungspunkt, warum genau dort. |
| **ME** | Eigene Kompetenz | Zwei bis drei belegte Punkte mit Beispiel, Projekt, Werkzeug oder Ergebnis. Keine Lebenslauf-Wiederholung. |
| **WE** | Nutzen und Ziel | Was die Firma davon hat, welche Ziele die Bewerbung verfolgt. Win-win, nicht Devotion. |
| **Schluss** | Handlungsaufforderung | Klare Bitte um ein Gespräch, früheste Verfügbarkeit, Bezug auf Beilagen. |

### Länge und Rhythmus

- **Maximal eine A4-Seite**, 4 Absätze, insgesamt **260–360 Wörter** im Fliesstext.
- Pro Absatz **4–7 Zeilen**, ein Gedanke pro Absatz.
- **Sätze wechseln**: kurz (8–14 Wörter) und mittellang (15–22 Wörter). Kein Satz über 25 Wörter.
- Aktiv, Ich-Form, Präsens. Kein Nominalstil, kein Behördendeutsch.
- Pro Absatz **3–5 fett gesetzte Keywords** – einzelne Begriffe oder kurze Phrasen, nie ganze Sätze.
- Absätze werden im Typst-Generator aus `data/anschreiben.json` (`bausteine.you/me/we/schluss`)
  erzeugt. Die Fettmarkierung steuert `_schema.bold_keywords` derselben Datei.

### Schreiben

- Erster Satz: Firma, Produkt, Projekt, Region oder konkrete Aufgabe – kein „Hiermit bewerbe ich mich".
- Letzter Satz: klare Bitte. Nicht „Ich würde mich freuen, wenn ich vielleicht …".
- Jede Bewerbung wird auf Firma und Stelle zugeschnitten. Firmenname und Rollenbezeichnung müssen
  mindestens an zwei Stellen konkret vorkommen.
- Keine ganzen Sätze aus der Firmen-Website oder aus dem Inserat kopieren.
- Keine Floskeln ohne Beleg: „Teamplayer", „lernwillig", „belastbar" nur mit Beispiel.
- Lebenslauf nicht wiederholen. Das Anschreiben erklärt, **warum** die Punkte für diese Stelle
  relevant sind.

### Pflicht und Verbot

**Pflicht**

- Konkreter Unternehmensbezug.
- Mindestens zwei belegte Kompetenzen mit Beispiel.
- Ehrliche Angabe des Ausbildungsstands.
- Schweizer Formalia.
- Korrekte Anrede, korrekte Schreibweise des Firmennamens.

**Verbot**

- „Hiermit bewerbe ich mich".
- „Ich habe Ihre Anzeige auf Ihrer Webseite gefunden" als Einstieg.
- „Ich bin ein Teamplayer" / „Ich bin sehr motiviert" ohne Beispiel.
- Firmen-Slogans abschreiben.
- Superlative und leere Adjektive („perfekt", „einzigartig", „hochmotiviert").
- Erfundene Stationen, Noten, Zeugnisse, Referenzen oder Bewilligungen.
- Ganze Absätze in Fettschrift.
- Emojis, Ausrufezeichen, ironische Bemerkungen.

## 4. E-Mail-Bewerbung

Die E-Mail ist ein kurzer Begleiter für ein vollständiges PDF-Dossier, keine zweite Fassung des
Anschreibens.

- **Betreff:** `[Anlass] [Rolle/Pensum] – [Vorname Nachname]`, z. B.
  `Initiativbewerbung Praktikum IT (80 %) – [Vorname Nachname]`.
- **Länge:** maximal **120–150 Wörter** im Text (ohne Anrede und Signatur), zwei kurze Absätze.
- **Absatz 1:** konkreter Bezug zur Firma/Stelle und warum dort (2–4 Sätze).
- **Absatz 2:** ein bis zwei belegte Punkte und der Hinweis auf das angehängte Dossier.
- **Anhang:** genau ein PDF mit sprechendem Dateinamen. Keine ZIP-Dateien, keine mehreren Anhänge,
  kein Link auf flüchtige Cloud-Speicher.
- **Signatur:** Name, Telefon, E-Mail; optional GitHub-Link. **Keine Wohnadresse**, kein
  Geburtsdatum, keine Nationalität. Die Kontaktdaten stehen im Briefkopf des PDFs.
- **Format:** Plain Text, keine Bilder, keine Signaturen mit Logo, kein Tracking, kein BCC an
  mehrere Empfänger. Jede Bewerbung einzeln adressieren.
- **Nicht kopieren:** Das Anschreiben wird nicht zusätzlich vollständig in die E-Mail eingefügt.
- **Pflicht:** Jede E-Mail wird dem Nutzer **vor dem Senden vollständig gezeigt** (Empfänger, Betreff,
  Text, Signatur, Anhang). Erst nach ausdrücklicher Freigabe darf sie versendet werden. Technisch
  erzwingt `scripts/send-application.mjs` die Reihenfolge Entwurf → Freigabe → Versand.

## 5. Lebenslauf

- Umgekehrt chronologisch, Stationen mit Zeitraum, Organisation, Funktion und konkreten Aufgaben.
- Stichpunkte beginnen mit Verben oder klaren Aufgaben; keine ganzen Floskeln.
- **Wahrheitspflicht:** Ein Abschluss wird nur dann als abgeschlossen genannt, wenn er belegt ist.
  Ein geplantes oder wiederholtes Qualifikationsverfahren wird ausdrücklich als geplant bzw.
  Wiederholung bezeichnet. Noten nur nennen, wenn sie belegt sind.
- Fähigkeiten mit Niveau (z. B. Skala 1–10) nur für tatsächlich belegbare Bereiche verwenden.
- Foto ist in der Schweiz „gern gesehen", aber keine Pflicht. Keine Personendaten Dritter
  (Referenzen) ohne deren Einverständnis.

## 6. Tonalitäten: so klingt es, so nicht

| So nicht | So besser |
|---|---|
| „Hiermit bewerbe ich mich um die ausgeschriebene Stelle als …" | „Die [Firma] verbindet [Bereich] mit [Thema]. Genau dort will ich [Beitrag] leisten." |
| „Ich bin ein sehr motivierter und flexibler Teamplayer." | „Im Team habe ich [Aufgabe] übernommen und [Ergebnis] erreicht." |
| „Ich würde mich freuen, wenn Sie mir die Chance geben würden …" | „Gerne stelle ich Ihnen meine Motivation in einem persönlichen Gespräch vor." |
| „Durch meine langjährige Erfahrung im Bereich …" | „Seit [Jahr] arbeite ich praktisch mit [Werkzeug/Projekt], zuletzt …" |
| „Im Zeitalter der Digitalisierung …" | ein konkreter Satz über die Firma oder das Projekt |

## 7. Abstimmung mit dem Profil

Vor dem Schreiben werden die belegbaren Fakten aus dem Profil gelesen. Wenn eine Angabe fehlt,
wird sie erfragt, nicht erfunden. Das Anschreiben enthält nur Punkte, die im Profil oder in
Unterlagen belegt sind. Eigene Formulierungen aus früheren Bewerbungen dürfen als Vorbild dienen,
aber nicht ungeprüft übernommen werden.

## 8. Qualitätskontrolle vor der Übergabe

- [ ] Bezug zu Firma **und** Stelle im ersten Absatz.
- [ ] YOU–ME–WE–Schluss erkennbar, ein Absatz pro Block.
- [ ] 260–360 Wörter, maximal eine A4-Seite.
- [ ] 3–5 Keyword-Hervorhebungen pro Absatz, keine ganzen Sätze fett.
- [ ] Mindestens zwei belegte Beispiele im ME-Absatz.
- [ ] Schweizer Formalia: `ss`, `Freundliche Grüsse`, `Beilagen`, `Nationalität`.
- [ ] Keine Floskeln, keine Superlative, keine erfundenen Fakten.
- [ ] E-Mail: unter 150 Wörter, zwei Absätze, schlanke Signatur, ein PDF-Anhang.
- [ ] E-Mail-Entwurf vollständig gezeigt und vom Nutzer freigegeben.
- [ ] Datum aktuell, Empfänger, Dateiname und Anhang korrekt.
