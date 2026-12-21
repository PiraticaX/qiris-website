// Build → verify → zip the project (source + dist + docs) → SHA-256 → test-extract and re-verify.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAME = 'QIRIS-THE-SIGNAL-Website.zip';
const ZIP = path.join(ROOT, NAME);
const run = (args) => { const r = spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' }); if (r.status !== 0) process.exit(r.status || 1); };

run(['scripts/build.mjs']);
run(['scripts/verify.mjs']);

const include = ['README.md', 'LICENSES.md', 'package.json', 'package-lock.json', '.nvmrc', '.gitignore', '.github', 'config', 'content', 'src', 'assets', 'whitepaper', 'scripts', 'tests', 'docs', 'dist'];
const exclude = ['node_modules', '.DS_Store', '*.log', '.env', '.env.*'];
fs.rmSync(ZIP, { force: true });
const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'qiris-pkg-'));
const top = path.join(staging, 'qiris-the-signal');
fs.mkdirSync(top);
for (const item of include) if (fs.existsSync(path.join(ROOT, item))) fs.cpSync(path.join(ROOT, item), path.join(top, item), { recursive: true, filter: (src) => !exclude.some((e) => e.startsWith('*') ? src.endsWith(e.slice(1)) : path.basename(src) === e) });
execFileSync('zip', ['-r', '-X', '-q', ZIP, 'qiris-the-signal'], { cwd: staging });
const sha = crypto.createHash('sha256').update(fs.readFileSync(ZIP)).digest('hex');
fs.writeFileSync(ZIP + '.sha256', `${sha}  ${NAME}\n`);

// Extraction test in a clean folder
const check = fs.mkdtempSync(path.join(os.tmpdir(), 'qiris-unzip-'));
execFileSync('unzip', ['-q', ZIP, '-d', check]);
const v = spawnSync(process.execPath, ['scripts/verify.mjs'], { cwd: path.join(check, 'qiris-the-signal'), encoding: 'utf8' });
if (v.status !== 0) { console.error(v.stdout, v.stderr); process.exit(1); }
const entries = execFileSync('unzip', ['-Z1', ZIP], { encoding: 'utf8' }).trim().split('\n');
const leaked = entries.filter((e) => /node_modules|\.env|id_rsa|\.pem$/.test(e));
if (leaked.length) { console.error('Leaked entries:', leaked); process.exit(1); }
console.log(`${NAME}: ${(fs.statSync(ZIP).size / 1048576).toFixed(2)} MB, ${entries.length} entries, sha256 ${sha}`);
console.log('Extracted copy re-verified: PASS');
