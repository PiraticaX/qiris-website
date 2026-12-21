// QIRIS static build. Node built-ins only. Output: dist/ (pure static files, no runtime server).
// Usage: node scripts/build.mjs [--base=/repo/] [--site-url=https://example.org] [--out=dist]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { routes } from '../content/catalogue.mjs';
import { buildScenes } from '../src/scenes/home-scenes.mjs';
import { createRenderer } from '../src/templates/render.mjs';
import { buildWhitepaperManifest } from './build-whitepapers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
// Test hooks: alternative config / whitepaper sources (used only by the automated test suite)
const site = JSON.parse(fs.readFileSync(process.env.QIRIS_SITE_CONFIG || path.join(ROOT, 'config/site.json'), 'utf8'));
const legal = JSON.parse(fs.readFileSync(process.env.QIRIS_LEGAL_CONFIG || path.join(ROOT, 'config/legal-review.json'), 'utf8'));
const WP_DIR = process.env.QIRIS_WHITEPAPER_DIR || path.join(ROOT, 'whitepaper');
const WRITE_REGISTERS = !process.env.QIRIS_SITE_CONFIG && !process.env.QIRIS_WHITEPAPER_DIR && !args.out;
if (args.base) site.basePath = args.base.endsWith('/') ? args.base : args.base + '/';
if (args['site-url']) site.siteUrl = args['site-url'];
if (process.env.QIRIS_BASE_PATH) site.basePath = process.env.QIRIS_BASE_PATH;
const OUT = path.resolve(ROOT, args.out || 'dist');
const t0 = Date.now();

// ---------------------------------------------------------------- release guards
// Enquiries are submitted in place to a hosted HTTPS endpoint (Formspree or owner serverless endpoint).
// Preview builds may have no endpoint (the form shows an honest "not available yet" state).
// Production builds (--production or release.production) refuse anything incomplete.
const PRODUCTION = 'production' in args ? args.production !== 'false' : !!site.release.production;
const errors = [];
const warnings = [];
const eq = site.enquiry || {};
if (eq.deliveryMode !== 'hosted') errors.push(`enquiry.deliveryMode must be "hosted" (got "${eq.deliveryMode}"). The mail-client (mailto) mode has been removed.`);
if (eq.endpoint) {
  let u = null; try { u = new URL(eq.endpoint); } catch { /* invalid */ }
  if (!u || u.protocol !== 'https:') errors.push('enquiry.endpoint must be a valid https:// URL');
  else {
    const testHost = /(^|\.)(invalid|test|example|localhost)$/.test(u.hostname) || /^(127\.|0\.0\.0\.0|\[?::1)/.test(u.hostname);
    if (testHost && !process.env.QIRIS_ALLOW_TEST_ENDPOINT) errors.push(`enquiry.endpoint host "${u.hostname}" is a test/placeholder host and can never be published`);
    if (/REPLACE|YOUR_FORM_ID|<|>/.test(eq.endpoint)) errors.push('enquiry.endpoint still contains a placeholder');
    if ((eq.provider || '').toLowerCase() === 'formspree' && !testHost && !/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]{6,32}$/.test(eq.endpoint)) errors.push('Formspree endpoint must look like https://formspree.io/f/<form-id>');
    if (u && (u.username || u.password || /key=|token=|secret=/i.test(u.search))) errors.push('enquiry.endpoint must not contain credentials or tokens');
  }
}
if (!eq.provider) errors.push('enquiry.provider must name the form-delivery provider (used in the privacy notice)');
if (!eq.noticeVersion) errors.push('enquiry.noticeVersion is required');
if (PRODUCTION) {
  if (!eq.endpoint) errors.push('PRODUCTION: enquiry.endpoint is empty — configure the approved provider endpoint');
  for (const k of ['providerConfigured', 'privacyReviewed', 'retentionReviewed']) if (eq[k] !== true) errors.push(`PRODUCTION: enquiry.${k} must be true (owner/legal confirmation)`);
  if (!legal.enquiryNotice.approved) errors.push('PRODUCTION: the enquiry notice is not approved in config/legal-review.json');
  if (eq.deliveryVerified !== true) warnings.push('PRODUCTION: live delivery to info@qiris.in has not been verified (enquiry.deliveryVerified=false)');
}
if (errors.length) { errors.forEach((e) => console.error('BUILD ERROR: ' + e)); process.exit(1); }
warnings.forEach((w) => console.warn('BUILD WARNING: ' + w));

// ---------------------------------------------------------------- helpers
const hash = (buf, n = 10) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, n);
const write = (rel, data) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); return f; };
const copy = (src, rel) => { const f = path.join(OUT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.copyFileSync(src, f); };
const listFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => d.name).sort();

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- whitepapers
const wp = buildWhitepaperManifest(WP_DIR, { warn: (m) => console.warn('whitepapers: ' + m) });
wp.errors.forEach((e) => console.warn('whitepapers ERROR: ' + e));
for (const f of wp.files) copy(f.src, path.join('whitepaper', f.dest));

// ---------------------------------------------------------------- CSS + JS (fingerprinted)
const cssOrder = ['tokens.css', 'base.css', 'layout.css', 'pages.css', 'print.css'];
const css = cssOrder.map((f) => `/* ${f} */\n` + fs.readFileSync(path.join(ROOT, 'src/styles', f), 'utf8')).join('\n');
const cssName = `assets/css/site.${hash(css)}.css`;
write(cssName, css);
const jsDir = path.join(ROOT, 'src/scripts');
const jsFiles = listFiles(jsDir).filter((f) => f.endsWith('.js'));
const jsBundleHash = hash(jsFiles.map((f) => fs.readFileSync(path.join(jsDir, f))).join('\n'));
for (const f of jsFiles) copy(path.join(jsDir, f), `assets/js/${jsBundleHash}/${f}`);
const assets = { css: '/' + cssName, js: `/assets/js/${jsBundleHash}/main.js`, entryGate: `/assets/js/${jsBundleHash}/entry-gate.js` };

// ---------------------------------------------------------------- static assets (allowlist)
for (const f of listFiles(path.join(ROOT, 'assets/brand'))) copy(path.join(ROOT, 'assets/brand', f), `assets/brand/${f}`);
for (const f of listFiles(path.join(ROOT, 'assets/fonts'))) copy(path.join(ROOT, 'assets/fonts', f), `assets/fonts/${f}`);

// ---------------------------------------------------------------- render pages
const byPath = new Map(routes.map((r) => [r.path, r]));
const scenes = buildScenes();
const rev = hash(css + jsBundleHash + JSON.stringify(routes) + JSON.stringify(wp.papers) + JSON.stringify(scenes.map((s) => s.svg)), 12);
const year = site.copyrightYear === 'build' ? new Date().getUTCFullYear() : site.copyrightYear;
const R = createRenderer({ site, legal, routes, byPath, assets, whitepapers: wp.papers, scenes, rev, year });

const published = routes.filter((r) => r.publish);
for (const r of published) {
  const html = R.render(r);
  if (/\{\{[^}]+\}\}/.test(html)) { console.error(`Unresolved token in ${r.path}`); process.exit(1); }
  write(r.path === '/404.html' ? '404.html' : path.join(r.path, 'index.html'), html);
}

// ---------------------------------------------------------------- data files
write('assets/data/whitepapers.json', JSON.stringify(wp.papers.map(({ relatedRoutes, ...p }) => p), null, 2));
write('assets/data/search-index.json', JSON.stringify([
  ...published.filter((r) => r.path !== '/404.html').map((r) => ({ p: r.path, t: r.title, d: r.programme ? `${r.status} · ${r.description}` : r.description, k: (r.title + ' ' + r.nav + ' ' + r.description + ' ' + (r.programme ? r.status : '')).toLowerCase() })),
  ...wp.papers.map((w) => ({ p: w.href, t: w.title, d: `Whitepaper${w.paperNumber ? ' ' + w.paperNumber : ''} (PDF)${w.publisher ? ' · ' + w.publisher : ''}${w.date ? ' · ' + w.date : ''}`, k: [w.title, w.filename, w.category, w.publisher, (w.authors || []).join(' '), 'whitepaper pdf'].filter(Boolean).join(' ').toLowerCase() }))
]));
write('assets/data/build.json', JSON.stringify({ revision: rev, builtAt: new Date().toISOString(), routes: published.length, whitepapers: wp.papers.length, basePath: site.basePath, deliveryMode: eq.deliveryMode, enquiryEndpointConfigured: !!eq.endpoint, enquiryDeliveryVerified: !!eq.deliveryVerified, production: PRODUCTION, legalReviewStatus: legal.legalReviewStatus, indexing: site.release.indexing }, null, 2));

// ---------------------------------------------------------------- robots, sitemap, host config
const indexable = published.filter((r) => r.index && r.path !== '/404.html');
if (site.release.indexing) {
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${R.abs('/sitemap.xml')}\n`);
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((r) => `  <url><loc>${R.abs(r.path)}</loc></url>`).join('\n')}\n</urlset>\n`);
} else {
  write('robots.txt', `# Pre-launch build: indexing disabled (config/site.json release.indexing=false).\n# robots.txt is not access control.\nUser-agent: *\nDisallow: /\n`);
}
write('.nojekyll', '');
// CNAME only for a root (custom-domain) build; a repository-subpath preview must not claim the domain.
if (site.customDomain && site.basePath === '/' && !args.out?.includes('subpath') && !process.env.QIRIS_NO_CNAME) write('CNAME', site.customDomain + '\n');
// Cloudflare Pages / Netlify style headers (ignored by GitHub Pages; see docs/DEPLOYMENT.md)
write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), accelerometer=(), gyroscope=(), magnetometer=(), payment=(), usb=()\n  Cross-Origin-Opener-Policy: same-origin\n/assets/css/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/js/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/assets/data/*\n  Cache-Control: no-cache\n/whitepaper/*\n  Cache-Control: public, max-age=3600, must-revalidate\n  Content-Type: application/pdf\n/*.html\n  Cache-Control: no-cache\n`);

// ---------------------------------------------------------------- registers (source side)
if (WRITE_REGISTERS) {
fs.writeFileSync(path.join(ROOT, 'config/routes.json'), JSON.stringify(routes.map(({ id, path: p, parent, section, title, status, template, publish, index, ctaTopic }) => ({ id, path: p, parent, section, title, status, template, publish, index, ctaTopic })), null, 2) + '\n');
const reg = ['# Route register', '', `Generated by \`npm run build\`. ${routes.length} routes in the catalogue; ${published.length} published; ${indexable.length} indexable once \`release.indexing\` is enabled.`, '', '| # | Path | Title | Template | Status | Indexable |', '|---|---|---|---|---|---|',
  ...routes.map((r, i) => `| ${i + 1} | \`${r.path}\` | ${r.title} | ${r.template} | ${r.status} | ${r.index && r.path !== '/404.html' ? 'yes' : 'no'} |`)].join('\n');
fs.writeFileSync(path.join(ROOT, 'docs/ROUTE_REGISTER.md'), reg + '\n');
}

console.log(`Built ${published.length} routes, ${wp.papers.length} whitepaper(s), revision ${rev}, base ${site.basePath} → ${path.relative(ROOT, OUT)}/ in ${Date.now() - t0} ms`);
