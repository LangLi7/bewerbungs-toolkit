// ══════════════════════════════════════════════════════════════════════
// build-variables.mjs — generiert config/variables.typ aus data/*.json
// Aufruf (vom Projekt-Root):  node scripts/build-variables.mjs
// Ablauf: Deep-Research befüllt data/stelle.json, data/firma.json,
//         data/anschreiben.json (und ggf. data/profil.json) → dieses Skript
//         schreibt die fertige variables.typ → typst compile main.typ.
// ══════════════════════════════════════════════════════════════════════
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
// Reads data/<name>.json when present; falls back to data/<name>.example.json for the fictitious demo.
const data = (n) => {
  const primary = join(ROOT, 'data', n);
  if (existsSync(primary)) return JSON.parse(readFileSync(primary, 'utf8'));
  const example = join(ROOT, 'data', n.replace(/\.json$/, '.example.json'));
  return existsSync(example) ? JSON.parse(readFileSync(example, 'utf8')) : {};
};

const profil = data('profil.json');
const stelle = data('stelle.json');
const anschreiben = data('anschreiben.json');
const firma = data('firma.json');

const p = profil.person || {};
const s = stelle.stelle || {};
const bloecke = anschreiben.bausteine || {};

// Typst-String escaper (für #let X = "...")
const ts = (v) => String(v ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
// Für Typst-Content-Block [ ... ]: escaped, aber erlaubt \n
const tc = (v) => String(v ?? '').replace(/\\/g, '\\\\').replace(/\[/g, '\\[').replace(/\]/g, '\\]').replace(/#/g, '\\#');
// tcb: wie tc, aber hervorgehobene Keywords werden fett (Typst #text(weight:"bold")[...]).
// Die Keywords kommen aus anschreiben._schema.bold_keywords[block].
const boldKeys = (anschreiben._schema && anschreiben._schema.bold_keywords) || {};
function tcb(text, block) {
  let v = tc(text);
  const keys = boldKeys[block] || [];
  for (const kw of keys) {
    if (!kw) continue;
    const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    v = v.replace(new RegExp(esc, 'g'), (m) => `#text(weight: "bold")[${m}]`);
  }
  return v;
}

// Schlussformel regional (aus stelle._region.formalia.schlusformel), sonst Schweiz-Default
const regionFormalia = (stelle._region && stelle._region.formalia) || {};
const schlussformel = regionFormalia.schlusformel || 'Freundliche Grüsse';

// BRIEFTEXT = NUR die 4 Fliesstext-Absätze (you/me/we/schluss), mit Bold-Keywords.
// Anrede + Schlussformel + Name werden separat in main.typ gerendert (nicht hier).
// Absatz-Trennung wie im Original: mit "#v(0.1cm)" (nicht mit Leerzeilen).
const brieftext = [
  tcb(bloecke.you || '', 'you'),
  tcb(bloecke.me || '', 'me'),
  tcb(bloecke.we || '', 'we'),
  tcb(bloecke.schluss || '', 'schluss'),
].join('\n#v(0.1cm)\n\n');

const dict = (obj) => Object.entries(obj).map(([k, v]) => `  "${ts(k)}": ${typeof v === 'number' ? v : `"${ts(v)}"`}`).join(',\n');

// berufserfahrung/ausbildung als Array von (key: str, ...) umwandeln
function beArray(items) {
  return (items || []).map((it) =>
    `  (zeitraum: "${ts(it.zeitraum)}", titel: "${ts(it.titel)}", firma: "${ts(it.firma)}", punkte: (
${(it.punkte || []).map((x) => `    "${ts(x)}",`).join('\n')}
  )),`
  ).join('\n');
}
function ausArray(items) {
  return (items || []).map((it) => `  (zeitraum: "${ts(it.zeitraum)}", institution: "${ts(it.institution)}"),`).join('\n');
}
function pdfArray(items) {
  return (items || []).map((it) => `  (datei: "${ts(it.datei)}", seiten: ${it.seiten}),`).join('\n');
}

// Deutsches Datum (Typst datetime.display nutzt standardmässig englische Monatsnamen)
const monateDe = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const heute = new Date();
const datumDe = `${heute.getDate()}. ${monateDe[heute.getMonth()]} ${heute.getFullYear()}`;

const out = `// ══════════════════════════════════════════════════════════════════════
// VARIABLEN — GENERIERT von scripts/build-variables.mjs (aus data/*.json)
// NICHT HÄNDISCH BEARBEITEN. Änderungen in data/ einpflegen und neu generieren.
// ══════════════════════════════════════════════════════════════════════

#let VORNAME = "${ts(p.vorname)}"
#let NACHNAME = "${ts(p.nachname)}"
#let ADRESSE = "${ts(p.adresse)}"
#let PLZ_ORT = "${ts(p.plz_ort)}"
#let EMAIL = "${ts(p.email)}"
#let TELEFON = "${ts(p.telefon)}"
#let GEBURTSDATUM = "${ts(p.geburtsdatum)}"
#let NATIONALITAET = "${ts(p.nationalitaet)}"
#let AUFENTHALTSSTATUS = "${ts(p.aufenthaltsstatus)}"
#let GITHUB = "${ts(p.github)}"

#let BEWERBEN = "${ts(s.bewerben)}"
#let BERUF    = "${ts(s.beruf)}"
#let FIRMA_NAME = "${ts(s.firma_name)}"
#let FIRMA_ADR  = "${ts(s.firma_adresse)}"
#let FIRMA_PLZ  = "${ts(s.firma_plz_ort)}"
#let DATUM = "${datumDe}"
#let ANREDE = "${ts(s.anrede)}"
#let GRUSSWORT = "${ts(schlussformel)}"
#let anbei = (
${(s['_'] || [])}
${(stelle.anhang || []).map((x) => `  "${ts(x)}",`).join('\n')}
)

#let BRIEFTEXT = [
${brieftext}
]

#let sprachen = (
${dict(profil.sprachen || {})}
)
#let skills_technik = (
${dict(profil.skills_technik || {})}
)
#let skills_edv = (
${dict(profil.skills_edv || {})}
)
#let berufserfahrung = (
${beArray(profil.berufserfahrung)}
)
#let ausbildung = (
${ausArray(profil.ausbildung)}
)
#let HOBBYS = "${ts(profil.hobbys)}"

#let assets = (
  full: "${ts((profil.assets || {}).full)}",
  quadrat: "${ts((profil.assets || {}).quadrat)}",
  logo: "${ts((profil.assets || {}).logo)}",
  portrait: "${ts((profil.assets || {}).portrait)}",
)
#let get-asset(key, ext: "png") = {
  let name = assets.at(key)
  let final-path = if name.contains(".") { "../assets/" + name } else { "../assets/" + name + "." + ext }
  image(final-path, width: 100%, height: 100%, fit: "cover")
}

#let zeugnisse = (
${pdfArray(profil.zeugnisse)}
)
`;

writeFileSync(join(ROOT, 'config', 'variables.typ'), out, 'utf8');

console.log('✔ config/variables.typ generiert aus data/*.json');
console.log(`  Firma: ${s.firma_name || '-'} | Anrede: ${s.anrede || '-'} | Beruf: ${s.beruf || '-'}`);
console.log(`  Anschreiben-Bausteine: you=${!!bloecke.you}, me=${!!bloecke.me}, we=${!!bloecke.we}, schluss=${!!bloecke.schluss}`);
