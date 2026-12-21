import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { normalise, validate, buildSubject, buildPayload, interpretResponse, FIXED_SUBJECT, TOPIC_MAP, AREAS } from '../../src/scripts/enquiry-core.js';
import { PROGRAMMES } from '../../content/programmes.mjs';
import { fadeAt, parseFade, drawAt, parseDraw, tfAt, parseTf } from '../../src/scripts/scene-engine.js';
import { esc } from '../../src/templates/render.mjs';
import { routes } from '../../content/catalogue.mjs';
import { TOPICS, PROJECT_AREAS } from '../../content/schema.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const good = { name: 'Ada Lovelace', email: 'Ada@Example.org', organisation: 'Independent researcher', role: '', country: 'India', phone: '', area: 'Quantum sensing', engagement: 'Research collaboration', timeline: 'Exploratory', summary: 'We would like to discuss gravimetry research collaboration.', consent: true };

test('enquiry validation accepts a valid enquiry, Unicode names and an optional phone', () => {
  assert.deepEqual(validate(normalise(good)), {});
  assert.deepEqual(validate(normalise({ ...good, name: 'Ñandú Śrīnivāsan', phone: '+91 80 1234 5678' })), {});
  assert.equal(normalise(good).email, 'ada@example.org');
});

test('enquiry validation rejects missing acknowledgement, bad email/phone, short summary, HTML and unknown enums', () => {
  const e = validate(normalise({ ...good, consent: false, email: 'nope', phone: 'call me', summary: 'short', area: 'Weapons', engagement: '' }));
  for (const k of ['consent', 'email', 'phone', 'summary', 'area', 'engagement']) assert.ok(e[k], k);
  assert.ok(validate(normalise({ ...good, summary: 'Hello <script>alert(1)</script> world, this is long enough' })).summary);
});

test('subject: controlled labels, bounded organisation, no CR/LF (header injection)', () => {
  const v = normalise({ ...good, area: 'Q-Crypt', engagement: 'Enterprise enquiry', organisation: 'Acme\r\nBcc: evil@example.com' });
  const subj = buildSubject(v);
  assert.equal(subj, '[QIRIS Website] Q-Crypt | Enterprise enquiry | Acme Bcc: evil@example.com');
  assert.ok(!/[\r\n]/.test(subj));
  const long = buildSubject(normalise({ ...good, organisation: 'x'.repeat(140) }));
  assert.ok(long.length <= 160 && long.endsWith('…'));
});

test('payload: Reply-To via `email`, honeypot, readable body without undefined values', () => {
  const p = buildPayload(normalise(good), { noticeVersion: 'notice-test', source: 'https://qiris.in/contact/' });
  assert.equal(p.email, 'ada@example.org');
  assert.equal(p._gotcha, '');
  assert.ok(!('phone' in p) && !('role' in p), 'empty optional fields omitted');
  assert.match(p.message, /^New project enquiry submitted via qiris\.in/);
  assert.match(p.message, /PROJECT\nArea: Quantum sensing\nEngagement: Research collaboration/);
  assert.match(p.message, /Privacy notice version: notice-test/);
  assert.ok(!/undefined|null/.test(JSON.stringify(p)));
  assert.equal(buildPayload(normalise(good), { subjectMode: 'fixed' }).subject, FIXED_SUBJECT);
  assert.ok(!('recipient' in p) && !('_replyto' in p) && !('to' in p), 'browser cannot choose the recipient');
});

test('response contract: success only on explicit acceptance; Formspree errors, 429 and unknowns', () => {
  assert.equal(interpretResponse(200, { ok: true }).state, 'accepted');
  assert.equal(interpretResponse(202, { ok: true, reference: 'R-1' }).reference, 'R-1');
  assert.equal(interpretResponse(200, null).state, 'unknown');
  assert.equal(interpretResponse(200, { ok: false }).state, 'unknown');
  const rej = interpretResponse(422, { errors: [{ field: 'email', message: 'should be an email', code: 'TYPE_EMAIL' }, { message: 'Form not found' }] });
  assert.equal(rej.state, 'rejected'); assert.equal(rej.fields.email, 'should be an email'); assert.equal(rej.message, 'Form not found');
  assert.equal(interpretResponse(429, {}).state, 'rate-limited');
  assert.equal(interpretResponse(500, { ok: true }).state, 'unknown');
});

test('enquiry areas come from the programme registry', () => {
  assert.deepEqual(TOPIC_MAP, TOPICS);
  assert.deepEqual(AREAS, PROJECT_AREAS);
  for (const p of PROGRAMMES.filter((x) => x.id !== 'photonic-hardware')) assert.ok(AREAS.includes(p.name), p.name);
  assert.ok(AREAS.includes('Photonic quantum computing hardware') && AREAS.includes('Other'));
});

test('programme registry: owner-confirmed statuses applied to every programme route', () => {
  const want = { 'q-studio': 'Live', qio: 'In organisational use', 'q-crypt': 'In organisational use', 'q-nexus': 'Research stage', 'q-atlas': 'Research stage', 'q-learning': 'Live · In ongoing development', 'q-cortex': 'Prototyping', 'prism-5': 'Prototyping', 'photonic-hardware': 'Planned · Development to commence soon' };
  for (const [id, status] of Object.entries(want)) assert.equal(PROGRAMMES.find((p) => p.id === id).status, status, id);
  for (const r of routes.filter((x) => x.programme)) assert.equal(r.status, PROGRAMMES.find((p) => p.id === r.programme).status, r.path);
  assert.equal(routes.find((r) => r.path === '/systems/q-crypt/migrate-validate/').status, 'In organisational use');
  assert.equal(routes.find((r) => r.path === '/hardware/photonic-processors/').status, 'Planned · Development to commence soon');
});

test('scene engine is deterministic and reversible', () => {
  const f = parseFade('0.2 0.4 0.6 0.8');
  assert.equal(fadeAt(f, 0), 0); assert.equal(fadeAt(f, 0.5), 1); assert.equal(fadeAt(f, 1), 0);
  assert.equal(fadeAt(f, 0.3), fadeAt(f, 0.3));
  const d = parseDraw('0.1 0.3');
  assert.equal(drawAt(d, 0), 1); assert.equal(drawAt(d, 0.2), 0.5); assert.equal(drawAt(d, 0.9), 0);
  const t = parseTf('0:1,0,0,1,0,0;1:2,0,0,2,10,10');
  assert.deepEqual(tfAt(t, 0), [1, 0, 0, 1, 0, 0]); assert.deepEqual(tfAt(t, 1), [2, 0, 0, 2, 10, 10]);
  assert.deepEqual(tfAt(t, 0.5), [1.5, 0, 0, 1.5, 5, 5]);
});

test('HTML escaping', () => {
  assert.equal(esc(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
});

test('route catalogue: 110 unique routes with valid parents, related links and topics', () => {
  assert.equal(routes.length, 110);
  const paths = new Set(routes.map((r) => r.path));
  assert.equal(paths.size, 110);
  for (const r of routes) {
    if (r.parent) assert.ok(paths.has(r.parent), `${r.path} parent`);
    r.related.forEach((p) => assert.ok(paths.has(p), `${r.path} → ${p}`));
  }
});

function buildWith(mutate, env = {}, extraArgs = []) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'qiris-cfg-'));
  const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/site.json'), 'utf8'));
  mutate(site);
  fs.writeFileSync(path.join(d, 'site.json'), JSON.stringify(site));
  return spawnSync(process.execPath, ['scripts/build.mjs', `--out=${path.join(d, 'out')}`, ...extraArgs], { cwd: ROOT, env: { ...process.env, QIRIS_SITE_CONFIG: path.join(d, 'site.json'), ...env }, encoding: 'utf8' });
}

test('release guards: insecure, placeholder, test-host and non-Formspree-shaped endpoints are rejected', () => {
  let r = buildWith((s) => { s.enquiry.endpoint = 'http://formspree.io/f/abc123'; });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /valid https/);
  r = buildWith((s) => { s.enquiry.endpoint = 'https://formspree.io/f/REPLACE_WITH_REAL_FORM_ID'; });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /placeholder|Formspree endpoint/);
  r = buildWith((s) => { s.enquiry.endpoint = 'https://forms.test.invalid/f/x'; });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /test\/placeholder host/);
  r = buildWith((s) => { s.enquiry.endpoint = 'https://formspree.io/contact'; });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /formspree\.io\/f\//);
  r = buildWith((s) => { s.enquiry.deliveryMode = 'mailto'; });
  assert.notEqual(r.status, 0); assert.match(r.stderr, /mailto\) mode has been removed/);
});

test('release guards: preview build without endpoint is allowed; production build is blocked until configured and reviewed', () => {
  const unconfigured = (s) => Object.assign(s.enquiry, { endpoint: '', providerConfigured: false, deliveryVerified: false });
  assert.equal(buildWith(unconfigured).status, 0);
  const r = buildWith(unconfigured, {}, ['--production']);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /PRODUCTION: enquiry\.endpoint is empty/);
  assert.match(r.stderr, /providerConfigured must be true/);
  const ok = buildWith((s) => { s.enquiry.endpoint = 'https://formspree.io/f/xyzabc12'; });
  assert.equal(ok.status, 0, ok.stderr);
});
