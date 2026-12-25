# E-Mail-Entwürfe

`ENTWUERFE.md` enthält die Liste und alle vollständigen Texte zum Lesen im Editor.
Sie wird bei jeder Änderung neu geschrieben und ist wie die JSON-Dateien von Git ausgenommen.

Hier legt `scripts/send-application.mjs` die Entwürfe als JSON-Dateien ab. Der Ordner ist in
`.gitignore` ausgenommen und enthält persönliche Daten.

Ablauf:

~~~powershell
node scripts/send-application.mjs bewerbung.json   # Entwurf anlegen und anzeigen
node scripts/send-application.mjs list             # Liste aller Entwürfe
node scripts/send-application.mjs show <id>        # vollständige Vorschau
node scripts/send-application.mjs approve <id>     # nach ausdrücklicher Freigabe
node scripts/send-application.mjs send <id>        # senden + RAV aktualisieren
~~~

Weitere Regeln stehen in `docs/EMAIL-WORKFLOW.md`.

