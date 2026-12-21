# Test evidence — revision 2026-12-21

Recorded from real runs in this environment. Nothing below was estimated or reported without running.
Mocked endpoint results are **not** evidence of email delivery.

- **Date:** 2026-12-20 (UTC) · **Build revision:** `07746cea2330`
- **Environment:** Linux x86-64 container, Node v22.23.5, Chromium 158.0.8127.107 (system Google Chrome via `CHROME_PATH`), Playwright 1.63.0, axe-core 4.10.3
- **Not available here:** Firefox, Safari/iOS, Android, Edge, screen readers, real devices, network/CPU throttling, the real Formspree account and the info@qiris.in inbox

## Baseline (before any edit)
`npm run build` → 110 routes, 0 whitepapers · `npm run verify` → PASS · `npm test` → 18/18. 52 baseline screenshots in `docs/screenshots/baseline/`.

## Commands after the revision
| Command | Result |
|---|---|
| `npm run lint` | PASS — 35 JS, 10 JSON, 5 CSS files |
| `npm test` | PASS — 23/23 (enquiry validation/subject/payload/response contract, release and production guards, programme registry, 7 real whitepapers incl. SHA-256 and page counts, EOF/page-count/missing-metadata handling, scene engine, escaping, catalogue) |
| `npm run build` | PASS — 110 routes, 7 whitepapers, `CNAME` emitted for the root build |
| `npm run verify` | PASS — 110 pages, every internal link/anchor/PDF; statuses; no mailto submission; no visible “Q-Ne” truncation; no secrets/private files |
| `npm run build:subpath` + verify (`--base=/qiris-the-signal/`) | PASS — no `CNAME` |
| `npm run build:production` | **Refused (expected)**: endpoint empty; providerConfigured/privacyReviewed/retentionReviewed false; notice not approved |
| `npm run test:e2e` | **24 passed, 0 failed** — raw: `tests/results/browser-results.json`, `tests/results/axe-violations.json` |
| `npm run package` | ZIP + SHA-256; extracted copy re-verified (see final delivery note) |

## Browser scenarios
| ID | Scenario | Result | Notes |
|---|---|---|---|
| VIS-01 | Desktop home cold load: logo, headline, chip art, no errors, no third-party requests | passed | load 215 ms (local) |
| VIS-02 | Scrub every chapter at p = 0/.25/.5/.75/1 forward and backward: identical state (reversible) | passed | 40 forward/backward state comparisons |
| VIS-03 | Chapter boundaries: connector continues between consecutive scenes (exit drawn at p=1, entry visible at p=0) | passed | — |
| VIS-04 | Hotspots: button, pointer and keyboard selection; separate detail link; Escape clears | passed | — |
| VIS-06 | Responsive matrix: no horizontal overflow on key pages | passed | 88 page/viewport combinations |
| VIS-07 | Reduced motion → still view: all chapters and text present, no sticky stages, toggle works | passed | — |
| VIS-08 | No JavaScript: home renders poster states; nav, content and links all present | passed | — |
| NAV-01 | Directory dialog: open, focus inside, Escape closes, focus restored, links real | passed | — |
| NAV-02 | Atlas: type/domain filters, search, zero state, reset, inspector | passed | 81 atlas entries; 11 hardware |
| NAV-03 | Every published route returns 200 on a static host; unknown path returns 404 page | passed | 110 routes fetched |
| FORM-00 | No endpoint configured (current repo config): honest “not available yet” state, submit disabled, nothing sent, no mail client | passed | — |
| FORM-01..08 | Hosted mode (test-only mock endpoint): validation, pending, accepted, rejected, 429, 5xx, timeout, network failure, offline, duplicate click | passed | Mocked endpoint only (page.route on a .invalid host, built with QIRIS_ALLOW_TEST_ENDPOINT). No real submission was sent; live delivery to info@qiris.in is unverified (REV-19). |
| PDF-01..05 | Whitepaper pipeline: empty state, add, list, search, open/download, remove + rebuild | passed | 16 fixture PDFs (15 long names + 1 Unicode); draft and publish:false excluded; removal verified after rebuild |
| REV-06/07 | The seven supplied whitepapers: listed with verified metadata; view/download serve the original bytes (root and subpath) | passed | 7/7 PDFs: titles, numbers, credit, application/pdf, SHA-256 identical to source; finance filter; search index |
| REV-09/10/11 | Entry sequence: plays on first homepage visit, never blocks, ends early on interaction, skips on revisit/anchor/reduced motion/no JS | passed | first visit plays and ends ≤1.8 s; revisit/anchor/reduced-motion/no-JS/gate-failure never show it; Tab ends it early |
| REV-03 | No clipped or truncated labels: every SVG text in all eight scenes stays inside the 800×600 frame; Q-Nexus label intact | passed | — |
| REV-04 | Programme statuses agree across detail pages, atlas, search index and enquiry options | passed | — |
| PRIV-01 | Network audit: only same-origin requests across key pages; no cookies set | passed | 6 pages, 0 third-party requests, 0 cookies |
| A11Y-01 | Keyboard: first Tab reaches skip link; skip link moves focus to main | passed | — |
| A11Y-02 | axe-core (WCAG 2.x A/AA rules) on key pages: no serious or critical violations | passed | 12 pages × 2 motion modes; 0 violation groups total (0 serious/critical) |
| PERF-01 | Cold load transfer for home (lab, local server, uncompressed) and layout stability | passed | home: 20 requests, 347 KiB uncompressed; lab CLS 0.0026; lab LCP 164 ms (local, no throttling) |
| PERF-02 | Scroll through all eight chapters twice: no errors, no runaway animation frames when idle | passed | idle rAF calls/second after scrolling: 0 |
| BUILD-02 | Subpath build (/qiris-the-signal/) serves assets, links and search index correctly | passed | — |
| SHOTS | Representative screenshots for manual visual review (desktop + mobile) | passed | 61 screenshots in docs/screenshots/ |

## Defects found by tests during the revision (fixed)
1. Ecosystem label “Q-Nexus” clipped to “Q-Ne…” at the frame edge; three Intelligence/Compute labels and one Origin label also overflowed (REV-03 test).
2. `--production` flag without a value was ignored by the build (unit test).
3. A stray brace from removing the old intro code broke the module bundle (caught by checks; lint now run after every edit).
4. First painted frame could show the baked poster instead of the scroll-start state (synchronous first render now).
5. New `tel` input lacked the field styling (screenshot review).

## Visual regression
`docs/screenshots/compare/` holds 52 side-by-side before/after images (desktop 1440: start/middle/end of every act + 10 pages;
mobile 390: every act + 10 pages). Entry frames: `docs/screenshots/after/entry-1440-*.png`, `entry-390-*.png`.
Form states: `docs/screenshots/contact-*.png` (unavailable, validation, submitting, accepted/rejected/unknown — all against the mock).
Reviewed by the build team: layout, typography, palette and chapter compositions unchanged; refinements visible as added structure and pulses.

## Performance (lab, local, unthrottled — not field data)
Home: 20 requests, 347 KiB uncompressed (baseline 19 / 331 KiB), CLS 0.0026, LCP ≈ 164 ms locally; idle requestAnimationFrame calls after scrolling: 0/s.

## Pending (cannot be executed here)
| ID | Item | Status |
|---|---|---|
| REV-19 | Authorised live submission reaching info@qiris.in with correct subject/body/Reply-To | **Implemented, awaiting endpoint/owner verification** |
| REV-20 | Legal approval of privacy/terms/notice | Pending counsel — drafts updated |
| — | Safari/iOS, Firefox, Android, screen readers | Not run |
