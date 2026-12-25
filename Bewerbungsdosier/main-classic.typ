// Classic Swiss CV variant with serif typography. Uses the same data as main.typ.
// Compile: typst compile main-classic.typ
#import "config/variables.typ": *
#import "config/components.typ": *

#let ZEIGE_ANSCHREIBEN = true

#set page(
  paper: "a4",
  margin: (top: 2cm, bottom: 2cm, left: 2.2cm, right: 2.2cm),
  footer: context align(center, text(font: "Libertinus Serif", size: 8pt, fill: rgb("#64748b"))[#VORNAME #NACHNAME · #counter(page).display()]),
)
#set text(font: "Libertinus Serif", size: 10pt, lang: "de", fill: rgb("#1f2937"))
#set par(leading: 0.6em, spacing: 0.6em, justify: false)

#if ZEIGE_ANSCHREIBEN [
  #anschreiben_seite()
]

#let classic-section(title) = block(width: 100%, above: 0.7cm, below: 0.3cm, sticky: true)[
  #align(center)[
    #text(size: 9pt, weight: "bold", fill: rgb("#1a3a6b"), tracking: 0.12em)[#upper(title)]
  ]
  #v(0.15cm)
  #line(length: 100%, stroke: 0.5pt + rgb("#94a3b8"))
]

#let classic-entry(zeitraum, titel, firma, punkte) = block(above: 0.2cm, below: 0.2cm, breakable: false)[
  #grid(columns: (3.2cm, 1fr), column-gutter: 8pt,
    text(size: 8.7pt, style: "italic", fill: rgb("#475569"))[#zeitraum],
    [
      #text(size: 10pt, weight: "bold")[#titel]
      #if firma != "" [
        \
        #text(size: 8.9pt, style: "italic", fill: rgb("#475569"))[#firma]
      ]
      #if punkte.len() > 0 [
        #v(0.1cm)
        #list(
          tight: true,
          marker: text(fill: rgb("#1a3a6b"))[–],
          ..punkte.map(p => text(size: 9pt)[#p]),
        )
      ]
    ]
  )
]

#align(center)[
  #text(size: 26pt, weight: "bold", fill: rgb("#111827"))[#VORNAME #NACHNAME]
  #v(0.15cm)
  #text(size: 9.2pt, fill: rgb("#475569"))[#ADRESSE · #PLZ_ORT]
  #v(0.08cm)
  #text(size: 9.2pt, fill: rgb("#475569"))[
    #link("mailto:" + EMAIL)[#EMAIL] · #link("tel:" + TELEFON)[#TELEFON]
  ]
  #if GITHUB != "" [
    \
    #link(GITHUB)[#GITHUB]
  ]
]

#classic-section("Berufliche Tätigkeit")
#for item in berufserfahrung [
  #classic-entry(item.zeitraum, item.titel, item.firma, item.punkte)
]

#classic-section("Ausbildung")
#for item in ausbildung [
  #grid(columns: (3.2cm, 1fr), column-gutter: 8pt,
    text(size: 8.7pt, style: "italic", fill: rgb("#475569"))[#item.zeitraum],
    text(size: 9.5pt)[#item.institution],
  )
]

#classic-section("Kenntnisse")
#grid(columns: (1fr, 1fr), column-gutter: 20pt,
  [
    #text(size: 9pt, weight: "bold", fill: rgb("#1a3a6b"))[Technik]
    #v(0.1cm)
    #for (name, value) in skills_technik [
      #text(size: 9pt)[– #name] #text(size: 8.4pt, fill: rgb("#64748b"))[ (#value/10)]
      #linebreak()
    ]
  ],
  [
    #text(size: 9pt, weight: "bold", fill: rgb("#1a3a6b"))[EDV / Software]
    #v(0.1cm)
    #for (name, value) in skills_edv [
      #text(size: 9pt)[– #name] #text(size: 8.4pt, fill: rgb("#64748b"))[ (#value/10)]
      #linebreak()
    ]
    #v(0.25cm)
    #text(size: 9pt, weight: "bold", fill: rgb("#1a3a6b"))[Sprachen]
    #v(0.1cm)
    #for (name, value) in sprachen [
      #text(size: 9pt)[– #name] #text(size: 8.4pt, fill: rgb("#64748b"))[ (#value/10)]
      #linebreak()
    ]
  ]
)

#classic-section("Hobbys")
#text(size: 9.2pt)[#HOBBYS]

#for u in zeugnisse [
  #pdf_seiten(u.datei, u.seiten)
]
