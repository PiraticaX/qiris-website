// Verifies a built dist/: routes, metadata, links, assets, privacy/secret leakage, legal readiness.
// Exit code 1 on any failure. Legal readiness is REPORTED separately and never fails a local build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { routes } from '../content/catalogue.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const DIST = path.resolve(ROOT, args.dir || 'dist');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/site.json'), 'utf8'));
const legal = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/legal-review.json'), 'utf8'));
const BASE = (args.base || site.basePath).replace(/\/?$/, '/');
const fails = [];
const warns = [];
const fail = (m) => fails.push(m);

if (!fs.existsSync(DIST)) { console.error('dist/ missing — run npm run build'); process.exit(1); }

// 1. Catalogue integrity
const paths = routes.map((r) => r.path), ids = routes.map((r) => r.id);
if (routes.length !== 110) fail(`Route catalogue has ${routes.length} routes, expected 110`);
const dup = (arr) => arr.filter((v, i) => arr.indexOf(v) !== i);
if (dup(paths).length) fail('Duplicate paths: ' + dup(paths).join(', '));
if (dup(ids).length) fail('Duplicate ids: ' + dup(ids).join(', '));
for (const r of routes) {
  if (r.parent && !paths.includes(r.parent)) fail(`${r.path}: parent ${r.parent} not in catalogue`);
  for (const rel of r.related) if (!paths.includes(rel)) fail(`${r.path}: related ${rel} not in catalogue`);
  if (r.sections.length === 0 && ['technology', 'system', 'hardware', 'industry', 'research'].includes(r.template)) fail(`${r.path}: detail page without body sections`);
}

// 2. Walk dist
const all = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else all.push(f); } })(DIST);
const rel = (f) => '/' + path.relative(DIST, f).split(path.sep).join('/');
const htmlFiles = all.filter((f) => f.endsWith('.html'));
const published = routes.filter((r) => r.publish);
for (const r of published) {
  const f = r.path === '/404.html' ? path.join(DIST, '404.html') : path.join(DIST, r.path, 'index.html');
  if (!fs.existsSync(f)) fail(`Missing output for ${r.path}`);
}
if (htmlFiles.length !== published.length) fail(`dist has ${htmlFiles.length} HTML files; ${published.length} routes published`);

// 3. Forbidden files in dist
for (const f of all) {
  const r = rel(f);
  if (/\.(md|mjs|map|env|pem|key|log|psd|zip)$/i.test(r) || /\/(node_modules|tests?|config|docs|content|scripts)\//.test(r)) fail(`Private/source file leaked into dist: ${r}`);
  if (/\/whitepaper\/_draft-/i.test(r)) fail(`Draft whitepaper leaked: ${r}`);
}

// 4. Per-page checks
const SECRET = [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, /AKIA[0-9A-Z]{16}/, /sk_live_[0-9a-zA-Z]{8,}/, /xox[baprs]-[0-9a-zA-Z-]{10,}/, /ghp_[0-9A-Za-z]{30,}/, /api[_-]?key["']?\s*[:=]\s*["'][^"']{12,}/i, /smtp[^\n]{0,40}password/i];
const BANNED = [/lorem ipsum/i, /coming soon/i, /game-changing/i, /revolutionary/i, /\{\{[^}]*\}\}/, /DPIIT[- ]recogni[sz]ed\b(?! has)/i, /certified compliant/i, /100% production ready/i];
const fileExists = (urlPath) => {
  let p = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!p.startsWith(BASE)) return false;
  p = '/' + p.slice(BASE.length);
  const f = path.join(DIST, p);
  if (p.endsWith('/')) return fs.existsSync(path.join(f, 'index.html'));
  return fs.existsSync(f) && fs.statSync(f).isFile();
};
const idsCache = new Map();
const idsOf = (urlPath) => {
  if (!idsCache.has(urlPath)) {
    let p = '/' + decodeURIComponent(urlPath).slice(BASE.length);
    const f = p.endsWith('/') ? path.join(DIST, p, 'index.html') : path.join(DIST, p);
    const html = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    idsCache.set(urlPath, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsCache.get(urlPath);
};
let linkCount = 0;
for (const f of htmlFiles) {
  const html = fs.readFileSync(f, 'utf8');
  const r = rel(f);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(`${r}: ${h1} <h1> elements`);
  if (!/<title>[^<]{3,}<\/title>/.test(html)) fail(`${r}: missing title`);
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) fail(`${r}: missing description`);
  if (!r.endsWith('404.html') && !/<link rel="canonical" href="https:\/\//.test(html)) fail(`${r}: missing canonical`);
  if (!/<html lang="en"/.test(html)) fail(`${r}: missing lang`);
  if (!/<img src="[^"]*qiris-logo-horizontal-560\.png" alt="QIRIS"/.test(html)) fail(`${r}: header logo missing or wrong alt`);
  if (!/Content-Security-Policy/.test(html)) fail(`${r}: missing CSP meta`);
  for (const re of SECRET) if (re.test(html)) fail(`${r}: secret-like pattern ${re}`);
  for (const re of BANNED) if (re.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, ''))) fail(`${r}: banned phrase ${re}`);
  if (/<(script|link)[^>]+(src|href)="https?:\/\/(?!qiris\.in)/i.test(html.replace(/<link rel="canonical"[^>]*>/, ''))) fail(`${r}: external script/style resource`);
  if (/<iframe/i.test(html)) fail(`${r}: iframe present`);
  // links
  for (const m of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    const u = m[2].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|data:)/.test(u)) {
      if (/^http:/.test(u)) fail(`${r}: insecure http link ${u}`);
      if (/^mailto:/.test(u) && !u.startsWith('mailto:' + site.email)) fail(`${r}: mailto to unexpected address ${u}`);
      continue;
    }
    linkCount++;
    if (u.startsWith('#')) { if (u.length > 1 && !idsOf(r.endsWith('index.html') ? BASE + r.slice(1, -10) : BASE + r.slice(1)).has(u.slice(1))) fail(`${r}: broken in-page anchor ${u}`); continue; }
    if (!u.startsWith('/')) { fail(`${r}: relative or unknown link ${u}`); continue; }
    if (!fileExists(u)) { fail(`${r}: broken link ${u}`); continue; }
    if (u.includes('#')) { const [p, h] = u.split('#'); if (p.endsWith('/') && !idsOf(p).has(h)) fail(`${r}: broken anchor ${u}`); }
  }
}

// 5. Whitepapers manifest ↔ files
const man = JSON.parse(fs.readFileSync(path.join(DIST, 'assets/data/whitepapers.json'), 'utf8'));
for (const p of man) if (!fileExists(BASE + p.href.replace(/^\//, ''))) fail(`Whitepaper ${p.filename} listed but file missing`);
const pdfs = all.filter((f) => f.toLowerCase().endsWith('.pdf'));
if (pdfs.length !== man.length) fail(`dist contains ${pdfs.length} PDFs but manifest lists ${man.length}`);

// 6. CSS external imports
for (const f of all.filter((x) => x.endsWith('.css'))) if (/url\(\s*["']?https?:|@import/i.test(fs.readFileSync(f, 'utf8'))) fail(`${rel(f)}: external CSS resource`);

// 7. JS safety: no eval/new Function/innerHTML assignment
for (const f of all.filter((x) => x.endsWith('.js'))) {
  const js = fs.readFileSync(f, 'utf8');
  if (/\beval\s*\(|new Function\s*\(|\.innerHTML\s*=|insertAdjacentHTML|document\.write/.test(js)) fail(`${rel(f)}: unsafe DOM/code API`);
  if (/https?:\/\/(?!www\.w3\.org|qiris\.in)/.test(js)) warns.push(`${rel(f)}: contains an absolute URL (check it is not a network call)`);
}

// 8. Config sanity
if (site.enquiry.deliveryMode !== 'hosted') fail('Unknown contact delivery mode');
// The enquiry form must never submit to a mail client
for (const f of htmlFiles) { const h = fs.readFileSync(f, 'utf8'); if (/<form[^>]*data-enquiry[^>]*action="mailto:/i.test(h)) fail(`${rel(f)}: enquiry form posts to mailto`); }
for (const f of all.filter((x) => x.endsWith('.js'))) if (/mailto:/.test(fs.readFileSync(f, 'utf8')) && /enquiry/.test(f)) fail(`${rel(f)}: enquiry script references mailto`);
// Programme status consistency: every page belonging to a programme shows the registry status
const { PROGRAMMES } = await import('../content/programmes.mjs');
for (const r of routes.filter((x) => x.programme && x.publish)) {
  const p = PROGRAMMES.find((x) => x.id === r.programme);
  const html = fs.readFileSync(path.join(DIST, r.path, 'index.html'), 'utf8');
  if (!html.includes(`<span class="mono">Status</span> ${p.status.replace('&', '&amp;')}`)) fail(`${r.path}: status line does not show "${p.status}"`);
}
// Visible "Q-Ne" not followed by "xus" (truncated Q-Nexus) must not appear in text content
for (const f of htmlFiles) { const txt = fs.readFileSync(f, 'utf8').replace(/<[^>]+>/g, ' '); if (/Q-Ne(?!xus)/.test(txt)) fail(`${rel(f)}: truncated "Q-Ne" in visible text`); }

// Report
console.log(`Checked ${htmlFiles.length} pages, ${linkCount} internal links/resources, ${man.length} whitepaper(s), ${all.length} files.`);
warns.forEach((w) => console.warn('WARN ' + w));
console.log('\nLaunch readiness (informational, not a build failure):');
const ready = [
  ['Legal review status', legal.legalReviewStatus],
  ['Privacy Policy approved', legal.privacyPolicy.approved], ['Terms approved', legal.terms.approved],
  ['Retention policy approved', legal.retentionPolicyApproved], ['Enquiry notice approved', legal.enquiryNotice.approved],
  ['Legal entity name verified', site.legalNameVerified], ['Canonical host verified', site.canonicalHostVerified],
  ['Search indexing enabled', site.release.indexing], ['Contact delivery mode', site.enquiry.deliveryMode], ['Enquiry endpoint configured', !!site.enquiry.endpoint], ['Provider configured / privacy / retention reviewed', `${site.enquiry.providerConfigured} / ${site.enquiry.privacyReviewed} / ${site.enquiry.retentionReviewed}`], ['Live inbox delivery verified', site.enquiry.deliveryVerified]
];
for (const [k, v] of ready) console.log(`  ${k}: ${v}`);
if (fails.length) { console.error(`\n${fails.length} FAILURE(S):`); fails.slice(0, 200).forEach((f) => console.error(' - ' + f)); process.exit(1); }
console.log('\nverify: PASS');
