// Minimal static preview server for dist/. Binds to 127.0.0.1 by default. Development use only.
// Usage: node scripts/preview.mjs [--port=4173] [--dir=dist] [--base=/]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const DIR = path.resolve(ROOT, args.dir || 'dist');
const PORT = Number(args.port || process.env.PORT || 4173);
const HOST = args.host || '127.0.0.1';
const BASE = (args.base || '/').replace(/\/?$/, '/');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };

export function createServer(dir = DIR, base = BASE) {
  return http.createServer((req, res) => {
    let p;
    try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end('Bad request'); return; }
    if (!p.startsWith(base)) { res.writeHead(404).end('Not found'); return; }
    p = '/' + p.slice(base.length);
    let file = path.join(dir, path.normalize(p));
    if (!file.startsWith(dir)) { res.writeHead(403).end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) {
      res.writeHead(404, { 'Content-Type': TYPES['.html'] });
      fs.createReadStream(path.join(dir, '404.html')).pipe(res); return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!fs.existsSync(DIR)) { console.error(`No ${DIR}. Run npm run build first.`); process.exit(1); }
  createServer().listen(PORT, HOST, () => console.log(`QIRIS preview: http://${HOST}:${PORT}${BASE}  (Ctrl+C to stop)`));
}
