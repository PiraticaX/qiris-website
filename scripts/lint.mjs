// Lightweight lint with Node built-ins: JS syntax, JSON validity, CSS brace balance,
// and a few house rules (no innerHTML, no console.log in browser code).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', 'dist', 'dist-subpath', '.git'].includes(e.name) || e.name.startsWith('dist-')) continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f, out); else out.push(f); } return out; };
const files = walk(ROOT);
for (const f of files.filter((x) => /\.(m?js)$/.test(x))) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { problems.push(`${path.relative(ROOT, f)}: ${String(e.stderr).split('\n').slice(0, 4).join(' ')}`); }
  if (f.includes(`${path.sep}src${path.sep}scripts${path.sep}`)) {
    const s = fs.readFileSync(f, 'utf8');
    if (/\.innerHTML\s*=|insertAdjacentHTML/.test(s)) problems.push(`${path.relative(ROOT, f)}: innerHTML is not allowed; use textContent/DOM APIs`);
    if (/console\.log\(/.test(s)) problems.push(`${path.relative(ROOT, f)}: console.log in browser code`);
  }
}
for (const f of files.filter((x) => x.endsWith('.json') && !x.endsWith('package-lock.json'))) {
  try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { problems.push(`${path.relative(ROOT, f)}: invalid JSON (${e.message})`); }
}
for (const f of files.filter((x) => x.endsWith('.css'))) {
  const s = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const o = (s.match(/\{/g) || []).length, c = (s.match(/\}/g) || []).length;
  if (o !== c) problems.push(`${path.relative(ROOT, f)}: unbalanced braces (${o} vs ${c})`);
  if (/!important/.test(s) && !f.endsWith('print.css') && !/\[hidden\]|sr-only|\.hp/.test(s)) problems.push(`${path.relative(ROOT, f)}: unexpected !important`);
}
if (problems.length) { problems.forEach((p) => console.error(p)); process.exit(1); }
console.log(`lint: PASS (${files.filter((x) => /\.(m?js)$/.test(x)).length} JS files, ${files.filter((x) => x.endsWith('.json')).length} JSON files, ${files.filter((x) => x.endsWith('.css')).length} CSS files)`);
