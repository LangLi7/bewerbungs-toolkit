// ATS-friendly, single-column CV variant. Uses the same data/*.example.json (or data/*.json) as main.typ.
// Compile: typst compile main-minimal.typ
#import "config/variables.typ": *
#import "config/components.typ": *

#let ZEIGE_ANSCHREIBEN = true

#set page(
  paper: "a4",
  margin: (top: 1.8cm, bottom: 1.8cm, left: 2cm, right: 2cm),
  footer: context align(center, text(size: 8pt, fill: rgb("#64748b"))[#VORNAME #NACHNAME · #counter(page).display()]),
)
#set text(font: "Arial", size: 9.5pt, lang: "de", fill: rgb("#1e293b"))
#set par(leading: 0.55em, spacing: 0.55em, justify: false)

#if ZEIGE_ANSCHREIBEN [
  #anschreiben_seite()
]

#let cv-section(title) = block(width: 100%, above: 0.65cm, below: 0.25cm, sticky: true)[
  #text(size: 8.6pt, weight: "bold", fill: rgb("#1a3a6b"))[#upper(title)]
  #v(0.12cm)
  #line(length: 100%, stroke: 0.6pt + rgb("#cbd5e1"))
]

#let cv-entry(zeitraum, titel, firma, punkte) = block(above: 0.18cm, below: 0.18cm, breakable: false)[
  #grid(columns: (3.1cm, 1fr), column-gutter: 8pt,
    text(size: 8.4pt, fill: rgb("#64748b"))[#zeitraum],
    [
      #text(size: 9.5pt, weight: "bold")[#titel]
      #if firma != "" [
        \
        #text(size: 8.5pt, style: "italic", fill: rgb("#475569"))[#firma]
      ]
      #if punkte.len() > 0 [
        #v(0.08cm)
        #list(
          tight: true,
          marker: text(fill: rgb("#0ea5e9"))[•],
          ..punkte.map(p => text(size: 8.7pt)[#p]),
        )
      ]
    ]
  )
]

#grid(columns: (1fr, auto), align: (left + bottom, right + bottom),
  [
    #text(size: 24pt, weight: "bold", fill: rgb("#0f172a"))[#VORNAME #NACHNAME]
    #v(0.12cm)
    #text(size: 8.8pt, fill: rgb("#475569"))[#ADRESSE · #PLZ_ORT]
  ],
  [
    #text(size: 8.8pt, fill: rgb("#475569"))[
      #link("mailto:" + EMAIL)[#EMAIL] \
      #link("tel:" + TELEFON)[#TELEFON]
    ]
  ]
)
#v(0.15cm)
#if GITHUB != "" [
  #align(left)[#link(GITHUB)[#underline[#text(size: 8.5pt, fill: rgb("#1a3a6b"))[#GITHUB]]]]
]

#cv-section("Berufliche Tätigkeit")
#for item in berufserfahrung [
  #cv-entry(item.zeitraum, item.titel, item.firma, item.punkte)
]

#cv-section("Ausbildung")
#for item in ausbildung [
  #grid(columns: (3.1cm, 1fr), column-gutter: 8pt,
    text(size: 8.4pt, fill: rgb("#64748b"))[#item.zeitraum],
    text(size: 9pt)[#item.institution],
  )
]

#cv-section("Fähigkeiten")
#let skill-block(title, values) = [
  #text(size: 8.6pt, weight: "bold", fill: rgb("#1a3a6b"))[#title]
  #v(0.1cm)
  #for (name, value) in values [
    #text(size: 8.8pt)[• #name]
    #if value != none [#text(size: 8.2pt, fill: rgb("#64748b"))[ (#value/10)]]
    #linebreak()
  ]
]
#grid(columns: (1fr, 1fr), column-gutter: 18pt,
  skill-block("Technik", skills_technik),
  [
    #skill-block("EDV / Software", skills_edv)
    #v(0.25cm)
    #text(size: 8.6pt, weight: "bold", fill: rgb("#1a3a6b"))[Sprachen]
    #v(0.1cm)
    #for (name, value) in sprachen [
      #text(size: 8.8pt)[• #name] #text(size: 8.2pt, fill: rgb("#64748b"))[ (#value/10)]
      #linebreak()
    ]
  ]
)

#cv-section("Hobbys")
#text(size: 8.9pt)[#HOBBYS]

#for u in zeugnisse [
  #pdf_seiten(u.datei, u.seiten)
]
