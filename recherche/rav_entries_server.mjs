import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

// Serves recherche/rav_entries.json for the browser-console RAV filler.
// Run from anywhere: node recherche/rav_entries_server.mjs
// Docker: RAV_ENTRIES_HOST=0.0.0.0 binds inside the container; publish the
// port on the host as 127.0.0.1:8765 only.
// The browser fetches http://127.0.0.1:8765/rav_entries.json from the arbeit.swiss page.

const host = process.env.RAV_ENTRIES_HOST || '127.0.0.1';
const port = Number(process.env.RAV_ENTRIES_PORT || 8765);
const file = join(dirname(fileURLToPath(import.meta.url)), 'rav_entries.json');

const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  // Chrome Private Network Access (public HTTPS page -> localhost)
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (req.method !== 'GET' || !req.url || !req.url.startsWith('/rav_entries.json')) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found. Use /rav_entries.json');
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(body);
    console.log(new Date().toISOString() + ' served ' + file);
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Cannot read rav_entries.json: ' + error.message);
  }
});

server.listen(port, host, () => {
  console.log('RAV entries server running on http://' + host + ':' + port + '/rav_entries.json');
  console.log('Source: ' + file);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(() => process.exit(0));
    // Do not wait forever for keep-alive browser connections on shutdown.
    setTimeout(() => process.exit(1), 5000).unref();
  });
}
