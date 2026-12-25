# E-Mail-Entwürfe, Freigabe und Versand

Bewerbungs-E-Mails werden **nie direkt** aus dem Anschreiben oder aus einem Chat heraus versendet.
Sie durchlaufen drei sichtbare Zustände:

1. **Entwurf (`draft`)** – als JSON-Datei unter `recherche/email_entwuerfe/` gespeichert. Der
   vollständige Text, Empfänger, Betreff und Anhang stehen darin.
2. **Freigegeben (`approved`)** – der Nutzer hat den Entwurf gelesen und ausdrücklich zugestimmt.
3. **Gesendet (`sent`)** – nur nach Zustand 2 möglich; danach wird die RAV-Liste aktualisiert.

Die Entwürfe erscheinen als **Liste** und können einzeln vollständig gelesen werden. Der Agent zeigt
die Liste und den jeweiligen Text, bevor er um Freigabe bittet.

Zusätzlich schreibt der Helfer nach jeder Änderung die Datei
`recherche/email_entwuerfe/ENTWUERFE.md`: dieselbe Liste mit allen vollständigen Texten zum Lesen im
Editor. Sie ist wie die JSON-Entwürfe in `.gitignore` ausgenommen.

## Befehle

~~~powershell
# 1) Entwurf aus einer Bewerbungsdatei anlegen/aktualisieren und sofort anzeigen
node scripts/send-application.mjs bewerbung.json

# 2) Alle Entwürfe als Liste anzeigen
node scripts/send-application.mjs list

# 3) Einen Entwurf vollständig lesen (genau der Text, der gesendet würde)
node scripts/send-application.mjs show 2026-12-21_firma-beispiel

# 4) Erst nach ausdrücklicher Zustimmung des Nutzers: freigeben (sendet noch nichts)
node scripts/send-application.mjs approve 2026-12-21_firma-beispiel

# 5) Freigegebenen Entwurf senden; danach RAV-Liste und lokalen Server aktualisieren
node scripts/send-application.mjs send 2026-12-21_firma-beispiel

# 6) Einen nicht gesendeten Entwurf verwerfen
node scripts/send-application.mjs discard 2026-12-21_firma-beispiel

# Nur RAV-Liste und Server aktualisieren (z. B. bei einem bereits gesendeten Bewerbungsnachweis)
node scripts/send-application.mjs --sync-only bewerbung.json
~~~

## Was der Agent tun muss

1. **Entwurf anlegen** und das Ergebnis des Befehls (Liste + vollständige Vorschau) im Chat zeigen.
2. **Ausdrücklich auf die Vorschau verweisen**: Empfänger, Betreff, Text, Signatur, Anhang. Nichts
   zusammenfassen und so tun, als wäre der Text schon bestätigt.
3. **Auf das Ja des Nutzers warten.** Ein „stelle es zusammen" ist keine Freigabe. Bei Unklarheit
   erneut fragen. Änderungen werden zuerst in den Entwurf eingearbeitet; danach gilt wieder Zustand 1.
4. **Erst dann `approve`** ausführen, gefolgt von `send`. Beide Schritte können im selben Ablauf
   erfolgen, aber nur nach dem ausdrücklichen Ja und nie, ohne dass der Text vorher gezeigt wurde.
5. **Nach dem Senden** prüfen, ob die Ausgabe „Email sent ..." und die RAV-Synchronisation meldet.

Der Helfer hat absichtlich **keinen direkten Sendebefehl** mehr: `--send` wird abgelehnt. Ein
Freigabe-Fingerabdruck (SHA-256 über Empfänger, Betreff, Text und PDF-Datei) erkennt, wenn sich ein
Entwurf nach der Freigabe noch verändert hat; dann verlangt `send` eine neue Freigabe.

## Zuständigkeiten

- **Der Agent** schreibt den Entwurf, zeigt ihn und führt die Befehle aus.
- **Der Nutzer** liest und gibt frei. Die Freigabe ist eine mündliche oder schriftliche Zustimmung im
  Chat; `approve` dokumentiert sie im Entwurf.
- **Das Skript** sendet per SMTP, hängt das PDF an und aktualisiert danach die RAV-Einträge.

## Einrichtung des Versands

- Abhängigkeiten: `npm install` im Projektordner (enthält `nodemailer`).
- Zugangsdaten: `.env.example` nach `.env` kopieren und `GMAIL_USER` sowie
  `GMAIL_APP_PASSWORD` eintragen (Gmail-App-Passwort, nicht das Kontopasswort). Alternativ
  `MAIL_ENV_FILE` auf eine andere .env-Datei setzen. Besteht im Projekt bereits eine
  `harness-mail/.env`, wird sie als Rückfall verwendet.
- `.env` ist in `.gitignore` und darf weder eingecheckt noch in Chat, Logs oder Screenshots
  erscheinen. Entwürfe enthalten persönliche Daten und sind ebenfalls ignoriert.
- Nach erfolgreichem Versand ergänzt `send` `recherche/rav_entries.json` und startet den lokalen
  JSON-Server (Docker-Compose aus `recherche/docker-compose.yml` oder `node recherche/rav_server_ctl.mjs start`).
  Schlägt nur dieser Teil fehl, meldet das Skript ausdrücklich, dass die E-Mail bereits versendet
  wurde und die RAV-Daten von Hand nachgeführt werden müssen.
