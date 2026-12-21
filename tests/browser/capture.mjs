// Visual-regression capture: chapter start/middle/end at desktop and mobile, plus key pages.
// Usage: node tests/browser/capture.mjs <dist-dir> <out-dir>   (CHROME_PATH optional)
// Entry animation is suppressed (session flag pre-set) so captures compare like with like.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { createServer } from '../../scripts/preview.mjs';

const [, , distArg = 'dist', outArg = 'docs/screenshots/after'] = process.argv;
const DIST = path.resolve(distArg), OUT = path.resolve(outArg);
fs.mkdirSync(OUT, { recursive: true });
const server = createServer(DIST, '/');
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const CH = ['origin', 'sense', 'intelligence', 'compute', 'secure', 'space', 'build', 'ecosystem'];
const PAGES = [['systems/', 'systems'], ['systems/q-studio/', 'q-studio'], ['systems/q-nexus/', 'q-nexus'], ['systems/photonic-quantum-computer/', 'photonic'], ['technology-atlas/', 'atlas'], ['research/', 'research'], ['whitepapers/', 'whitepapers'], ['contact/', 'contact'], ['privacy/', 'privacy'], ['terms/', 'terms']];

for (const [w, h, tag] of [[1440, 900, 'd1440'], [390, 844, 'm390']]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => { try { sessionStorage.setItem('qiris-entry-seen', '1'); } catch { /* */ } });
  const p = await ctx.newPage();
  await p.goto(BASE, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1700);
  const motion = await p.evaluate(() => document.documentElement.classList.contains('motion'));
  for (const id of CH) {
    for (const f of motion ? [0.02, 0.5, 0.98] : [0]) {
      await p.evaluate(([id, f, motion]) => {
        document.documentElement.style.scrollBehavior = 'auto';
        const el = document.getElementById(id); const st = el.querySelector('.stage');
        const top = el.getBoundingClientRect().top + scrollY - (motion ? parseFloat(getComputedStyle(st).top) || 0 : 72);
        scrollTo({ top: top + (motion ? (el.offsetHeight - st.offsetHeight) * f : 0), behavior: 'instant' });
      }, [id, f, motion]);
      await p.waitForTimeout(160);
      await p.screenshot({ path: path.join(OUT, `${tag}-home-${id}-${String(Math.round(f * 100)).padStart(3, '0')}.png`) });
    }
  }
  for (const [u, name] of PAGES) { await p.goto(BASE + u, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(OUT, `${tag}-${name}.png`) }); }
  await ctx.close();
}
await browser.close(); server.close();
console.log(`captured ${fs.readdirSync(OUT).length} screenshots → ${path.relative(process.cwd(), OUT)}`);
