import { readFile, readdir, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, '.preview');
const port = Number(process.env.PORT ?? 3000);
const clients = new Set();
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.pdf': 'application/pdf',
};
let timer;
let stopped = false;
let revision = 0;

async function rebuild() {
  try {
    await build(root, { drafts: true });
    revision++;
    console.log('Preview rebuilt.');
    for (const client of clients) client.write('data: ' + revision + '\n\n');
  } catch (error) {
    console.error('Preview build failed:', error.message);
  }
}

async function fingerprint() {
  const entries = [];
  for (const directory of ['content', 'static']) {
    for (const entry of await readdir(join(root, directory), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || entry.name === '.DS_Store') continue;
      const path = join(entry.parentPath, entry.name);
      const info = await stat(path).catch(error => {
        if (error.code !== 'ENOENT') throw error;
        return null;
      });
      if (info) entries.push([path, info.mtimeMs, info.ctimeMs, info.size]);
    }
  }
  return JSON.stringify(entries.sort(([left], [right]) => left.localeCompare(right)));
}

async function poll(previous) {
  try {
    const current = await fingerprint();
    if (current !== previous) await rebuild();
    previous = current;
  } catch (error) {
    console.error('Could not check source files:', error.message);
  } finally {
    if (!stopped) timer = setTimeout(poll, 450, previous);
  }
}

function injectReload(html, currentRevision) {
  const script = '<script>new EventSource("/__dev/events").onmessage = ({data}) => { if (Number(data) !== '
    + currentRevision + ') location.reload(); };</script>';
  return html.replace('</body>', script + '</body>');
}

const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  let url;
  let pathname;
  try {
    url = new URL(request.url, 'http://localhost');
    pathname = decodeURIComponent(url.pathname);
  } catch {
    response.writeHead(400).end('Invalid URL.');
    return;
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  if (pathname === '/__dev/events' && request.method === 'GET') {
    response.writeHead(200, { 'Content-Type': 'text/event-stream' });
    response.write('data: ' + revision + '\n\n');
    clients.add(response);
    response.on('close', () => clients.delete(response));
    return;
  }

  const requestedRevision = revision;
  try {
    let path = resolve(output, '.' + pathname);
    if (path !== output && !path.startsWith(output + sep)) throw new Error('Outside preview');
    if ((await stat(path)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        response.writeHead(308, { Location: '/' + url.pathname.replace(/^\/+/, '') + '/' + url.search }).end();
        return;
      }
      path = join(path, 'index.html');
    }
    const actualPath = await realpath(path);
    if (!actualPath.startsWith(await realpath(output) + sep)) throw new Error('Outside preview');
    const body = await readFile(actualPath);
    const extension = extname(path).toLowerCase();
    response.writeHead(200, { 'Content-Type': types[extension] ?? 'application/octet-stream' });
    if (request.method === 'HEAD') response.end();
    else response.end(extension === '.html' ? injectReload(body.toString(), requestedRevision) : body);
  } catch {
    const page = await readFile(join(output, '404.html'), 'utf8').catch(() => '');
    response.writeHead(page ? 404 : 503, { 'Content-Type': 'text/html; charset=utf-8' });
    if (request.method === 'HEAD') response.end();
    else response.end(page ? injectReload(page, requestedRevision)
      : '<p>Preview is unavailable. Check the build error in your terminal.</p>');
  }
});

server.on('error', error => {
  console.error('Could not start dev server:', error.message);
  stopped = true;
  clearTimeout(timer);
  process.exitCode = 1;
});
const initial = await fingerprint();
await rebuild();
server.listen(port, '127.0.0.1', () => {
  console.log('Dev preview with drafts: http://127.0.0.1:' + server.address().port + '/');
  void poll(initial);
});
