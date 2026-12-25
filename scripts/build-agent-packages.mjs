// Syncs the canonical skill to Codex, Claude Code and plugin locations and builds upload archives.
// Usage: node scripts/build-agent-packages.mjs
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_NAME = 'bewerbung-assistant';
const SKILL_SRC = join(ROOT, 'skills', SKILL_NAME);
// Keep the self-contained skill copies of the main documentation current.
const REFERENCE_COPIES = [
  ['docs/SCHREIBSTIL.md', 'reference/schreibstil.md'],
  ['docs/EMAIL-WORKFLOW.md', 'reference/email-workflow.md'],
  ['docs/ANTWORTEN-AUF-BEWERBUNGSRUECKMELDUNGEN.md', 'reference/antworten-auf-rueckmeldungen.md'],
  ['docs/SETUP.md', 'reference/setup.md'],
  ['docs/KOMPATIBILITAET.md', 'reference/kompatibilitaet.md'],
  ['Bewerbungsdosier/README.md', 'reference/typst-dossier.md'],
  ['Bewerbungsdosier/AGENTS.md', 'reference/typst-dossier-regeln.md']
];
for (const [source, target] of REFERENCE_COPIES) {
  copyFileSync(join(ROOT, source), join(SKILL_SRC, target));
}
console.log('refreshed ' + REFERENCE_COPIES.length + ' reference files in the canonical skill');

const SKILL_TARGETS = [
  join(ROOT, '.agents', 'skills', SKILL_NAME),
  join(ROOT, '.claude', 'skills', SKILL_NAME),
  join(ROOT, 'plugins', 'bewerbungs-toolkit', 'skills', SKILL_NAME)
];

for (const target of SKILL_TARGETS) {
  rmSync(target, { recursive: true, force: true });
  mkdirSync(dirname(target), { recursive: true });
  cpSync(SKILL_SRC, target, { recursive: true });
  console.log('synced skill -> ' + target.slice(ROOT.length + 1));
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8', windowsHide: true });
  return {
    ok: result.status === 0,
    detail: (result.stderr || result.stdout || result.error?.message || '').trim().split(/\r?\n/)[0]
  };
}

function makeZip(cwd, entries, outFile) {
  rmSync(outFile, { force: true });
  const attempts = [
    ['zip', ['-r', '-q', outFile, ...entries]],
    ['tar', ['-a', '-c', '-f', outFile, ...entries]]
  ];
  const errors = [];
  for (const [command, args] of attempts) {
    const result = run(command, args, cwd);
    if (result.ok && existsSync(outFile) && statSync(outFile).size > 0) {
      console.log('created ' + outFile.slice(ROOT.length + 1) + ' (' + statSync(outFile).size + ' bytes)');
      return;
    }
    if (!result.ok) errors.push(command + ': ' + result.detail);
  }
  throw new Error('Could not create ' + outFile + '. ' + errors.join(' | '));
}

const releaseDir = join(ROOT, 'release');
mkdirSync(releaseDir, { recursive: true });
makeZip(join(ROOT, 'skills'), [SKILL_NAME], join(releaseDir, 'bewerbung-assistant-skill.zip'));

const pluginDir = join(ROOT, 'plugins', 'bewerbungs-toolkit');
const pluginEntries = readdirSync(pluginDir).filter((name) => name !== 'node_modules');
makeZip(pluginDir, pluginEntries, join(releaseDir, 'bewerbungs-toolkit-plugin.zip'));
console.log('Done. Upload the archives under release/ or use the repository marketplace.');
