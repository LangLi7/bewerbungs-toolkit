import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve, basename, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

// Application mail helper with an explicit draft -> approve -> send workflow.
//
//   node scripts/send-application.mjs <application.json>       create/update a draft and print it
//   node scripts/send-application.mjs list                     list all drafts
//   node scripts/send-application.mjs show <id>                print one draft exactly as it would be sent
//   node scripts/send-application.mjs approve <id>             mark a draft as approved (only after user approval)
//   node scripts/send-application.mjs send <id>                send an approved draft, then sync RAV
//   node scripts/send-application.mjs discard <id>             delete a draft that was not sent
//   node scripts/send-application.mjs --sync-only <file.json>  update RAV JSON + server only
//
// No command sends an email directly. A draft must exist, be shown to the user, be explicitly
// approved, and only then can it be sent. Changing the draft after approval invalidates the approval.

const execFileP = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(__dirname);
const HARNESS_MAIL = join(ROOT, 'harness-mail');
const RAV_ENTRIES = join(ROOT, 'recherche', 'rav_entries.json');
const DRAFTS_DIR = join(ROOT, 'recherche', 'email_entwuerfe');
const RAV_URL = process.env.RAV_ENTRIES_URL || 'http://127.0.0.1:8765/rav_entries.json';
const RAV_COMPOSE_FILE = join(ROOT, 'recherche', 'docker-compose.yml');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function usage() {
  console.log('Usage: node scripts/send-application.mjs <command> [argument]');
  console.log('');
  console.log('Commands:');
  console.log('  <application.json>          create/update a draft and print it (nothing is sent)');
  console.log('  list                        list all drafts with status, recipient and subject');
  console.log('  show <id>                   print the full draft (recipient, subject, body, signature, attachment)');
  console.log('  approve <id>                mark a draft as approved by the user (still sends nothing)');
  console.log('  send <id>                   send an approved draft, update RAV JSON and ensure the local server');
  console.log('  discard <id>                delete a draft that was not sent');
  console.log('  --sync-only <file.json>     update RAV JSON + server only, without sending');
  console.log('');
  console.log('Application JSON fields:');
  console.log('  senderName, company, email, contactPerson, street, houseNumber, zipCity,');
  console.log('  occupation (default: Praktikum IT / Informatik (80 %)), date (dd.mm.yyyy),');
  console.log('  subject, body (including signature), pdf (path relative to project root),');
  console.log('  workload (PARTTIME|FULLTIME)');
}

function parseDotEnv(file) {
  const out = {};
  if (!existsSync(file)) return out;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

function loadMailEnvironment() {
  const candidates = [
    process.env.MAIL_ENV_FILE,
    join(ROOT, '.env'),
    join(HARNESS_MAIL, '.env')
  ].filter(Boolean);
  let fileEnv = {};
  for (const file of candidates) {
    if (!existsSync(file)) continue;
    fileEnv = parseDotEnv(file);
    break;
  }
  return { ...fileEnv, ...process.env };
}

function todaySwiss() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return dd + '.' + mm + '.' + now.getFullYear();
}

function normalizeApplication(raw, root) {
  const company = raw.company ?? raw.companyName ?? raw.firma_name ?? '';
  const occupation = raw.occupation ?? raw.jobTitle ?? 'Praktikum IT / Informatik (80 %)';
  const date = raw.date ?? todaySwiss();
  const email = raw.email ?? raw.to ?? '';
  const pdfRaw = raw.pdf ?? raw.pdfPath ?? raw.attachment ?? '';
  const body = raw.body ?? raw.emailBody ?? raw.text ?? '';
  const senderName = raw.senderName ?? raw.sender_name ?? '';
  const subject = raw.subject ?? ('Initiativbewerbung ' + occupation + (senderName ? ' – ' + senderName : ''));
  const pdf = pdfRaw ? resolve(root, pdfRaw) : '';
  return {
    senderName,
    company,
    email,
    contactPerson: raw.contactPerson ?? raw.ansprech ?? '',
    street: raw.street ?? raw.strasse ?? '',
    houseNumber: String(raw.houseNumber ?? raw.nummer ?? ''),
    zipCity: raw.zipCity ?? [raw.zip ?? raw.plz ?? '', raw.city ?? raw.ort ?? ''].filter(Boolean).join(' ').trim(),
    occupation,
    date,
    workload: raw.workload === 'FULLTIME' ? 'FULLTIME' : 'PARTTIME',
    subject,
    body,
    pdf
  };
}

function validate(app, needBodyAndPdf) {
  const problems = [];
  if (!app.company) problems.push('company is missing');
  if (!app.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.email)) problems.push('email is missing or invalid');
  if (!app.date || !/^\d{2}\.\d{2}\.\d{4}$/.test(app.date)) problems.push('date must be dd.mm.yyyy');
  if (needBodyAndPdf) {
    if (!app.senderName) problems.push('senderName is missing');
    if (!app.body || !app.body.trim()) problems.push('body is missing');
    if (!app.pdf) problems.push('pdf path is missing');
    else if (!existsSync(app.pdf)) problems.push('pdf not found: ' + app.pdf);
  }
  if (problems.length) throw new Error('Invalid application: ' + problems.join('; '));
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function sha256File(file) {
  return sha256(readFileSync(file));
}

function slug(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 48) || 'bewerbung';
}

function dateIso(date) {
  const [dd, mm, yyyy] = date.split('.');
  return yyyy + '-' + mm + '-' + dd;
}

function draftId(app) {
  return dateIso(app.date) + '_' + slug(app.company);
}

function portablePdfPath(app) {
  if (!app.pdf) return '';
  const rel = relative(ROOT, app.pdf);
  return rel && !rel.startsWith('..') && !isAbsolute(rel) ? rel.split('\\').join('/') : app.pdf;
}

function appFromDraft(draft) {
  const app = { ...draft.application };
  app.pdf = app.pdf ? resolve(ROOT, app.pdf) : '';
  return app;
}

function draftFingerprint(draft) {
  const app = appFromDraft(draft);
  const pdfSha256 = app.pdf && existsSync(app.pdf) ? sha256File(app.pdf) : '';
  const payload = JSON.stringify({
    senderName: app.senderName,
    email: app.email,
    subject: app.subject,
    body: app.body,
    pdf: portablePdfPath(app),
    pdfSha256
  });
  return sha256(payload);
}

function ensureDraftsDir() {
  mkdirSync(DRAFTS_DIR, { recursive: true });
}

function draftPath(id) {
  return join(DRAFTS_DIR, id + '.json');
}

function readDraft(id) {
  const p = draftPath(id);
  if (!existsSync(p)) throw new Error('Draft not found: ' + id + ' (use "list" to see all drafts)');
  return JSON.parse(readFileSync(p, 'utf8'));
}

function writeDraft(draft) {
  ensureDraftsDir();
  draft.updatedAt = new Date().toISOString();
  writeFileSync(draftPath(draft.id), JSON.stringify(draft, null, 2) + '\n', 'utf8');
}

function readAllDrafts() {
  ensureDraftsDir();
  return readdirSync(DRAFTS_DIR)
    .filter((name) => name.endsWith('.json'))
    .map((name) => JSON.parse(readFileSync(join(DRAFTS_DIR, name), 'utf8')))
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

function writeOverview() {
  ensureDraftsDir();
  const drafts = readAllDrafts();
  const statusLabels = { draft: 'ENTWURF', approved: 'FREIGEGEBEN', sent: 'GESENDET' };
  const lines = ['# E-Mail-Entwürfe', '', 'Stand: ' + new Date().toISOString(), ''];
  if (!drafts.length) {
    lines.push('Keine Entwürfe vorhanden.', '');
  } else {
    lines.push('## Liste', '');
    for (const draft of drafts) {
      const app = draft.application;
      lines.push('- **' + (statusLabels[draft.status] || draft.status) + '** · `' + draft.id + '` · ' + app.email + ' · ' + app.subject);
    }
    lines.push('', '## Vollständige Entwürfe', '');
    for (const draft of drafts) {
      const app = draft.application;
      lines.push('### ' + draft.id + ' (' + (statusLabels[draft.status] || draft.status) + ')', '');
      lines.push('- An: ' + app.email);
      lines.push('- Betreff: ' + app.subject);
      lines.push('- Anhang: ' + (app.pdf || '(none)'));
      lines.push('- Firma: ' + app.company + ' | ' + app.street + ' ' + app.houseNumber + ' | ' + app.zipCity);
      lines.push('- RAV: ' + app.occupation + ' | ' + app.date + ' | ' + app.workload);
      lines.push('', '~~~text', app.body || '(kein Text)', '~~~', '');
    }
  }
  writeFileSync(join(DRAFTS_DIR, 'ENTWUERFE.md'), lines.join('\n') + '\n', 'utf8');
}

function listDrafts() {
  ensureDraftsDir();
  const drafts = readAllDrafts();
  writeOverview();
  if (!drafts.length) {
    console.log('No drafts yet. Create one with: node scripts/send-application.mjs <application.json>');
    return [];
  }
  const labels = { draft: 'DRAFT', approved: 'APPROVED', sent: 'SENT' };
  console.log('Email drafts (' + drafts.length + '):\n');
  for (const draft of drafts) {
    const app = draft.application;
    console.log('[' + (labels[draft.status] || draft.status) + '] ' + draft.id);
    console.log('  To:      ' + app.email);
    console.log('  Subject: ' + app.subject);
    console.log('  Updated: ' + draft.updatedAt + (draft.sentAt ? ' | Sent: ' + draft.sentAt + ' | Message-ID: ' + (draft.messageId || '-') : ''));
    console.log('');
  }
  console.log('Read a draft: node scripts/send-application.mjs show <id>');
  console.log('Quelle zum Lesen: recherche/email_entwuerfe/ENTWUERFE.md');
  return drafts;
}

function printPreview(draft) {
  const app = appFromDraft(draft);
  const statusLabels = { draft: 'ENTWURF (noch nicht freigegeben)', approved: 'FREIGEGEBEN (noch nicht gesendet)', sent: 'GESENDET' };
  const attachment = app.pdf && existsSync(app.pdf)
    ? app.pdf + ' (' + Math.round(readFileSync(app.pdf).length / 1024) + ' KB, SHA-256 ' + sha256File(app.pdf).slice(0, 12) + '…)'
    : (app.pdf || '(none)');
  console.log('');
  console.log('================================================================');
  console.log(' E-MAIL ' + (statusLabels[draft.status] || draft.status));
  console.log('================================================================');
  console.log('ID:          ' + draft.id);
  console.log('An:          ' + app.email);
  console.log('Absender:    ' + (app.senderName || '(kein Name)') + ' <' + (loadMailEnvironment().GMAIL_USER || process.env.GMAIL_USER || 'Gmail-Konto') + '>');
  console.log('Betreff:     ' + app.subject);
  console.log('Anhang:      ' + attachment);
  console.log('Firma:       ' + app.company + ' | ' + app.street + ' ' + app.houseNumber + ' | ' + app.zipCity);
  console.log('RAV:         ' + app.occupation + ' | ' + app.date + ' | ' + app.workload);
  console.log('');
  console.log('--- Text, genau so wie er gesendet wird (inkl. Signatur) -----');
  console.log(app.body || '(kein Text)');
  console.log('---------------------------------------------------------------');
  console.log('');
  if (draft.status === 'draft') {
    console.log('Nächste Schritte:');
    console.log('  1. Diesen Text lesen und Änderungen mitteilen.');
    console.log('  2. Nach ausdrücklicher Freigabe durch den Nutzer: node scripts/send-application.mjs approve ' + draft.id);
    console.log('  3. Danach senden: node scripts/send-application.mjs send ' + draft.id);
  } else if (draft.status === 'approved') {
    console.log('Freigegeben, aber noch nicht gesendet. Senden mit: node scripts/send-application.mjs send ' + draft.id);
  } else {
    console.log('Diese E-Mail wurde bereits gesendet. Message-ID: ' + (draft.messageId || '-'));
  }
  console.log('');
}

function createOrUpdateDraft(raw, root) {
  const app = normalizeApplication(raw, root);
  validate(app, true);
  ensureDraftsDir();
  const id = draftId(app);
  const now = new Date().toISOString();
  const existingPath = draftPath(id);
  let existing = null;
  if (existsSync(existingPath)) {
    existing = JSON.parse(readFileSync(existingPath, 'utf8'));
    if (existing.status === 'sent') {
      throw new Error('A sent draft already exists for this company and date: ' + id + '. Choose a new date or discard the old record first (discard refuses sent drafts).');
    }
  }
  const application = { ...app, pdf: portablePdfPath(app) };
  delete application.pdfPath;
  const draft = {
    id,
    status: 'draft',
    createdAt: existing?.createdAt || now,
    updatedAt: now,
    approvedAt: existing?.approvedAt || null,
    sentAt: null,
    messageId: null,
    approval: null,
    application
  };
  // A changed draft always invalidates an earlier approval.
  const changed = !existing || draftFingerprint(existing) !== draftFingerprint(draft);
  if (existing && existing.status === 'approved' && changed) {
    console.log('Draft changed: previous approval was invalidated.');
  }
  const wasApproved = existing?.status === 'approved' && !changed;
  if (wasApproved) {
    draft.status = 'approved';
    draft.approval = existing.approval;
    draft.approvedAt = existing.approvedAt;
  }
  writeDraft(draft);
  console.log('Draft saved: ' + draft.id + (existing ? (changed ? ' (updated)' : ' (unchanged)') : ' (new)'));
  printPreview(draft);
  listDrafts();
  return draft;
}

function approveDraft(id) {
  const draft = readDraft(id);
  if (draft.status === 'sent') throw new Error('Draft already sent: ' + id);
  if (!draft.application?.body || !draft.application?.pdf) throw new Error('Draft is incomplete; recreate it from the application JSON.');
  const app = appFromDraft(draft);
  validate(app, true);
  draft.status = 'approved';
  draft.approvedAt = new Date().toISOString();
  draft.approval = { fingerprint: draftFingerprint(draft) };
  writeDraft(draft);
  writeOverview();
  console.log('Draft approved by the user (still not sent): ' + id);
  console.log('Send with: node scripts/send-application.mjs send ' + id);
}

function discardDraft(id) {
  const draft = readDraft(id);
  if (draft.status === 'sent') throw new Error('A sent record cannot be discarded: ' + id);
  unlinkSync(draftPath(id));
  writeOverview();
  console.log('Draft discarded: ' + id);
}

async function sendEmail(app) {
  const env = loadMailEnvironment();
  const user = env.GMAIL_USER;
  const pass = (env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
  if (!user || !pass) throw new Error('Gmail credentials missing. Set GMAIL_USER and GMAIL_APP_PASSWORD in the project .env (see .env.example) or harness-mail/.env.');
  let nodemailer;
  const errors = [];
  for (const base of [ROOT, HARNESS_MAIL]) {
    const pkg = join(base, 'package.json');
    if (!existsSync(pkg)) continue;
    try {
      nodemailer = createRequire(pkg)('nodemailer');
      break;
    } catch (error) {
      errors.push(base + ': ' + error.message);
    }
  }
  if (!nodemailer) throw new Error('nodemailer is not installed. Run "npm install" in the project root. Tried: ' + errors.join('; '));
  const transporter = nodemailer.createTransport({
    host: env.MAIL_SMTP_HOST || 'smtp.gmail.com',
    port: Number(env.MAIL_SMTP_PORT || 465),
    secure: String(env.MAIL_SMTP_SECURE || 'true') !== 'false',
    auth: { user, pass }
  });
  const senderName = app.senderName || user;
  return transporter.sendMail({
    from: '"' + senderName.replace(/"/g, '') + '" <' + user + '>',
    to: app.email,
    replyTo: user,
    subject: app.subject,
    text: app.body,
    attachments: [{ filename: basename(app.pdf), path: app.pdf, contentType: 'application/pdf' }]
  });
}

function updateRavEntries(app, info) {
  const existing = existsSync(RAV_ENTRIES) ? JSON.parse(readFileSync(RAV_ENTRIES, 'utf8')) : [];
  const keyOf = (e) => [e.company ?? e.companyName ?? '', e.date ?? '', e.occupation ?? 'Praktikum IT / Informatik (80 %)'].join('|').toLowerCase();
  const entry = {
    company: app.company,
    street: app.street,
    houseNumber: app.houseNumber,
    zipCity: app.zipCity,
    contactPerson: app.contactPerson,
    email: app.email,
    occupation: app.occupation,
    date: app.date,
    workload: app.workload
  };
  if (info) {
    entry.gesendet_am = new Date().toISOString();
    entry.message_id = info.messageId;
  }
  const idx = existing.findIndex((e) => keyOf(e) === keyOf(entry));
  if (idx >= 0) existing[idx] = { ...existing[idx], ...entry };
  else existing.push(entry);
  writeFileSync(RAV_ENTRIES, JSON.stringify(existing, null, 2) + '\n', 'utf8');
  return existing.length;
}

async function serverIsUp() {
  try {
    const response = await fetch(RAV_URL, { signal: AbortSignal.timeout(1500) });
    return response.ok;
  } catch { return false; }
}

async function waitForServer(attempts, delayMs) {
  for (let i = 0; i < attempts; i++) {
    await sleep(delayMs);
    if (await serverIsUp()) return true;
  }
  return false;
}

async function ensureServer() {
  if (await serverIsUp()) return { alreadyRunning: true };

  // Preferred: the containerized server from recherche/docker-compose.yml.
  // It starts without a console window and reuses the mounted rav_entries.json.
  // Try both the Compose plugin ("docker compose") and the standalone binary
  // ("docker-compose"); some installations ship only one of them.
  for (const [command, prefix] of [['docker', ['compose']], ['docker-compose', []]]) {
    try {
      await execFileP(command, [...prefix, '-f', RAV_COMPOSE_FILE, 'up', '-d', '--build'], {
        cwd: ROOT,
        timeout: 120000,
        windowsHide: true,
      });
      if (await waitForServer(45, 400)) return { alreadyRunning: false };
    } catch (error) {
      console.warn('Docker start via ' + [command, ...prefix].join(' ') + ' failed: ' + error.message);
    }
  }

  // Fallback for machines without Docker: start the local Node process.
  try {
    await execFileP(process.execPath, [join(ROOT, 'recherche', 'rav_server_ctl.mjs'), 'start'], {
      cwd: ROOT,
      timeout: 15000,
      windowsHide: true,
    });
  } catch (error) {
    console.warn('rav_server_ctl start failed: ' + error.message);
  }
  if (await waitForServer(20, 200)) return { alreadyRunning: false };
  throw new Error('RAV entries server is not reachable at ' + RAV_URL + ' (start it manually with: docker compose -f recherche/docker-compose.yml up -d (or docker-compose -f ...), or node recherche/rav_server_ctl.mjs start)');
}

async function verifyServerHas(company) {
  const response = await fetch(RAV_URL, { signal: AbortSignal.timeout(3000), cache: 'no-store' });
  if (!response.ok) throw new Error('RAV server returned HTTP ' + response.status);
  const entries = await response.json();
  const found = Array.isArray(entries) && entries.some((e) => (e.company ?? e.companyName) === company);
  if (!found) throw new Error('RAV server response does not contain ' + company);
  return entries.length;
}

async function syncRav(app) {
  const count = updateRavEntries(app, null);
  const server = await ensureServer();
  const servedCount = await verifyServerHas(app.company);
  console.log('RAV JSON synced: ' + count + ' entries | server ' + (server.alreadyRunning ? 'already running' : 'started') + ' | served entries: ' + servedCount);
  console.log('Console injector: paste recherche/rav_console_script.js into the DevTools console on the arbeit.swiss form page.');
}

async function sendApprovedDraft(id) {
  const draft = readDraft(id);
  if (draft.status !== 'approved') throw new Error('Draft is not approved (status: ' + draft.status + '). Show it to the user and run approve only after explicit approval.');
  const app = appFromDraft(draft);
  validate(app, true);
  const currentFingerprint = draftFingerprint(draft);
  if (!draft.approval || draft.approval.fingerprint !== currentFingerprint) {
    throw new Error('Draft changed after approval. Show the current version again and obtain a new approval.');
  }
  const info = await sendEmail(app);
  draft.status = 'sent';
  draft.sentAt = new Date().toISOString();
  draft.messageId = info.messageId || '';
  draft.approval = null;
  writeDraft(draft);
  writeOverview();
  console.log('Email sent to ' + app.email + ' | messageId: ' + (info.messageId || '-'));
  try {
    await syncRav(app);
  } catch (error) {
    console.error('Email was sent, but RAV sync failed: ' + error.message);
    console.error('Update the RAV list manually or re-run only the sync part for this application.');
    process.exitCode = 1;
  }
}

async function main() {
  const argv = process.argv.slice(2);
  let syncOnly = false;
  const args = [];
  for (const arg of argv) {
    if (arg === '--sync-only') syncOnly = true;
    else if (arg === '--send') {
      throw new Error('Direct sending with --send was removed. Create a draft, show it to the user, approve it, then use "send <id>".');
    } else if (arg === '--help' || arg === '-h') {
      usage();
      return;
    } else {
      args.push(arg);
    }
  }
  if (!args.length) { usage(); process.exitCode = 1; return; }

  if (syncOnly) {
    const fileArg = args[0];
    const raw = JSON.parse(readFileSync(resolve(process.cwd(), fileArg), 'utf8'));
    const app = normalizeApplication(raw, ROOT);
    validate(app, false);
    await syncRav(app);
    return;
  }

  const command = args[0];
  if (command === 'list') { listDrafts(); return; }
  if (command === 'show') {
    if (!args[1]) throw new Error('Usage: node scripts/send-application.mjs show <id>');
    printPreview(readDraft(args[1]));
    return;
  }
  if (command === 'approve') {
    if (!args[1]) throw new Error('Usage: node scripts/send-application.mjs approve <id>');
    approveDraft(args[1]);
    return;
  }
  if (command === 'send') {
    if (!args[1]) throw new Error('Usage: node scripts/send-application.mjs send <id>');
    await sendApprovedDraft(args[1]);
    return;
  }
  if (command === 'discard') {
    if (!args[1]) throw new Error('Usage: node scripts/send-application.mjs discard <id>');
    discardDraft(args[1]);
    return;
  }
  if (args.length === 1) {
    const filePath = resolve(process.cwd(), command);
    if (!existsSync(filePath)) throw new Error('Application file not found: ' + filePath);
    const raw = JSON.parse(readFileSync(filePath, 'utf8'));
    createOrUpdateDraft(raw, ROOT);
    return;
  }
  throw new Error('Unknown command. Run with --help for usage.');
}

main().catch((error) => {
  console.error('ERROR:', error.message);
  process.exitCode = 1;
});
