# RAV-Arbeitsbemühungen per Browser-Konsole eintragen

`rav_console_script.js` ist ein Injection-/Console-Script für den Browser. Es läuft nur auf der
geöffneten arbeit.swiss-Seite im eingeloggten Browser und trägt die Einträge in das Formular
„Nachweis der persönlichen Arbeitsbemühungen" ein.

## Datenquelle (extern, kein Array im Script)

Das Script enthält keine Einträge. Es lädt sie in dieser Reihenfolge:

1. `window.RAV_ENTRIES` (Array oder JSON-String), falls vor dem Start gesetzt.
2. `window.RAV_ENTRIES_URL` oder `http://127.0.0.1:8765/rav_entries.json`
3. `localStorage`-Cache (`alv-rav-entries-v1`) vom letzten Lauf.

### Ohne Server

Beim ersten Start ohne laufenden Server fragt das Script per Prompt nach dem Inhalt von
`rav_entries.json` – den JSON-Inhalt der eigenen Datei einfügen. Danach liegen die Einträge im
`localStorage`-Cache und werden bei weiteren Reloads automatisch geladen. Alternativ vorher
`window.RAV_ENTRIES = [...]` in der Konsole setzen.

### Lokalen JSON-Server starten

Mit Docker Compose (plattformübergreifend, empfohlen):

~~~powershell
cd recherche
docker compose up -d
cd ..
~~~

Wird `docker compose` nicht erkannt, stattdessen `docker-compose up -d` verwenden.

Das Container-Image baut `rav_entries_server.mjs` und mountet `recherche/rav_entries.json`
schreibgeschützt hinein; der Port ist nur an `127.0.0.1:8765` veröffentlicht. Voraussetzung ist eine
vorhandene `recherche/rav_entries.json` (siehe unten).

Ohne Docker:

~~~powershell
node recherche/rav_entries_server.mjs
# oder im Hintergrund:
node recherche/rav_server_ctl.mjs start
~~~

Der Server läuft auf `http://127.0.0.1:8765/rav_entries.json` und liefert
`recherche/rav_entries.json` mit CORS-Headern aus. Änderungen an der Datei werden beim nächsten
Laden übernommen.

Falls der Browser den Abruf von `127.0.0.1` blockiert (Mixed Content / Private Network): JSON-Inhalt
in der Konsole als `window.RAV_ENTRIES = [...]` setzen und das Script danach einfügen. Der Cache in
`localStorage` funktioniert danach auch ohne Server.

## Server automatisch starten (optional, Windows)

Die empfohlene Variante ist Docker Compose (`restart: unless-stopped`). Alternativ kann unter
Windows eine Aufgabe in der Aufgabenplanung den direkten Node-Prozess starten:

Unter Windows kann der Server als Aufgabe `RAV-Entries-Server` beim Anmelden starten. Beispiel:

~~~powershell
schtasks /Create /TN "RAV-Entries-Server" /TR "node \"$PWD\recherche\rav_entries_server.mjs\"" /SC ONLOGON
schtasks /Run /TN "RAV-Entries-Server"
schtasks /Query /TN "RAV-Entries-Server" /FO LIST
schtasks /End /TN "RAV-Entries-Server"
schtasks /Delete /TN "RAV-Entries-Server" /F
~~~

Der Pfad muss absolut sein und `node` im PATH des angemeldeten Benutzers liegen. Auf macOS/Linux
startet man den Server von Hand, per launchd, systemd oder cron.

## Schritte

1. Bei arbeit.swiss einloggen und zu **Arbeitsbemühungen → Erfassen** gehen
   (`/work-efforts/create`).
2. **F12** öffnen und den Tab **Console** wählen. Falls Chrome eine Warnung zum Einfügen zeigt:
   `allow pasting` tippen und Enter drücken.
3. Den kompletten Inhalt von `rav_console_script.js` einfügen und Enter drücken.
4. Das Script füllt den ersten Eintrag aus und zeigt einen Bestätigungsdialog mit den Daten. Erst
   nach **OK** klickt es auf **Speichern**. Danach erscheint das Fenster „Arbeitsbemühung
   gespeichert"; das Script erkennt es, klickt **Weitere erfassen** (beim letzten Eintrag
   **Zur Übersicht**) und füllt den nächsten Eintrag. Bei jedem Eintrag prüfen, ob die Felder
   korrekt sind.
5. Falls die Seite nach dem Speichern neu lädt: erneut **Erfassen** öffnen und das Script nochmals
   einfügen. Der Fortschritt steht im `localStorage`; das Script macht beim nächsten Eintrag weiter.
   Bereits gespeicherte Einträge nicht doppelt erfassen. Startindex setzen mit
   `localStorage.setItem('alv-rav-work-efforts-v1', JSON.stringify({ index: 1 }))` (1 = mit dem
   zweiten Eintrag weitermachen) oder nach dem Laden des Scripts `window.__ravFillerSetIndex(1)`.
6. Das Script tippt im Feld **PLZ / Ort** die PLZ langsam zeichenweise (ohne Fokus-Verlust), damit
   die Vorschlagsliste zuverlässig erscheint; es versucht mehrere Tipp-Geschwindigkeiten und klickt
   den passenden Vorschlag an. Wenn die Auswahl nicht automatisch klappt, den Vorschlag manuell
   wählen.

## Daten ändern

Die Einträge stehen in `recherche/rav_entries.json` (extern, nicht im Script). Vorlage:
`recherche/rav_entries.example.json`. Alternativ vor dem Einfügen des Scripts eigene Daten setzen:

~~~js
window.RAV_ENTRIES = [
  {
    "company": "Beispielfirma AG",
    "street": "Beispielstrasse",
    "houseNumber": "1",
    "zipCity": "5000 Musterhausen",
    "contactPerson": "Frau Beispiel",
    "email": "hr@example.ch",
    "occupation": "Praktikum IT (80 %)",
    "date": "21.12.2026"
  }
];
~~~

Das Script akzeptiert Array oder JSON-String in `window.RAV_ENTRIES`.
- Fortschritt zurücksetzen: `window.__ravFillerReset()`.
- Startindex setzen: `window.__ravFillerSetIndex(1)` nach dem Laden des Scripts oder
  `localStorage.setItem('alv-rav-work-efforts-v1', JSON.stringify({ index: 1 }))` vor dem Einfügen.
- Nur ausfüllen, nicht speichern: im Script `AUTO_SAVE = false` setzen.

## Hinweise

- Das Script liest keine Zugangsdaten und sendet nichts an Dritte; es verändert nur die Felder der
  aktuell geöffneten Seite.
- Die Formular-DOM kann sich bei Updates von arbeit.swiss ändern. Falls das Script stoppt, nennt die
  Konsole die fehlende Stelle; dann die Angaben manuell nachtragen.
- Einträge erst nach Sichtprüfung speichern; die Angaben müssen korrekt sein (AVIG).
