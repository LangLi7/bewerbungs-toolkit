// Checks the local tools needed for this repository and prints a readable report.
// Usage: node scripts/check-tools.mjs [--json]
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const jsonMode = process.argv.includes('--json');
const checks = [];

function runVersion(command, args = ['--version']) {
  const options = { encoding: 'utf8', windowsHide: true, timeout: 15000 };
  // On Windows, .cmd shims (npm, pnpm) require a shell. Pass a single command string
  // instead of args to avoid Node's shell-argument deprecation warning.
  const result = process.platform === 'win32'
    ? spawnSync([command, ...args].join(' '), { ...options, shell: true })
    : spawnSync(command, args, options);
  if (result.status !== 0) return null;
  return String(result.stdout || result.stderr || '').trim().split(/\r?\n/)[0] || null;
}

function firstVersion(commands, args = ['--version']) {
  for (const command of commands) {
    const text = runVersion(command, args);
    if (text) return { command, text };
  }
  return null;
}

function add(id, label, required, ok, detail, hint) {
  checks.push({
    id,
    label,
    required,
    ok,
    status: ok ? 'ok' : (required ? 'missing' : 'optional-missing'),
    detail: detail || '',
    hint: ok ? '' : (hint || '')
  });
}

// Required: Node.js
const nodeVersion = process.versions.node;
const nodeMajor = Number(nodeVersion.split('.')[0]);
add('node', 'Node.js >= 20', true, nodeMajor >= 20, 'v' + nodeVersion,
  'Windows: run powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 (installs Node.js and Typst automatically). Otherwise install Node.js 20+ from https://nodejs.org/ and reopen the terminal.');

// Required: Typst >= 0.14
const typst = firstVersion(['typst']);
let typstVersion = null;
if (typst) {
  const match = typst.text.match(/(\d+)\.(\d+)\.(\d+)/);
  if (match) typstVersion = [Number(match[1]), Number(match[2]), Number(match[3])];
}
const typstOk = Boolean(typstVersion && (typstVersion[0] > 0 || (typstVersion[0] === 0 && typstVersion[1] >= 14)));
add('typst', 'Typst >= 0.14', true, typstOk,
  typst ? typst.text : 'not found',
  'Windows: run powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 (installs Node.js and Typst automatically). Or winget install --id Typst.Typst -e / download from https://github.com/typst/typst/releases. macOS: brew install typst.');

// Optional: npm (needed for the Gmail sending helper)
const npm = firstVersion(['npm', 'npm.cmd']);
add('npm', 'npm (for nodemailer / e-mail sending)', false, Boolean(npm),
  npm ? npm.text : 'not found', 'npm is installed with Node.js. Reinstall Node.js or check your PATH.');

// Optional: pnpm for the Flue assistant
const pnpm = firstVersion(['pnpm', 'pnpm.cmd']);
add('pnpm', 'pnpm (optional, Flue assistant)', false, Boolean(pnpm),
  pnpm ? pnpm.text : 'not found', 'Optional: npm install -g pnpm, or use your preferred package manager.');

// Optional: git
const git = firstVersion(['git']);
add('git', 'Git', false, Boolean(git), git ? git.text : 'not found',
  'Install Git from https://git-scm.com/ before publishing to GitHub.');

// Optional: Docker / Docker Compose
const docker = firstVersion(['docker']);
const dockerComposeV2 = docker ? runVersion('docker', ['compose', 'version']) : null;
const dockerComposeV1 = firstVersion(['docker-compose']);
const composeText = dockerComposeV2 || (dockerComposeV1 ? dockerComposeV1.text : null);
const composeOk = Boolean(composeText);
add('docker', 'Docker + Compose (optional, RAV server)', false, Boolean(docker && composeOk),
  [(docker ? docker.text : 'docker not found'), (composeText || 'compose not found')].join(' | '),
  'Optional. Install Docker Desktop or the Docker CLI with Compose. Without Docker: node recherche/rav_server_ctl.mjs start');

// Dependencies and local configuration
const nodemailerPaths = [
  join(ROOT, 'node_modules', 'nodemailer', 'package.json'),
  join(ROOT, 'harness-mail', 'node_modules', 'nodemailer', 'package.json')
];
const nodemailerPath = nodemailerPaths.find((p) => existsSync(p));
let nodemailerVersion = '';
if (nodemailerPath) {
  try { nodemailerVersion = JSON.parse(readFileSync(nodemailerPath, 'utf8')).version || ''; } catch {}
}
add('nodemailer', 'nodemailer (for sending application e-mails)', false, Boolean(nodemailerPath),
  nodemailerPath ? 'v' + nodemailerVersion + ' (' + nodemailerPath.slice(ROOT.length + 1) + ')' : 'not installed',
  'Run: npm install (in the project root). Needed only for sending e-mails.');

const envPath = [join(ROOT, '.env'), join(ROOT, 'harness-mail', '.env')].find((p) => existsSync(p));
add('env', 'E-mail credentials (.env)', false, Boolean(envPath),
  envPath ? 'found (' + envPath.slice(ROOT.length + 1) + ')' : 'not found',
  'Copy .env.example to .env and add GMAIL_USER and GMAIL_APP_PASSWORD. Required only for e-mail sending.');

add('rav-json', 'RAV entries (recherche/rav_entries.json)', false, existsSync(join(ROOT, 'recherche', 'rav_entries.json')),
  existsSync(join(ROOT, 'recherche', 'rav_entries.json')) ? 'found' : 'not found',
  'Copy recherche/rav_entries.example.json to recherche/rav_entries.json and fill in your entries.');

// main.typ is the standard dossier. Variant layouts are part of the public export.
add('dossier-main', 'Typst template: Bewerbungsdosier/main.typ', false,
  existsSync(join(ROOT, 'Bewerbungsdosier', 'main.typ')),
  existsSync(join(ROOT, 'Bewerbungsdosier', 'main.typ')) ? 'found' : 'missing',
  'Restore the file from the repository or re-clone the project.');
if (existsSync(join(ROOT, 'plugins', 'bewerbungs-toolkit'))) {
  for (const file of ['main-minimal.typ', 'main-classic.typ']) {
    const exists = existsSync(join(ROOT, 'Bewerbungsdosier', file));
    add('dossier-' + file, 'Typst template: Bewerbungsdosier/' + file, false, exists,
      exists ? 'found' : 'missing', 'Restore the file from the repository or re-clone the project.');
  }
}

const requiredFailed = checks.filter((c) => c.required && !c.ok);
const optionalMissing = checks.filter((c) => !c.required && !c.ok);
const result = {
  root: ROOT,
  platform: process.platform,
  node: process.version,
  ok: requiredFailed.length === 0,
  requiredFailed: requiredFailed.map((c) => c.id),
  optionalMissing: optionalMissing.map((c) => c.id),
  checks
};

if (jsonMode) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log('Bewerbungs-Toolkit environment check');
  console.log('Project root: ' + ROOT);
  console.log('Platform: ' + process.platform);
  console.log('');
  for (const check of checks) {
    const marker = check.ok ? '[OK]  ' : (check.required ? '[FAIL]' : '[WARN]');
    console.log(marker + ' ' + check.label + ': ' + check.detail);
    if (!check.ok && check.hint) console.log('       ' + check.hint);
  }
  console.log('');
  console.log(requiredFailed.length === 0
    ? 'Required tools are available.'
    : 'Missing required tools: ' + requiredFailed.map((c) => c.label).join(', '));
  if (optionalMissing.length) {
    console.log('Optional, currently missing: ' + optionalMissing.map((c) => c.label).join(', '));
  }
  console.log('Machine-readable report: node scripts/check-tools.mjs --json');
}
process.exitCode = result.ok ? 0 : 1;
