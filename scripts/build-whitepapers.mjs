// Whitepaper manifest builder.
// Scans ONLY regular, top-level *.pdf files in whitepaper/ (no symlinks, no subdirectories),
// validates the PDF signature and size, merges optional metadata.json, and returns a
// deterministic manifest. Copying into dist is done by build.mjs from this manifest only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const ALLOWED_CATEGORIES = ['Quantum computing', 'Photonics', 'Cryptography', 'Communication', 'Sensing', 'Space', 'Applied computing', 'Finance', 'Life sciences', 'Engineering', 'Research methods', 'Company'];
const META_FIELDS = new Set(['publish', 'title', 'authors', 'date', 'version', 'category', 'abstract', 'doi', 'relatedRoutes', 'publisher', 'paperNumber', 'pages']);
const LIMITS = { title: 200, author: 120, authors: 20, version: 40, abstract: 1500, publisher: 120 };

export function slugify(name) {
  return name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\.pdf$/i, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'paper';
}
export function titleFromFilename(name) {
  return name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}
const hasMarkup = (s) => /[<>]|javascript:/i.test(s);

export function validateMeta(file, m, warn) {
  const out = {};
  if (typeof m !== 'object' || m === null || Array.isArray(m)) { warn(`${file}: metadata must be an object; ignored`); return out; }
  for (const k of Object.keys(m)) if (!META_FIELDS.has(k)) warn(`${file}: unknown metadata field "${k}" ignored`);
  if ('publish' in m) { if (typeof m.publish === 'boolean') out.publish = m.publish; else warn(`${file}: publish must be boolean`); }
  const str = (k, max) => {
    if (m[k] === null || m[k] === undefined) return;
    if (typeof m[k] !== 'string' || !m[k].trim()) { warn(`${file}: ${k} must be a non-empty string`); return; }
    if (m[k].length > max) { warn(`${file}: ${k} longer than ${max} characters; ignored`); return; }
    if (hasMarkup(m[k])) { warn(`${file}: ${k} contains markup; ignored`); return; }
    out[k] = m[k].trim();
  };
  str('title', LIMITS.title); str('version', LIMITS.version); str('abstract', LIMITS.abstract); str('publisher', LIMITS.publisher);
  if (m.paperNumber !== undefined && m.paperNumber !== null) {
    if (typeof m.paperNumber === 'string' && /^[A-Za-z0-9.\-]{1,12}$/.test(m.paperNumber)) out.paperNumber = m.paperNumber; else warn(`${file}: paperNumber must be a short identifier like "0001"`);
  }
  if (m.pages !== undefined && m.pages !== null) {
    if (Number.isInteger(m.pages) && m.pages > 0 && m.pages < 5000) out.pages = m.pages; else warn(`${file}: pages must be a positive integer`);
  }
  if (m.authors !== undefined && m.authors !== null) {
    if (Array.isArray(m.authors) && m.authors.length <= LIMITS.authors && m.authors.every((a) => typeof a === 'string' && a.trim() && a.length <= LIMITS.author && !hasMarkup(a))) out.authors = m.authors.map((a) => a.trim());
    else warn(`${file}: authors must be an array of plain strings`);
  }
  if (m.date !== undefined && m.date !== null) {
    if (typeof m.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(m.date) && !Number.isNaN(Date.parse(m.date + 'T00:00:00Z')) && new Date(m.date + 'T00:00:00Z').toISOString().startsWith(m.date)) out.date = m.date;
    else warn(`${file}: date must be ISO YYYY-MM-DD`);
  }
  if (m.category !== undefined && m.category !== null) {
    if (ALLOWED_CATEGORIES.includes(m.category)) out.category = m.category; else warn(`${file}: category "${m.category}" not in approved list`);
  }
  if (m.doi !== undefined && m.doi !== null) {
    if (typeof m.doi === 'string' && /^https:\/\/doi\.org\/10\.\d{4,9}\/[^\s<>"]+$/.test(m.doi)) out.doi = m.doi; else warn(`${file}: doi must be an https://doi.org/10.… URL`);
  }
  if (m.relatedRoutes !== undefined) {
    if (Array.isArray(m.relatedRoutes) && m.relatedRoutes.every((r) => typeof r === 'string' && /^\/[a-z0-9\-\/]*\/$/.test(r))) out.relatedRoutes = m.relatedRoutes;
    else warn(`${file}: relatedRoutes must be site paths like "/systems/q-crypt/"`);
  }
  return out;
}

// Counts /Type /Page objects (not /Pages). Returns null when the structure can't be read (e.g. compressed object streams).
export function countPdfPages(buf) {
  const txt = buf.toString('latin1');
  const n = (txt.match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
  return n > 0 ? n : null;
}

export function buildWhitepaperManifest(dir, { maxBytes = 100 * 1024 * 1024, warn = console.warn, hash = true } = {}) {
  const errors = [];
  if (!fs.existsSync(dir)) return { papers: [], errors, files: [] };
  let meta = {};
  const metaPath = path.join(dir, 'metadata.json');
  if (fs.existsSync(metaPath)) {
    try { meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')); } catch (e) { errors.push(`metadata.json is not valid JSON: ${e.message}`); meta = {}; }
    if (typeof meta !== 'object' || Array.isArray(meta) || meta === null) { errors.push('metadata.json must be an object keyed by filename'); meta = {}; }
  }
  const metaNFC = new Map(Object.entries(meta).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k.normalize('NFC'), v]));
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const papers = [];
  const seenNames = new Map();
  const seenSlugs = new Map();
  const files = [];
  for (const ent of entries.sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
    const name = ent.name;
    if (!/\.pdf$/i.test(name)) continue;
    if (name.startsWith('.')) { warn(`Skipping hidden file ${name}`); continue; }
    if (name.startsWith('_draft-')) { warn(`Skipping draft ${name} (_draft- prefix)`); continue; }
    if (name.includes('/') || name.includes('\\') || name.includes('\0')) { errors.push(`Unsafe filename rejected: ${JSON.stringify(name)}`); continue; }
    const full = path.join(dir, name);
    const st = fs.lstatSync(full);
    if (st.isSymbolicLink()) { warn(`Skipping symlink ${name}`); continue; }
    if (!st.isFile()) { warn(`Skipping non-regular file ${name}`); continue; }
    const nfc = name.normalize('NFC');
    if (seenNames.has(nfc.toLowerCase())) { errors.push(`Filename collision after normalisation: "${name}" and "${seenNames.get(nfc.toLowerCase())}"`); continue; }
    seenNames.set(nfc.toLowerCase(), name);
    if (st.size > maxBytes) { errors.push(`${name} exceeds the ${Math.round(maxBytes / 1048576)} MB limit`); continue; }
    if (st.size < 8) { errors.push(`${name} is too small to be a PDF`); continue; }
    const fd = fs.openSync(full, 'r'); const buf = Buffer.alloc(5); fs.readSync(fd, buf, 0, 5, 0); fs.closeSync(fd);
    if (buf.toString('latin1') !== '%PDF-') { errors.push(`${name} does not start with a PDF signature; excluded`); continue; }
    const bytes = fs.readFileSync(full);
    if (!/%%EOF\s*$/.test(bytes.subarray(Math.max(0, bytes.length - 1024)).toString('latin1'))) { errors.push(`${name} has no %%EOF trailer — the file looks truncated or malformed; excluded`); continue; }
    const detectedPages = countPdfPages(bytes);
    const m = metaNFC.has(nfc) ? validateMeta(name, metaNFC.get(nfc), warn) : {};
    if (m.pages && detectedPages && m.pages !== detectedPages) warn(`${name}: metadata says ${m.pages} pages but the file has ${detectedPages}; using the file's count — please review metadata`);
    if (!metaNFC.has(nfc)) warn(`${name}: no metadata entry — listed with a filename-derived title; owner review needed`);
    if (m.publish === false) { warn(`Excluded by metadata publish:false — ${name} (not copied to dist)`); continue; }
    let slug = slugify(nfc);
    if (seenSlugs.has(slug)) { errors.push(`Slug collision: "${name}" and "${seenSlugs.get(slug)}" both map to "${slug}"`); continue; }
    seenSlugs.set(slug, name);
    const href = '/whitepaper/' + encodeURIComponent(nfc);
    const rec = {
      id: slug,
      title: m.title || titleFromFilename(nfc),
      filename: nfc,
      href,
      sizeBytes: st.size,
      date: m.date || null,
      version: m.version || null,
      authors: m.authors || [],
      category: m.category || null,
      abstract: m.abstract || null,
      doi: m.doi || null,
      publisher: m.publisher || null,
      paperNumber: m.paperNumber || null,
      pages: detectedPages || m.pages || null,
      titleSource: m.title ? 'metadata' : 'filename',
      metadataReview: !metaNFC.has(nfc)
    };
    if (m.relatedRoutes) rec.relatedRoutes = m.relatedRoutes;
    if (hash) rec.sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    papers.push(rec);
    files.push({ src: full, dest: nfc });
  }
  for (const k of metaNFC.keys()) if (!seenNames.has(k.toLowerCase()) && k !== 'metadata.json') warn(`metadata.json entry "${k}" has no matching PDF`);
  return { papers: sortPapers(papers), errors, files };
}

export function sortPapers(list) {
  return [...list].sort((a, b) => {
    if (a.date && b.date && a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (a.date && !b.date) return -1;
    if (!a.date && b.date) return 1;
    return a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
  });
}

// CLI: node scripts/build-whitepapers.mjs  → prints manifest summary
if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'whitepaper');
  const { papers, errors } = buildWhitepaperManifest(dir);
  console.log(`${papers.length} publishable whitepaper(s)`);
  for (const p of papers) console.log(` - ${p.filename} → ${p.title} (${p.titleSource})`);
  for (const e of errors) console.error('ERROR ' + e);
  process.exitCode = errors.length ? 1 : 0;
}
