import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';

// Control helper for the local RAV entries server.
// Usage: node recherche/rav_server_ctl.mjs [start|stop|status|restart]

const dir = dirname(fileURLToPath(import.meta.url));
const serverPath = join(dir, 'rav_entries_server.mjs');
const pidFile = join(dir, '.rav_entries_server.pid');
const port = Number(process.env.RAV_ENTRIES_PORT || 8765);
const url = 'http://127.0.0.1:' + port + '/rav_entries.json';
const action = (process.argv[2] || 'start').toLowerCase();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function isUp() {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(1200) });
    return response.ok;
  } catch {
    return false;
  }
}

function readPid() {
  try { return Number(readFileSync(pidFile, 'utf8').trim()) || null; } catch { return null; }
}

async function start() {
  if (await isUp()) {
    console.log('RAV entries server already running: ' + url);
    return;
  }
  const child = spawn(process.execPath, [serverPath], {
    cwd: dirname(dir),
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
    env: { ...process.env, RAV_ENTRIES_PORT: String(port) }
  });
  child.unref();
  writeFileSync(pidFile, String(child.pid), 'utf8');
  for (let i = 0; i < 30; i++) {
    await sleep(100);
    if (await isUp()) {
      console.log('RAV entries server started (PID ' + child.pid + '): ' + url);
      return;
    }
  }
  console.error('RAV entries server did not become ready: ' + url);
  process.exitCode = 1;
}

function stop() {
  const pid = readPid();
  if (!pid) {
    console.log('No PID file found. If a server was started manually, stop it in its terminal with Ctrl+C.');
    return;
  }
  try { process.kill(pid); console.log('Stopped RAV entries server (PID ' + pid + ').'); }
  catch (error) { console.log('Could not stop PID ' + pid + ': ' + error.message); }
  try { unlinkSync(pidFile); } catch {}
}

async function status() {
  const up = await isUp();
  const pid = readPid();
  console.log('RAV entries server: ' + (up ? 'RUNNING' : 'not running') + ' | ' + url + (pid ? ' | PID ' + pid : ''));
}

if (action === 'start') await start();
else if (action === 'stop') stop();
else if (action === 'status') await status();
else if (action === 'restart') { stop(); await sleep(500); await start(); }
else { console.error('Usage: node rav_server_ctl.mjs [start|stop|status|restart]'); process.exitCode = 1; }
