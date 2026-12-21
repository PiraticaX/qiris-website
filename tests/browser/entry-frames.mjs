// Captures the entry sequence at fixed times by pausing CSS animations (deterministic frames).
// Usage: node tests/browser/entry-frames.mjs <baseUrl> <outDir> [width] [height]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
const [, , BASE = 'http://127.0.0.1:4173/', OUT = 'docs/screenshots/after', W = '1440', H = '900'] = process.argv;
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const p = await b.newPage({ viewport: { width: +W, height: +H } });
await p.goto(BASE, { waitUntil: 'domcontentloaded' });
await p.evaluate(() => document.fonts.ready);
const playing = await p.evaluate(() => document.documentElement.classList.contains('entry-play'));
for (const t of [50, 200, 350, 500, 700, 900, 1100, 1250]) {
  await p.evaluate((t) => { for (const a of document.getAnimations()) { if (a.animationName && a.animationName.startsWith('e-')) { a.pause(); a.currentTime = t; } } }, t);
  await p.waitForTimeout(60);
  await p.screenshot({ path: path.join(OUT, `entry-${W}-${String(t).padStart(4, '0')}ms.png`) });
}
console.log('entry playing:', playing);
await b.close();
