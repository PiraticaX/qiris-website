import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildWhitepaperManifest, slugify, titleFromFilename, sortPapers, validateMeta } from '../../scripts/build-whitepapers.mjs';

const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'qiris-wp-'));
const quiet = { warn: () => {}, hash: true };

test('empty or missing folder gives an empty manifest', () => {
  const d = tmp();
  assert.deepEqual(buildWhitepaperManifest(d, quiet).papers, []);
  assert.deepEqual(buildWhitepaperManifest(path.join(d, 'nope'), quiet).papers, []);
});

test('valid PDFs with spaces, Unicode and mixed-case extensions are listed and encoded', () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'Quantum Safe Migration.pdf'), PDF);
  fs.writeFileSync(path.join(d, 'Fotónica_integrada.PDF'), PDF);
  const { papers, errors } = buildWhitepaperManifest(d, quiet);
  assert.equal(errors.length, 0);
  assert.equal(papers.length, 2);
  const a = papers.find((p) => p.filename.startsWith('Quantum'));
  assert.equal(a.href, '/whitepaper/Quantum%20Safe%20Migration.pdf');
  assert.equal(a.title, 'Quantum Safe Migration');
  assert.equal(a.titleSource, 'filename');
  assert.equal(a.sizeBytes, PDF.length);
  assert.match(a.sha256, /^[0-9a-f]{64}$/);
  const b = papers.find((p) => p.filename.startsWith('Fot'));
  assert.equal(b.href, '/whitepaper/' + encodeURIComponent('Fotónica_integrada.PDF'));
  assert.equal(b.date, null, 'no fabricated date');
  assert.deepEqual(b.authors, []);
});

test('drafts, publish:false, hidden files, non-PDF content, symlinks and subfolders are excluded', () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, '_draft-internal.pdf'), PDF);
  fs.writeFileSync(path.join(d, '.hidden.pdf'), PDF);
  fs.writeFileSync(path.join(d, 'Private.pdf'), PDF);
  fs.writeFileSync(path.join(d, 'fake.pdf'), '<html>not a pdf</html>');
  fs.writeFileSync(path.join(d, 'notes.txt'), 'x');
  fs.mkdirSync(path.join(d, 'sub')); fs.writeFileSync(path.join(d, 'sub', 'nested.pdf'), PDF);
  fs.writeFileSync(path.join(d, 'real.pdf'), PDF);
  fs.symlinkSync(path.join(d, 'real.pdf'), path.join(d, 'link.pdf'));
  fs.writeFileSync(path.join(d, 'metadata.json'), JSON.stringify({ 'Private.pdf': { publish: false } }));
  const { papers, errors, files } = buildWhitepaperManifest(d, quiet);
  assert.deepEqual(papers.map((p) => p.filename), ['real.pdf']);
  assert.deepEqual(files.map((f) => f.dest), ['real.pdf'], 'only publishable files are copied');
  assert.ok(errors.some((e) => e.includes('fake.pdf')));
});

test('oversized files and case collisions are rejected with actionable errors', () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'big.pdf'), Buffer.concat([PDF, Buffer.alloc(2048)]));
  const r1 = buildWhitepaperManifest(d, { ...quiet, maxBytes: 1024 });
  assert.equal(r1.papers.length, 0);
  assert.match(r1.errors[0], /exceeds/);
  const d2 = tmp();
  fs.writeFileSync(path.join(d2, 'a-b.pdf'), PDF);
  fs.writeFileSync(path.join(d2, 'a b.pdf'), PDF);
  const r2 = buildWhitepaperManifest(d2, quiet);
  assert.equal(r2.papers.length, 1);
  assert.ok(r2.errors.some((e) => /collision/i.test(e)));
});

test('metadata is validated: markup, bad dates, unknown categories and non-HTTPS DOIs are dropped', () => {
  const warns = [];
  const m = validateMeta('x.pdf', { title: '<script>alert(1)</script>', date: '2026-13-40', category: 'Astrology', doi: 'http://example.com', authors: ['A. Author'], abstract: 'Plain abstract.', surprise: 1 }, (w) => warns.push(w));
  assert.equal(m.title, undefined);
  assert.equal(m.date, undefined);
  assert.equal(m.category, undefined);
  assert.equal(m.doi, undefined);
  assert.deepEqual(m.authors, ['A. Author']);
  assert.equal(m.abstract, 'Plain abstract.');
  assert.ok(warns.some((w) => w.includes('unknown metadata field')));
  const ok = validateMeta('x.pdf', { date: '2026-05-01', category: 'Cryptography', doi: 'https://doi.org/10.1000/xyz123' }, () => {});
  assert.deepEqual(ok, { date: '2026-05-01', category: 'Cryptography', doi: 'https://doi.org/10.1000/xyz123' });
});

test('invalid metadata.json does not break the build', () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'a.pdf'), PDF);
  fs.writeFileSync(path.join(d, 'metadata.json'), '{ not json');
  const r = buildWhitepaperManifest(d, quiet);
  assert.equal(r.papers.length, 1);
  assert.ok(r.errors.some((e) => e.includes('metadata.json')));
});

test('sorting: dated papers newest first, undated after, alphabetical tie-break', () => {
  const s = sortPapers([{ title: 'b', date: null }, { title: 'a', date: null }, { title: 'z', date: '2025-01-01' }, { title: 'y', date: '2026-01-01' }]);
  assert.deepEqual(s.map((p) => p.title), ['y', 'z', 'a', 'b']);
});

test('slug and title helpers', () => {
  assert.equal(slugify('Fotónica Integrada.pdf'), 'fotonica-integrada');
  assert.equal(titleFromFilename('Quantum_Safe-Migration.pdf'), 'Quantum Safe Migration');
});

test('truncated PDFs (no %%EOF) are reported and excluded; page counts are detected and metadata mismatches warned', () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'cut.pdf'), Buffer.from('%PDF-1.4\n1 0 obj<</Type /Page>>endobj\n'));
  fs.writeFileSync(path.join(d, 'ok.pdf'), Buffer.from('%PDF-1.4\n1 0 obj<</Type /Pages /Count 2>>endobj 2 0 obj<</Type /Page>>endobj 3 0 obj<</Type/Page>>endobj\n%%EOF\n'));
  fs.writeFileSync(path.join(d, 'metadata.json'), JSON.stringify({ 'ok.pdf': { title: 'OK', pages: 5, publisher: 'Aion-IA', paperNumber: '0001' } }));
  const warns = [];
  const r = buildWhitepaperManifest(d, { warn: (m) => warns.push(m) });
  assert.deepEqual(r.papers.map((p) => p.filename), ['ok.pdf']);
  assert.ok(r.errors.some((e) => e.includes('cut.pdf') && /EOF/.test(e)));
  assert.equal(r.papers[0].pages, 2, 'file count wins over metadata');
  assert.ok(warns.some((m) => /says 5 pages but the file has 2/.test(m)));
  assert.equal(r.papers[0].publisher, 'Aion-IA'); assert.equal(r.papers[0].paperNumber, '0001');
});

test('files without metadata are listed with a filename title and flagged for owner review', () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, 'New Paper.pdf'), PDF);
  const warns = [];
  const r = buildWhitepaperManifest(d, { warn: (m) => warns.push(m) });
  assert.equal(r.papers[0].title, 'New Paper'); assert.equal(r.papers[0].metadataReview, true); assert.equal(r.papers[0].abstract, null);
  assert.ok(warns.some((m) => /no metadata entry/.test(m)));
});

test('the published whitepapers are present, byte-identical in the manifest hash, with verified metadata', async () => {
  const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../whitepaper');
  const r = buildWhitepaperManifest(dir, { warn: () => {} });
  const want = { 'mcea.pdf': ['0001', '2025-05-04', 9, 'Aion-IA'], 'qepf.pdf': ['0002', '2025-06-01', 9, 'Aion-IA'], 'QEMSO.pdf': ['0003', '2025-08-10', 7, 'Aion-IA'], 'QVMS.pdf': ['0004', '2025-08-20', 9, 'Aion-IA'], 'QPODT.pdf': ['0005', '2025-09-15', 7, 'Aion-IA'], 'QNRB.pdf': ['0006', '2025-09-30', 11, 'Aion-IA'], 'QDSP.pdf': ['0007', '2025-09-30', 12, 'Aion-IA'], 'QIRIS-WP-0008-Mission-Planning-and-COA-Optimisation.pdf': ['0008', '2026-12-22', 13, 'QIRIS'], 'QIRIS-WP-0009-Dynamic-Routing-Rerouting-and-Deconfliction.pdf': ['0009', '2026-12-22', 13, 'QIRIS'], 'QIRIS-WP-0010-Fleet-Swarm-and-Mission-Task-Allocation.pdf': ['0010', '2026-12-22', 12, 'QIRIS'], 'QIRIS-WP-0011-Sensor-Tasking-Fusion-and-Track-Association.pdf': ['0011', '2026-12-22', 11, 'QIRIS'], 'QIRIS-WP-0012-Threat-Prioritisation-and-Hypothesis-Selection.pdf': ['0012', '2026-12-22', 12, 'QIRIS'] };
  assert.equal(r.errors.length, 0, r.errors.join('; '));
  for (const [f, [n, date, pages]] of Object.entries(want)) {
    const p = r.papers.find((x) => x.filename === f);
    assert.ok(p, f); assert.equal(p.paperNumber, n); assert.equal(p.date, date); assert.equal(p.pages, pages, f + ' pages'); assert.equal(p.publisher, want[f][3]);
    const crypto = await import('node:crypto');
    assert.equal(p.sha256, crypto.createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex'));
  }
});
