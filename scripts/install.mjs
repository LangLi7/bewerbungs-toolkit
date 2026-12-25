// One-command setup for humans and coding agents.
// Usage: node scripts/install.mjs
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';
const dossier = join(ROOT, 'Bewerbungsdosier');

function run(command, args, cwd, label) {
  console.log('\n> ' + label);
  // npm/npm.cmd are shell shims on Windows and cannot be spawned directly.
  const needsShell = isWindows && /\.(cmd|bat)$/i.test(command);
  const result = needsShell
    ? spawnSync([command, ...args].join(' '), { cwd, stdio: 'inherit', shell: true, windowsHide: true })
    : spawnSync(command, args, { cwd, stdio: 'inherit', shell: false, windowsHide: true });
  if (result.error) {
    console.error('Failed: ' + result.error.message);
    return false;
  }
  return result.status === 0;
}

function readReport() {
  const result = spawnSync(process.execPath, [join(ROOT, 'scripts', 'check-tools.mjs'), '--json'], {
    cwd: ROOT,
    encoding: 'utf8',
    windowsHide: true
  });
  try {
    return JSON.parse(result.stdout);
  } catch {
    return null;
  }
}

console.log('Bewerbungs-Toolkit install');
console.log('Project root: ' + ROOT);

let report = readReport();
if (!report) {
  console.error('Could not run scripts/check-tools.mjs.');
  process.exit(1);
}

if (!report.ok) {
  console.error('\nRequired tools are missing:');
  for (const check of report.checks.filter((c) => c.required && !c.ok)) {
    console.error('- ' + check.label + ': ' + check.detail);
    if (check.hint) console.error('  ' + check.hint);
  }
  console.error('\nInstall the missing tools first. Full instructions: docs/SETUP.md');
  if (isWindows) console.error('Windows: run powershell -NoProfile -ExecutionPolicy Bypass -File install.ps1 to install Node.js and Typst automatically.');
  console.error('Then run: node scripts/install.mjs');
  process.exit(1);
}

// Install the one npm dependency used by the e-mail helper.
if (existsSync(join(ROOT, 'package.json'))) {
  const npm = isWindows ? 'npm.cmd' : 'npm';
  const npmOk = run(npm, ['install', '--no-audit', '--no-fund'], ROOT, 'npm install (nodemailer)');
  if (!npmOk) {
    console.warn('npm install failed. The dossier still works; e-mail sending needs nodemailer (see docs/SETUP.md).');
  }
}

// Build the generated Typst variables and compile the demo dossier.
if (!run(process.execPath, [join(dossier, 'scripts', 'build-variables.mjs')], dossier, 'generate config/variables.typ')) {
  console.error('Could not generate the Typst variables.');
  process.exit(1);
}
if (!run('typst', ['compile', 'main.typ'], dossier, 'typst compile main.typ')) {
  console.error('Typst compilation failed. See docs/SETUP.md and the error above.');
  process.exit(1);
}

report = readReport();
console.log('\nSetup complete.');
if (report) {
  if (report.optionalMissing.length) {
    console.log('Optional items still missing: ' + report.optionalMissing.map((id) => {
      const check = report.checks.find((c) => c.id === id);
      return check ? check.label : id;
    }).join(', '));
  }
  console.log('Check with: node scripts/check-tools.mjs');
}
console.log('Output: ' + join(dossier, 'main.pdf'));
console.log('Next: upload release/bewerbungs-toolkit-plugin.zip in ChatGPT, or use the repository marketplace.');
