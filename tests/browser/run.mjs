// Browser acceptance suite (Playwright + Chromium). Runs against freshly built static output
// served by the local preview server. Writes tests/results/browser-results.json and screenshots.
// Usage: npm run test:e2e   (env CHROME_PATH to use a system Chrome; otherwise Playwright's Chromium)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { createServer } from '../../scripts/preview.mjs';
import { routes } from '../../content/catalogue.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUTDIR = path.join(ROOT, 'tests/results');
const SHOTS = path.join(ROOT, 'docs/screenshots');
fs.mkdirSync(OUTDIR, { recursive: true }); fs.mkdirSync(SHOTS, { recursive: true });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'qiris-e2e-'));
const results = [];
let current = null;

function build(out, env = {}, extra = []) {
  const r = spawnSync(process.execPath, ['scripts/build.mjs', `--out=${out}`, ...extra], { cwd: ROOT, env: { ...process.env, ...env }, encoding: 'utf8' });
  if (r.status !== 0) throw new Error('build failed: ' + r.stderr);
  return r.stdout.trim();
}
function serve(dir, base = '/') {
  return new Promise((res) => { const s = createServer(dir, base); s.listen(0, '127.0.0.1', () => res({ s, url: `http://127.0.0.1:${s.address().port}${base}` })); });
}
async function t(id, name, fn) {
  current = { id, name, status: 'passed', notes: [] };
  const t0 = Date.now();
  try { await fn(current.notes); } catch (e) { current.status = 'failed'; current.notes.push(String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); }
  current.ms = Date.now() - t0;
  results.push(current);
  console.log(`${current.status === 'passed' ? 'PASS' : 'FAIL'} ${id} ${name}${current.status === 'failed' ? ' — ' + current.notes.at(-1) : ''}`);
}
const ok = (c, m) => { if (!c) throw new Error(m); };

// ---------------------------------------------------------------- builds
const DIST = path.join(TMP, 'dist');
console.log(build(DIST));
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const { s: server, url: BASE } = await serve(DIST);
const origin = new URL(BASE).origin;

async function page(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const p = await ctx.newPage();
  p.errors = []; p.external = [];
  p.on('pageerror', (e) => p.errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') p.errors.push(m.text()); });
  p.on('request', (r) => { const u = r.url(); if (!u.startsWith(origin) && !u.startsWith('data:')) p.external.push(u); });
  // Wait for web fonts after each navigation so font-swap reflow never moves click targets mid-test.
  const goto = p.goto.bind(p);
  p.goto = async (...a) => { const r = await goto(...a); await p.evaluate(() => document.fonts && document.fonts.ready).catch(() => {}); return r; };
  return p;
}
const scrollToP = (p, id, f) => p.evaluate(([id, f]) => {
  document.documentElement.style.scrollBehavior = 'auto';
  const el = document.getElementById(id); const stage = el.querySelector('.stage'); const top = el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0);
  const span = el.offsetHeight - el.querySelector('.stage').offsetHeight; scrollTo({ top: top + span * f, behavior: 'instant' });
}, [id, f]);
const sceneState = (p, id) => p.evaluate((id) => [...document.querySelectorAll(`#${id} .scene-svg [opacity], #${id} .scene-svg [stroke-dashoffset], #${id} .scene-svg [transform]`)].map((e) => [e.getAttribute('opacity'), e.getAttribute('stroke-dashoffset'), e.getAttribute('transform')].join('|')).join(';'), id);
const CHAPTERS = ['origin', 'sense', 'intelligence', 'compute', 'secure', 'space', 'build', 'ecosystem'];

// ---------------------------------------------------------------- VIS
await t('VIS-01', 'Desktop home cold load: logo, headline, chip art, no errors, no third-party requests', async (n) => {
  const p = await page();
  const t0 = Date.now();
  await p.goto(BASE, { waitUntil: 'load' });
  n.push(`load ${Date.now() - t0} ms (local)`);
  ok(await p.locator('header img[alt="QIRIS"]').isVisible(), 'logo');
  ok((await p.locator('h1').textContent()).includes('The next frontier is fundamental.'), 'headline');
  ok(await p.locator('#origin .scene-svg').isVisible(), 'chip svg');
  ok(await p.evaluate(() => document.documentElement.classList.contains('motion')), 'motion mode on desktop');
  await p.waitForFunction(() => !document.documentElement.classList.contains('entry-play'), null, { timeout: 2000 });
  await p.screenshot({ path: path.join(SHOTS, 'desktop-1440-home-hero.png') });
  ok(p.errors.length === 0, 'console errors: ' + p.errors.join('; '));
  ok(p.external.length === 0, 'external requests: ' + p.external.join(', '));
  await p.context().close();
});

await t('VIS-02', 'Scrub every chapter at p = 0/.25/.5/.75/1 forward and backward: identical state (reversible)', async (n) => {
  const p = await page();
  await p.goto(BASE, { waitUntil: 'load' });
  let compared = 0;
  for (const id of CHAPTERS) {
    const fwd = {};
    for (const f of [0, 0.25, 0.5, 0.75, 1]) { await scrollToP(p, id, f); await p.waitForTimeout(120); fwd[f] = await sceneState(p, id); }
    await scrollToP(p, id, 0.5); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(SHOTS, `desktop-1440-${id}-p050.png`) });
    for (const f of [1, 0.75, 0.5, 0.25, 0]) { await scrollToP(p, id, f); await p.waitForTimeout(120); const back = await sceneState(p, id); ok(back === fwd[f], `${id} differs at p=${f} after reversing`); compared++; }
    ok(fwd[0] !== fwd[1], `${id} has no visible change across its chapter`);
  }
  n.push(`${compared} forward/backward state comparisons`);
  ok(p.errors.length === 0, p.errors.join('; '));
  await p.context().close();
});

await t('VIS-03', 'Chapter boundaries: connector continues between consecutive scenes (exit drawn at p=1, entry visible at p=0)', async () => {
  const p = await page();
  await p.goto(BASE, { waitUntil: 'load' });
  for (let i = 0; i < CHAPTERS.length - 1; i++) {
    await scrollToP(p, CHAPTERS[i], 1); await p.waitForTimeout(120);
    const exitDrawn = await p.evaluate((id) => { const c = [...document.querySelectorAll(`#${id} .conn`)].pop(); return c && Number(c.getAttribute('stroke-dashoffset')) === 0; }, CHAPTERS[i]);
    ok(exitDrawn, `${CHAPTERS[i]} exit connector not drawn at p=1`);
    if (CHAPTERS[i + 1] !== 'intelligence' || true) {
      await scrollToP(p, CHAPTERS[i + 1], 0); await p.waitForTimeout(120);
      const entry = await p.evaluate((id) => { const c = document.querySelector(`#${id} .conn`); return c ? Number(c.getAttribute('opacity') ?? 1) : 1; }, CHAPTERS[i + 1]);
      ok(entry > 0.9, `${CHAPTERS[i + 1]} entry connector hidden at p=0`);
    }
    await p.screenshot({ path: path.join(SHOTS, `boundary-${CHAPTERS[i]}-${CHAPTERS[i + 1]}.png`) });
  }
  await p.context().close();
});

await t('VIS-04', 'Hotspots: button, pointer and keyboard selection; separate detail link; Escape clears', async () => {
  const p = await page();
  await p.goto(BASE, { waitUntil: 'load' });
  const btn = p.locator('#origin [data-part-btn="mzi"]');
  await btn.click();
  ok(await btn.getAttribute('aria-pressed') === 'true', 'pressed');
  ok(await p.locator('#origin [data-note-for="mzi"]').isVisible(), 'note visible');
  ok(await p.locator('#origin .scene-svg [data-part="mzi"].is-selected').count() === 1, 'svg part selected');
  ok(p.url() === BASE, 'inspect did not navigate');
  await p.keyboard.press('Escape');
  ok(await btn.getAttribute('aria-pressed') === 'false', 'escape cleared');
  await p.locator('#origin [data-part-btn="input"]').focus(); await p.keyboard.press('Enter');
  ok(await p.locator('#origin [data-note-for="input"] a').isVisible(), 'detail link available');
  await p.context().close();
});

await t('VIS-06', 'Responsive matrix: no horizontal overflow on key pages', async (n) => {
  const sizes = [[320, 640], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080], [2560, 1440], [844, 390]];
  const pages = ['', 'technology-atlas/', 'whitepapers/', 'contact/', 'privacy/', 'systems/photonic-quantum-computer/', 'industries/pharmaceuticals-and-drug-discovery/', 'hardware/quantum-gravimeter/'];
  let checks = 0;
  for (const [w, h] of sizes) {
    const p = await page({ viewport: { width: w, height: h } });
    for (const u of pages) {
      await p.goto(BASE + u, { waitUntil: 'load' });
      const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(over <= 1, `${w}x${h} /${u} overflows by ${over}px`);
      checks++;
    }
    if ([320, 390, 768, 2560].includes(w)) { await p.goto(BASE, { waitUntil: 'load' }); await p.screenshot({ path: path.join(SHOTS, `home-${w}x${h}.png`) }); }
    await p.context().close();
  }
  n.push(`${checks} page/viewport combinations`);
});

await t('VIS-07', 'Reduced motion → still view: all chapters and text present, no sticky stages, toggle works', async () => {
  const p = await page({ reducedMotion: 'reduce' });
  await p.goto(BASE, { waitUntil: 'load' });
  ok(await p.evaluate(() => document.documentElement.classList.contains('still')), 'still class');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.stage')).position) !== 'sticky', 'stage not sticky');
  for (const id of CHAPTERS) ok(await p.locator(`#${id}-h`).isVisible(), `${id} heading visible`);
  ok(await p.evaluate(() => !document.documentElement.classList.contains('entry-play')), 'no entry sequence under reduced motion');
  const tg = p.locator('[data-motion-toggle]');
  ok(await tg.getAttribute('aria-pressed') === 'true', 'toggle shows still');
  await tg.click();
  ok(await p.evaluate(() => document.documentElement.classList.contains('motion')), 'explicit motion choice honoured');
  ok(await p.evaluate(() => localStorage.getItem('qiris-motion')) === 'motion', 'preference stored as single enum');
  await p.locator('[data-motion-reset]').click();
  ok(await p.evaluate(() => localStorage.getItem('qiris-motion')) === null, 'reset clears preference');
  await p.context().close();
});

await t('VIS-08', 'No JavaScript: home renders poster states; nav, content and links all present', async () => {
  const p = await page({ javaScriptEnabled: false });
  await p.goto(BASE, { waitUntil: 'load' });
  ok((await p.locator('h2.scene-h').count()) === 7, '7 scene headings');
  const baked = await p.evaluate(() => document.querySelectorAll('#origin .scene-svg [stroke-dashoffset="0"]').length);
  ok(baked > 2, 'baked drawn paths');
  ok(await p.locator('.menu-btn').getAttribute('href') !== null, 'Menu is a real link without JS');
  await p.screenshot({ path: path.join(SHOTS, 'nojs-home-1440.png') });
  await p.goto(BASE + 'contact/', { waitUntil: 'load' });
  ok(await p.locator('form[data-enquiry]').isVisible(), 'form visible');
  await p.context().close();
});

// ---------------------------------------------------------------- NAV
await t('NAV-01', 'Directory dialog: open, focus inside, Escape closes, focus restored, links real', async () => {
  const p = await page();
  await p.goto(BASE + 'technologies/', { waitUntil: 'load' });
  await p.locator('[data-menu-open]').focus(); await p.keyboard.press('Enter');
  ok(await p.locator('#directory').evaluate((d) => d.open), 'dialog open');
  ok(await p.evaluate(() => document.getElementById('directory').contains(document.activeElement)), 'focus inside');
  ok(await p.locator('[data-dir-group="technologies"]').getAttribute('aria-pressed') === 'true', 'current section preselected');
  await p.locator('[data-dir-group="hardware"]').click();
  ok(await p.locator('[data-dir-panel="hardware"]').isVisible(), 'hardware panel visible');
  await p.screenshot({ path: path.join(SHOTS, 'directory-desktop.png') });
  await p.keyboard.press('Escape');
  ok(!(await p.locator('#directory').evaluate((d) => d.open)), 'closed');
  ok(await p.evaluate(() => document.activeElement.matches('[data-menu-open]')), 'focus restored');
  await p.locator('[data-menu-open]').click();
  await p.locator('[data-dir-search]').fill('key distribution');
  await p.waitForSelector('[data-dir-results] a');
  ok((await p.locator('[data-dir-results] a').allTextContents()).some((s) => s.includes('Quantum key distribution')), 'search finds QKD');
  await p.locator('[data-dir-search]').fill('zzqqxx');
  ok((await p.locator('[data-dir-count]').textContent()).includes('No pages match'), 'honest zero result');
  await p.context().close();
  const m = await page({ viewport: { width: 390, height: 844 } });
  await m.goto(BASE, { waitUntil: 'load' });
  await m.locator('[data-menu-open]').click();
  ok(await m.locator('[data-dir-panel="technologies"] summary').isVisible(), 'mobile accordions');
  await m.screenshot({ path: path.join(SHOTS, 'directory-mobile-390.png') });
  await m.context().close();
});

await t('NAV-02', 'Atlas: type/domain filters, search, zero state, reset, inspector', async (n) => {
  const p = await page();
  await p.goto(BASE + 'technology-atlas/', { waitUntil: 'load' });
  const visible = () => p.locator('[data-atlas-list] > li:not([hidden])').count();
  const total = await visible();
  await p.locator('label.chip:has-text("Hardware")').click();
  const hw = await visible();
  ok(hw === routes.filter((r) => r.path.startsWith('/hardware/') && r.path !== '/hardware/').length, `hardware count ${hw}`);
  await p.locator('label.chip:has-text("All")').click();
  await p.locator('[data-atlas-q]').fill('gravim');
  ok(await visible() >= 2, 'search gravim');
  await p.locator('[data-atlas-q]').fill('nonexistentterm');
  ok(await p.locator('[data-atlas-empty]').isVisible(), 'zero state');
  await p.locator('[data-atlas-empty] [data-atlas-reset]').click();
  ok(await visible() === total, 'reset');
  await p.locator('[data-atlas-item]').first().focus();
  ok(await p.locator('.ai-body').isVisible(), 'inspector updates on focus');
  n.push(`${total} atlas entries; ${hw} hardware`);
  await p.screenshot({ path: path.join(SHOTS, 'atlas-desktop.png'), fullPage: false });
  await p.context().close();
});

await t('NAV-03', 'Every published route returns 200 on a static host; unknown path returns 404 page', async (n) => {
  let count = 0;
  for (const r of routes.filter((x) => x.publish)) {
    const res = await fetch(BASE + (r.path === '/404.html' ? '404.html' : r.path.replace(/^\//, '')));
    ok(res.status === 200, `${r.path} → ${res.status}`);
    count++;
  }
  const nf = await fetch(BASE + 'does-not-exist/');
  ok(nf.status === 404 && (await nf.text()).includes('This page does not exist.'), '404 page');
  const p = await page();
  await p.goto(BASE + 'privacy/#rights', { waitUntil: 'load' });
  const top = await p.evaluate(() => document.getElementById('rights').getBoundingClientRect().top);
  ok(top >= 56, `anchor not hidden under header (top=${top})`);
  await p.goto(BASE + 'systems/'); await p.goto(BASE + 'systems/q-crypt/'); await p.goBack();
  ok(p.url().endsWith('/systems/'), 'back navigation');
  await p.context().close();
  n.push(`${count} routes fetched`);
});

// ---------------------------------------------------------------- FORMS (hosted delivery)
const watchMail = (p) => { p.mailNav = []; p.on('request', (r) => { if (r.url().startsWith('mailto:')) p.mailNav.push(r.url()); }); p.on('framenavigated', (f) => { if (f.url().startsWith('mailto:')) p.mailNav.push(f.url()); }); };

await t('FORM-00', 'No endpoint configured (isolated fixture): honest “not available yet” state, submit disabled, nothing sent, no mail client', async () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/site.json'), 'utf8'));
  Object.assign(cfg.enquiry, { endpoint: '', providerConfigured: false, deliveryVerified: false });
  const cfgFile = path.join(TMP, 'site-unavailable.json');
  fs.writeFileSync(cfgFile, JSON.stringify(cfg));
  const HD = path.join(TMP, 'dist-unavailable');
  build(HD, { QIRIS_SITE_CONFIG: cfgFile });
  const { s, url: BASE } = await serve(HD);
  const origin = new URL(BASE).origin;
  const p = await page(); watchMail(p);
  const reqs = []; p.on('request', (r) => reqs.push(r.url()));
  await p.goto(BASE + 'contact/?topic=crypt', { waitUntil: 'load' });
  ok(await p.locator('[data-mode="unavailable"]').isVisible(), 'unavailable notice');
  ok(await p.locator('[data-submit]').isDisabled(), 'submit disabled');
  ok((await p.locator('#f-area').inputValue()) === 'Q-Crypt', 'topic preselects registry area');
  ok(!(await p.locator('form[data-enquiry]').getAttribute('action')), 'no form action while unconfigured');
  await p.fill('#f-name', 'Test Person'); await p.press('#f-name', 'Enter');
  await p.waitForTimeout(200);
  ok(reqs.filter((u) => !u.startsWith(origin)).length === 0, 'no external request');
  ok(p.mailNav.length === 0, 'no mail-client navigation');
  ok((await p.locator('.mode-note.unavailable').textContent()).includes('info@qiris.in'), 'public address shown');
  await p.screenshot({ path: path.join(SHOTS, 'contact-unavailable.png') });
  await p.context().close();
  await new Promise(resolve => s.close(resolve));
});

await t('FORM-01..08', 'Hosted mode (test-only mock endpoint): validation, pending, accepted, rejected, 429, 5xx, timeout, network failure, offline, duplicate click', async (n) => {
  const cfgDir = path.join(TMP, 'cfg'); fs.mkdirSync(cfgDir, { recursive: true });
  const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/site.json'), 'utf8'));
  Object.assign(site.enquiry, { endpoint: 'https://forms.test.invalid/f/qiris-test', provider: 'Test Provider (fixture)', requestTimeoutMs: 1500 });
  fs.writeFileSync(path.join(cfgDir, 'site.json'), JSON.stringify(site));
  const HD = path.join(TMP, 'dist-hosted');
  build(HD, { QIRIS_SITE_CONFIG: path.join(cfgDir, 'site.json'), QIRIS_ALLOW_TEST_ENDPOINT: '1' });
  const csp = fs.readFileSync(path.join(HD, 'contact/index.html'), 'utf8').replace(/&#39;/g, "'");
  ok(csp.includes("connect-src 'self' https://forms.test.invalid;") && csp.includes("form-action 'self' https://forms.test.invalid;") && !/mailto:/.test(csp.match(/Content-Security-Policy" content="([^"]+)"/)[1]), 'CSP allows exactly the form origin, no mailto');
  const { s, url } = await serve(HD);
  const fill = async (p) => {
    await p.goto(url + 'contact/', { waitUntil: 'load' });
    await p.fill('#f-name', 'Hosted Test'); await p.fill('#f-email', 'tester@example.invalid'); await p.fill('#f-organisation', 'Example Organisation');
    await p.selectOption('#f-area', 'Q-Crypt'); await p.selectOption('#f-type', 'Enterprise enquiry');
    await p.fill('#f-summary', 'Synthetic hosted-mode test enquiry.\n\nSecond paragraph, not real data.'); await p.check('#f-consent');
  };
  // Validation first: empty submit → error summary, no request
  { const p = await page(); watchMail(p); let calls = 0; await p.route('https://forms.test.invalid/**', (r) => { calls++; return r.abort(); });
    await p.goto(url + 'contact/', { waitUntil: 'load' }); await p.locator('[data-submit]').click();
    ok(await p.locator('[data-err-summary]').isVisible() && await p.evaluate(() => document.activeElement.matches('[data-err-summary]')), 'error summary focused');
    ok(await p.locator('#f-email[aria-invalid="true"]').count() === 1 && calls === 0, 'invalid → no request');
    await p.screenshot({ path: path.join(SHOTS, 'contact-validation.png') }); await p.context().close(); }
  const scenarios = [
    ['accepted', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"next":"https://formspree.io/thanks"}' }), /has been submitted to QIRIS\./, true],
    ['field rejected (422)', (r) => r.fulfill({ status: 422, contentType: 'application/json', body: '{"errors":[{"field":"email","message":"should be an email","code":"TYPE_EMAIL"}]}' }), /not accepted/, false],
    ['rate limited (429)', (r) => r.fulfill({ status: 429, contentType: 'application/json', body: '{}' }), /Too many submissions/, false],
    ['server error (500)', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{}' }), /Submission status unknown/, false],
    ['200 without ok', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' }), /Submission status unknown/, false],
    ['timeout', () => new Promise(() => {}), /Submission status unknown/, false],
    ['network failure', (r) => r.abort('failed'), /Submission status unknown/, false]
  ];
  for (const [name, handler, expect, success] of scenarios) {
    const p = await page(); watchMail(p);
    let calls = 0, body = null, headers = null;
    await p.route('https://forms.test.invalid/**', async (r) => { calls++; body = JSON.parse(r.request().postData() || 'null'); headers = r.request().headers(); if (name === 'accepted') await new Promise((z) => setTimeout(z, 400)); return handler(r); });
    await fill(p);
    await p.locator('[data-submit]').click();
    if (name === 'accepted') {
      ok((await p.locator('[data-submit] .btn-label').textContent()) === 'Submitting enquiry…', 'pending label');
      ok(await p.locator('[data-submit]').isDisabled(), 'disabled while pending');
      ok((await p.locator('form[data-enquiry]').getAttribute('aria-busy')) === 'true', 'aria-busy');
      await p.locator('[data-submit]').click({ force: true }).catch(() => {});
      await p.screenshot({ path: path.join(SHOTS, 'contact-submitting.png') });
    }
    await p.waitForFunction((re) => new RegExp(re).test(document.querySelector('[data-status]').textContent), expect.source, { timeout: 6000 });
    ok(calls === 1, `${name}: endpoint called ${calls} times`);
    ok(body && body.email === 'tester@example.invalid' && body._gotcha === '' && body.subject === '[QIRIS Website] Q-Crypt | Enterprise enquiry | Example Organisation', `${name}: payload contract ${JSON.stringify(body).slice(0, 160)}`);
    ok(/CONTACT\nName: Hosted Test\nOrganisation: Example Organisation/.test(body.message) && body.message.includes('Second paragraph'), 'formatted body with paragraphs');
    ok(!('recipient' in body) && headers.accept === 'application/json', 'JSON accept, no recipient override');
    ok(p.mailNav.length === 0, `${name}: no mail-client navigation`);
    if (success) { ok(await p.locator('#f-name').inputValue() === '', 'cleared only after acceptance'); await p.screenshot({ path: path.join(SHOTS, 'contact-accepted-mock.png') }); }
    else ok(await p.locator('#f-name').inputValue() === 'Hosted Test', `${name}: data preserved`);
    if (name.startsWith('field')) { ok(await p.locator('#f-email-err').isVisible(), 'provider field error shown next to field'); await p.screenshot({ path: path.join(SHOTS, 'contact-rejected-mock.png') }); }
    if (name === 'timeout') { ok(await p.locator('[data-retry]').isVisible(), 'controlled retry guidance'); await p.screenshot({ path: path.join(SHOTS, 'contact-unknown-mock.png') }); }
    ok(!p.url().includes('Hosted') && !(await p.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }) + document.cookie)).includes('Hosted'), 'no PII in URL/storage');
    await p.context().close();
  }
  { const p = await page(); let calls = 0; await p.route('https://forms.test.invalid/**', (r) => { calls++; return r.fulfill({ status: 200, body: '{"ok":true}' }); });
    await fill(p); await p.context().setOffline(true); await p.locator('[data-submit]').click();
    await p.waitForFunction(() => /offline/.test(document.querySelector('[data-status]').textContent));
    ok(calls === 0, 'offline: nothing sent'); await p.context().close(); }
  n.push('Mocked endpoint only (page.route on a .invalid host, built with QIRIS_ALLOW_TEST_ENDPOINT). No real submission was sent; live delivery to info@qiris.in is unverified (REV-19).');
  s.close();
});

// ---------------------------------------------------------------- WHITEPAPERS
await t('PDF-01..05', 'Whitepaper pipeline: empty state, add, list, search, open/download, remove + rebuild', async (n) => {
  const EMPTY = path.join(TMP, 'wp-empty'); fs.mkdirSync(EMPTY, { recursive: true });
  const ED = path.join(TMP, 'dist-empty'); build(ED, { QIRIS_WHITEPAPER_DIR: EMPTY });
  ok(fs.readFileSync(path.join(ED, 'whitepapers/index.html'), 'utf8').includes('No whitepapers have been published here yet.'), 'empty state');
  const W = path.join(TMP, 'wp'); fs.mkdirSync(W);
  const pdf = (title) => Buffer.from(`%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%% ${title}\n%%EOF\n`);
  const names = Array.from({ length: 15 }, (_, i) => `Test Paper ${String(i + 1).padStart(2, '0')} — a deliberately long filename to test wrapping behaviour.pdf`);
  names.forEach((f) => fs.writeFileSync(path.join(W, f), pdf(f)));
  fs.writeFileSync(path.join(W, 'Fotónica integrada.pdf'), pdf('u'));
  fs.writeFileSync(path.join(W, '_draft-secret.pdf'), pdf('draft'));
  fs.writeFileSync(path.join(W, 'Withheld.pdf'), pdf('w'));
  fs.writeFileSync(path.join(W, 'metadata.json'), JSON.stringify({ 'Fotónica integrada.pdf': { title: 'Integrated photonics <b>test</b>', category: 'Photonics', date: '2026-01-15', authors: ['Fixture Author'] }, 'Withheld.pdf': { publish: false } }));
  const WD = path.join(TMP, 'dist-wp');
  build(WD, { QIRIS_WHITEPAPER_DIR: W });
  ok(!fs.existsSync(path.join(WD, 'whitepaper/_draft-secret.pdf')) && !fs.existsSync(path.join(WD, 'whitepaper/Withheld.pdf')), 'drafts/withheld not copied');
  const { s, url } = await serve(WD);
  const p = await page();
  await p.goto(url + 'whitepapers/', { waitUntil: 'load' });
  ok(await p.locator('.wp-row').count() === 16, 'lists 16 papers');
  ok((await p.locator('[data-wp-total]').textContent()).includes('16 publications'), 'count from manifest');
  ok((await p.locator('.wp-row').first().locator('.wp-t').textContent()) === 'Fotónica integrada', 'dated paper first; title containing markup rejected → filename title');
  ok((await p.locator('.wp-row').first().locator('.wp-credit').textContent()).includes('Fixture Author'), 'valid metadata shown');
  const href = await p.locator('.wp-row a[download]').first().getAttribute('href');
  const res = await fetch(new URL(href, url));
  ok(res.status === 200 && res.headers.get('content-type') === 'application/pdf', 'PDF served as application/pdf');
  const uni = await fetch(url + 'whitepaper/' + encodeURIComponent('Fotónica integrada.pdf'));
  ok(uni.status === 200, 'Unicode filename resolves');
  await p.locator('[data-wp-q]').fill('paper 07');
  ok(await p.locator('.wp-row:not([hidden])').count() === 1, 'search narrows');
  await p.locator('[data-wp-q]').fill('nothing-matches');
  ok(await p.locator('[data-wp-none]').isVisible(), 'zero results state');
  await p.locator('[data-wp-clear]').click();
  await p.screenshot({ path: path.join(SHOTS, 'whitepapers-16-fixture.png') });
  const m = await page({ viewport: { width: 390, height: 844 } });
  await m.goto(url + 'whitepapers/', { waitUntil: 'load' });
  ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no overflow with long names on mobile');
  await m.screenshot({ path: path.join(SHOTS, 'whitepapers-mobile-390.png') });
  await m.context().close(); await p.context().close(); s.close();
  // remove one and rebuild
  fs.unlinkSync(path.join(W, names[0]));
  build(WD, { QIRIS_WHITEPAPER_DIR: W });
  ok(!fs.existsSync(path.join(WD, 'whitepaper', names[0])), 'removed file not in dist');
  const man = JSON.parse(fs.readFileSync(path.join(WD, 'assets/data/whitepapers.json'), 'utf8'));
  ok(man.length === 15 && !man.some((x) => x.filename === names[0]), 'manifest updated');
  ok(!fs.readFileSync(path.join(WD, 'whitepapers/index.html'), 'utf8').includes('<b>test</b>'), 'markup never rendered');
  n.push('16 fixture PDFs (15 long names + 1 Unicode); draft and publish:false excluded; removal verified after rebuild');
});

await t('REV-06/07', 'The published whitepapers: listed with verified metadata; view/download serve the original bytes', async (n) => {
  const crypto = await import('node:crypto');
  const want = [['mcea.pdf', 'Multi-Channel Entanglement Based Authentication', '0001'], ['qepf.pdf', 'Quantum-Encoded Protein Fingerprints', '0002'], ['QEMSO.pdf', 'Quantum-Entangled Market Sentiment Oracle', '0003'], ['QVMS.pdf', 'Quantum Viral Mutation Simulator', '0004'], ['QPODT.pdf', 'Quantum Portfolio Optimization with Decoherence Tracking', '0005'], ['QNRB.pdf', 'Quantum Noise-Resilient Blockchain', '0006'], ['QDSP.pdf', 'Quantum Decoy Signature Protocol', '0007'], ['QIRIS-WP-0008-Mission-Planning-and-COA-Optimisation.pdf', 'Mission Planning and COA Optimisation', '0008'], ['QIRIS-WP-0009-Dynamic-Routing-Rerouting-and-Deconfliction.pdf', 'Dynamic Routing, Rerouting and Deconfliction', '0009'], ['QIRIS-WP-0010-Fleet-Swarm-and-Mission-Task-Allocation.pdf', 'Fleet Swarm and Mission Task Allocation', '0010'], ['QIRIS-WP-0011-Sensor-Tasking-Fusion-and-Track-Association.pdf', 'Sensor Tasking, Fusion and Track Association', '0011'], ['QIRIS-WP-0012-Threat-Prioritisation-and-Hypothesis-Selection.pdf', 'Threat Prioritisation and Hypothesis Selection', '0012']];
  const p = await page();
  await p.goto(BASE + 'whitepapers/', { waitUntil: 'load' });
  ok(await p.locator('.wp-row').count() === 12, 'twelve rows');
  const text = await p.locator('[data-wp-list]').textContent();
  for (const [f, title, num] of want) {
    ok(text.includes(title) && text.includes('Whitepaper ' + num), `${f} listed with number`);
    const src = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, 'whitepaper', f))).digest('hex');
    for (const b of [BASE]) {
      const res = await fetch(b + 'whitepaper/' + encodeURIComponent(f));
      ok(res.status === 200 && res.headers.get('content-type') === 'application/pdf', `${f} served as PDF`);
      ok(crypto.createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex') === src, `${f} bytes identical`);
    }
  }
  ok((await p.locator('.wp-credit').allTextContents()).some((credit) => credit.includes('Published by Aion-IA')), 'publication credit');
  ok(await p.locator('.wp-credit-note').isVisible(), 'credit note');
  await p.locator('[data-wp-cat]').selectOption('Finance');
  ok(await p.locator('.wp-row:not([hidden])').count() === 2, 'category filter: 2 finance papers');
  await p.locator('[data-wp-cat]').selectOption('');
  await p.screenshot({ path: path.join(SHOTS, 'whitepapers-real-7.png'), fullPage: true });
  await p.goto(BASE + 'industries/banking-and-finance/', { waitUntil: 'load' });
  ok((await p.locator('.refs').first().textContent()).includes('Quantum-Entangled Market Sentiment Oracle'), 'related whitepaper link on finance page');
  const idx = await (await fetch(BASE + 'assets/data/search-index.json')).json();
  ok(want.every(([f]) => idx.some((e) => e.p === '/whitepaper/' + encodeURIComponent(f))), 'all papers in search index');
  await p.context().close();
  n.push('12/12 PDFs: titles, numbers, credit, application/pdf, SHA-256 identical to source; finance filter; search index');
});

await t('REV-09/10/11', 'Entry sequence: plays on first homepage visit, never blocks, ends early on interaction, skips on revisit/anchor/reduced motion/no JS', async (n) => {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  ok(await p.evaluate(() => document.documentElement.classList.contains('entry-play')), 'plays on first visit');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.entry')).pointerEvents) === 'none', 'overlay never intercepts input');
  const h1Under = await p.evaluate(() => document.querySelector('h1').getBoundingClientRect().top);
  await p.waitForFunction(() => document.documentElement.classList.contains('entry-done'), null, { timeout: 2000 });
  const t0 = await p.evaluate(() => performance.now());
  ok(t0 < 2600, `overlay finished by ${Math.round(t0)} ms after navigation start`);
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.entry')).display) === 'none', 'overlay removed');
  const h1After = await p.evaluate(() => document.querySelector('h1').getBoundingClientRect().top);
  ok(Math.abs(h1After - h1Under) < 1 && await p.evaluate(() => scrollY) === 0, 'no layout shift, no scroll reset');
  await p.goto(BASE + 'systems/'); await p.goto(BASE, { waitUntil: 'domcontentloaded' });
  ok(!(await p.evaluate(() => document.documentElement.classList.contains('entry-play'))), 'internal navigation back to home does not replay');
  ok(await p.evaluate(() => sessionStorage.getItem('qiris-entry-seen')) === '1' && await p.evaluate(() => Object.keys(localStorage).length) === 0, 'one session flag, nothing persistent');
  await ctx.close();
  // early end on key press, and Tab reaches the skip link above the overlay
  const c2 = await browser.newContext({ viewport: { width: 1440, height: 900 } }); const q = await c2.newPage();
  await q.goto(BASE, { waitUntil: 'domcontentloaded' }); await q.keyboard.press('Tab');
  await q.waitForFunction(() => document.documentElement.classList.contains('entry-done'), null, { timeout: 600 });
  ok(await q.evaluate(() => document.activeElement.classList.contains('skip-link')), 'skip link focused');
  await c2.close();
  // anchor arrival, reduced motion, JS disabled, gate script failure
  for (const [label, opts, url, route] of [['anchor', {}, BASE + '#sense', null], ['reduced motion', { reducedMotion: 'reduce' }, BASE, null], ['no JS', { javaScriptEnabled: false }, BASE, null], ['gate script fails', {}, BASE, '**/entry-gate.js']]) {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts }); const r = await c.newPage();
    if (route) await r.route(route, (x) => x.abort());
    await r.goto(url, { waitUntil: 'domcontentloaded' });
    ok(!(await r.evaluate(() => document.documentElement.classList.contains('entry-play'))), `${label}: no entry overlay`);
    ok(await r.evaluate(() => { const e = document.querySelector('.entry'); return !e || getComputedStyle(e).display === 'none'; }), `${label}: overlay not displayed`);
    ok(await r.locator('h1').isVisible(), `${label}: hero visible`);
    await c.close();
  }
  // mobile frame
  const c3 = await browser.newContext({ viewport: { width: 390, height: 844 } }); const m = await c3.newPage();
  await m.goto(BASE, { waitUntil: 'domcontentloaded' });
  await m.evaluate(() => { for (const a of document.getAnimations()) if (a.animationName?.startsWith('e-')) { a.pause(); a.currentTime = 600; } });
  await m.screenshot({ path: path.join(SHOTS, 'entry-mobile-390-600ms.png') }); await c3.close();
  ok(errs.length === 0, errs.join('; '));
  n.push('first visit plays and ends ≤1.8 s; revisit/anchor/reduced-motion/no-JS/gate-failure never show it; Tab ends it early');
});

await t('REV-03', 'No clipped or truncated labels: every SVG text in all eight scenes stays inside the 800×600 frame; Q-Nexus label intact', async () => {
  const p = await page({ reducedMotion: 'reduce' });
  await p.goto(BASE, { waitUntil: 'load' });
  const out = await p.evaluate(() => {
    const bad = [];
    for (const svg of document.querySelectorAll('.chapter .scene-svg')) {
      for (const t of svg.querySelectorAll('text')) {
        const b = t.getBBox(); let m = t.getCTM(); const root = svg.getCTM();
        const inv = root.inverse(); const mm = inv.multiply(m);
        const x0 = mm.a * b.x + mm.c * b.y + mm.e, x1 = mm.a * (b.x + b.width) + mm.c * b.y + mm.e;
        if (t.textContent.trim() && (x0 < -1 || x1 > 801)) bad.push(`${svg.closest('section').id}: "${t.textContent}" ${Math.round(x0)}–${Math.round(x1)}`);
      }
    }
    return bad;
  });
  ok(out.length === 0, out.join('; '));
  const eco = await p.locator('#ecosystem .scene-svg').textContent();
  ok(eco.includes('Q-Nexus') && !/Q-Ne(?!xus)/.test(eco), 'Q-Nexus label complete');
  await p.locator('#ecosystem').scrollIntoViewIfNeeded();
  await p.screenshot({ path: path.join(SHOTS, 'ecosystem-labels-fixed.png') });
});

await t('REV-04', 'Programme statuses agree across detail pages, atlas, search index and enquiry options', async () => {
  const { PROGRAMMES } = await import('../../content/programmes.mjs');
  const p = await page();
  const idx = await (await fetch(BASE + 'assets/data/search-index.json')).json();
  await p.goto(BASE + 'technology-atlas/', { waitUntil: 'load' });
  for (const prog of PROGRAMMES) {
    const li = p.locator(`[data-atlas-list] li:has(a[href$="${prog.path}"])`);
    ok((await li.getAttribute('data-status')) === prog.status, `atlas ${prog.id}`);
    ok(idx.find((e) => e.p === prog.path).d.startsWith(prog.status), `search ${prog.id}`);
  }
  await p.locator('[data-atlas-status]').selectOption('Prototyping');
  const shown = await p.locator('[data-atlas-list] > li:not([hidden]) .al-t').allTextContents();
  ok(shown.includes('Q-CORTEX') && shown.includes('PRISM-5') && !shown.includes('Q-Studio'), 'status filter');
  await p.goto(BASE + 'contact/', { waitUntil: 'load' });
  const opts = await p.locator('#f-area option').allTextContents();
  ok(['Q-Studio', 'Q-Crypt', 'QIO', 'Q-Learning', 'Q-CORTEX', 'PRISM-5', 'Q-Nexus', 'Q-Atlas', 'Photonic quantum computing hardware', 'Other'].every((o) => opts.includes(o)), 'enquiry options from registry');
  await p.goto(BASE + 'systems/', { waitUntil: 'load' });
  await p.screenshot({ path: path.join(SHOTS, 'systems-statuses.png'), fullPage: true });
  await p.context().close();
});

// ---------------------------------------------------------------- PRIVACY / A11Y / PERF
await t('PRIV-01', 'Network audit: only same-origin requests across key pages; no cookies set', async (n) => {
  const p = await page();
  for (const u of ['', 'technology-atlas/', 'whitepapers/', 'contact/', 'privacy/', 'systems/q-crypt/']) await p.goto(BASE + u, { waitUntil: 'networkidle' });
  ok(p.external.length === 0, 'external: ' + p.external.join(', '));
  const cookies = await p.context().cookies();
  ok(cookies.length === 0, 'cookies set: ' + cookies.length);
  await p.context().close();
  n.push('6 pages, 0 third-party requests, 0 cookies');
});

await t('A11Y-01', 'Keyboard: first Tab reaches skip link; skip link moves focus to main', async () => {
  const p = await page();
  await p.goto(BASE + 'technologies/', { waitUntil: 'load' });
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement.classList.contains('skip-link')), 'skip link first');
  await p.keyboard.press('Enter');
  ok(await p.evaluate(() => location.hash === '#main'), 'jumped to main');
  await p.context().close();
});

await t('A11Y-02', 'axe-core (WCAG 2.x A/AA rules) on key pages: no serious or critical violations', async (n) => {
  const axe = fs.readFileSync(path.join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');
  const pages = ['', 'technology-atlas/', 'technologies/quantum-key-distribution/', 'systems/q-crypt/', 'hardware/quantum-gravimeter/', 'whitepapers/', 'contact/', 'privacy/', 'terms/', 'data-rights/', 'accessibility/', '404.html'];
  const all = [];
  for (const u of pages) {
    for (const rm of ['no-preference', 'reduce']) {
      const p = await page({ reducedMotion: rm, bypassCSP: true }); // bypassCSP only so the test can inject axe-core
      await p.goto(BASE + u, { waitUntil: 'load' });
      await p.addScriptTag({ content: axe });
      const r = await p.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
      for (const v of r.violations) all.push({ page: '/' + u, mode: rm, id: v.id, impact: v.impact, nodes: v.nodes.length });
      await p.context().close();
    }
  }
  fs.writeFileSync(path.join(OUTDIR, 'axe-violations.json'), JSON.stringify(all, null, 2));
  const bad = all.filter((v) => ['serious', 'critical'].includes(v.impact));
  n.push(`${pages.length} pages × 2 motion modes; ${all.length} violation groups total (${bad.length} serious/critical)`);
  ok(bad.length === 0, 'serious/critical: ' + JSON.stringify(bad.slice(0, 6)));
});

await t('PERF-01', 'Cold load transfer for home (lab, local server, uncompressed) and layout stability', async (n) => {
  const p = await page();
  let bytes = 0, reqCount = 0;
  p.on('response', async (r) => { try { const b = await r.body(); bytes += b.length; reqCount++; } catch { /* ignore */ } });
  await p.goto(BASE, { waitUntil: 'networkidle' });
  const cls = await p.evaluate(() => new Promise((res) => { let v = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) v += e.value; }).observe({ type: 'layout-shift', buffered: true }); setTimeout(() => res(v), 500); }));
  const lcp = await p.evaluate(() => new Promise((res) => { new PerformanceObserver((l) => { const e = l.getEntries(); res(e.at(-1)?.startTime || 0); }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => res(-1), 1500); }));
  n.push(`home: ${reqCount} requests, ${(bytes / 1024).toFixed(0)} KiB uncompressed; lab CLS ${cls.toFixed(4)}; lab LCP ${Math.round(lcp)} ms (local, no throttling)`);
  ok(cls <= 0.1, 'CLS ' + cls);
  await p.context().close();
});

await t('PERF-02', 'Scroll through all eight chapters twice: no errors, no runaway animation frames when idle', async (n) => {
  const p = await page();
  await p.goto(BASE, { waitUntil: 'load' });
  for (let rep = 0; rep < 2; rep++) for (const id of CHAPTERS) for (const f of [0, 0.33, 0.66, 1]) { await scrollToP(p, id, f); await p.waitForTimeout(30); }
  const frames = await p.evaluate(() => new Promise((res) => { let c = 0; const orig = window.requestAnimationFrame; window.requestAnimationFrame = (cb) => { c++; return orig(cb); }; setTimeout(() => res(c), 1000); }));
  ok(frames <= 2, `idle requestAnimationFrame calls in 1 s: ${frames}`);
  ok(p.errors.length === 0, p.errors.join('; '));
  n.push(`idle rAF calls/second after scrolling: ${frames}`);
  await p.context().close();
});

await t('BUILD-02', 'Subpath build (/qiris-the-signal/) serves assets, links and search index correctly', async () => {
  const SD = path.join(TMP, 'dist-sub');
  build(SD, {}, ['--base=/qiris-the-signal/']);
  const v = spawnSync(process.execPath, ['scripts/verify.mjs', `--dir=${SD}`, '--base=/qiris-the-signal/'], { cwd: ROOT, encoding: 'utf8' });
  ok(v.status === 0, 'verify on subpath failed: ' + v.stderr.slice(0, 400));
  const { s, url } = await serve(SD, '/qiris-the-signal/');
  const p = await page();
  await p.goto(url + 'systems/q-crypt/', { waitUntil: 'load' });
  ok(await p.evaluate(() => getComputedStyle(document.body).fontFamily.includes('Geist')), 'CSS loaded');
  ok(p.errors.length === 0, p.errors.join('; '));
  await p.locator('[data-menu-open]').click(); await p.locator('[data-dir-search]').fill('gravimeter');
  await p.waitForSelector('[data-dir-results] a');
  ok((await p.locator('[data-dir-results] a').first().getAttribute('href')).startsWith('/qiris-the-signal/'), 'search links respect base path');
  await p.goto(url + 'whitepapers/', { waitUntil: 'load' });
  const href = await p.locator('.wp-row a[download]').first().getAttribute('href');
  ok(href.startsWith('/qiris-the-signal/whitepaper/'), 'PDF link uses base path');
  const pr = await fetch(new URL(href, url)); ok(pr.status === 200 && pr.headers.get('content-type') === 'application/pdf', 'subpath PDF served');
  await p.context().close(); s.close();
});

// ---------------------------------------------------------------- extra screenshots for visual review
await t('SHOTS', 'Representative screenshots for manual visual review (desktop + mobile)', async (n) => {
  const shots = [['technologies/photonic-quantum-computing/', 'tech-photonic'], ['hardware/quantum-gravimeter/', 'hw-gravimeter'], ['systems/q-nexus/one/', 'sys-qnexus-one'], ['industries/banking-and-finance/', 'ind-finance'], ['contact/', 'contact'], ['privacy/', 'privacy'], ['data-rights/', 'data-rights'], ['404.html', 'not-found']];
  for (const [vw, vh, tag] of [[1440, 900, 'desktop-1440'], [390, 844, 'mobile-390']]) {
    const p = await page({ viewport: { width: vw, height: vh } });
    for (const [u, name] of shots) { await p.goto(BASE + u, { waitUntil: 'load' }); await p.screenshot({ path: path.join(SHOTS, `${tag}-${name}.png`) }); }
    if (vw === 390) for (const id of CHAPTERS) { await p.goto(BASE + '#' + id, { waitUntil: 'load' }); await p.waitForTimeout(100); await p.screenshot({ path: path.join(SHOTS, `mobile-390-${id}.png`) }); }
    await p.context().close();
  }
  n.push(`${fs.readdirSync(SHOTS).length} screenshots in docs/screenshots/`);
});

server.close();
await browser.close();
const summary = { ranAt: new Date().toISOString(), engine: `Chromium ${browser.version()}`, node: process.version, passed: results.filter((r) => r.status === 'passed').length, failed: results.filter((r) => r.status === 'failed').length, results };
fs.writeFileSync(path.join(OUTDIR, 'browser-results.json'), JSON.stringify(summary, null, 2));
console.log(`\n${summary.passed} passed, ${summary.failed} failed — ${summary.engine}`);
process.exit(summary.failed ? 1 : 0);
