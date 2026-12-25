# Unterlagen (PDF-Anhänge)

Hier gehören Zeugnisse, Diplome oder andere PDF-Anhänge hinein. Eigene PDFs sind in `.gitignore`
ausgenommen und dürfen nicht veröffentlicht werden.

Einbinden im Profil (`data/profil.json`):

~~~json
"zeugnisse": [
  { "datei": "unterlagen/zeugnis.pdf", "seiten": 3 }
]
~~~

Der Pfad ist relativ zum Dossierordner (`Bewerbungsdosier/`) und die Seitenzahl muss zur PDF-Datei
passen. Das Paket `@preview/muchpdf` bindet die Seiten beim Kompilieren ein. Ohne Einträge wird
kein PDF angehängt; das fiktive Beispielprofil hat eine leere Liste und kompiliert ohne Unterlagen.
