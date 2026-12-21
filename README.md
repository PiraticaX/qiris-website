# QIRIS — The Signal

Static corporate website for QIRIS (qiris.in), operated by **QIRIS Private Limited**. 110 pre-rendered routes, a
short entry sequence and an eight-act scroll-driven homepage, a technology atlas, an owner-maintained whitepaper
library (7 papers), an in-place project-enquiry form and draft legal pages.
The output in `dist/` is plain HTML/CSS/JS: it runs on any static host with no Node, PHP, Python, database
or application server. Node is used only on the build machine.

**Status: pre-launch — production release blocked** until (1) the Formspree form (or serverless endpoint) is created,
verified for info@qiris.in and configured, (2) a live inbox test passes, and (3) legal review completes.
See `docs/REVISION_REPORT.md` (owner checklist), `docs/ENQUIRY_SETUP.md` and `docs/LEGAL_REVIEW_CHECKLIST.md`.

## Requirements
- Node.js 22 LTS (pinned in `.nvmrc`; `engines` allows 22–24). Built and tested with v22.23.5.
- Only for tests: Playwright 1.63.0 and axe-core 4.10.3 (dev dependencies). The build itself uses Node built-ins only.

## Commands
| Command | What it does |
|---|---|
| `npm ci` | Install the pinned dev dependencies (needed only for tests). Add `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` if you will use a system Chrome. |
| `npm run build` | Clean-build `dist/` (pages, whitepaper manifest, search index, robots, host headers) |
| `npm run preview` | Serve `dist/` at http://127.0.0.1:4173/ (loopback only) |
| `npm run lint` | Syntax/JSON/CSS checks and house rules |
| `npm test` | Unit tests (`node:test`) |
| `npm run test:e2e` | Browser acceptance suite (Chromium). Set `CHROME_PATH=/path/to/chrome` to use a system browser, or run `npx playwright install chromium` first |
| `npm run verify` | Checks `dist/`: 110 routes, one H1, titles, canonicals, every internal link and anchor, assets, whitepapers, no secrets or private files, plus a launch-readiness report |
| `npm run package` | Builds, verifies and writes `QIRIS-THE-SIGNAL-Website.zip` with a SHA-256 checksum |
| `npm run build:production` | Production build: refuses to build unless the enquiry endpoint and review flags are set |
| `npm run build:subpath` | Example build for a repository subpath (`/qiris-the-signal/`) into `dist-subpath/` |

Open the site via `npm run preview`. Double-clicking `dist/index.html` (a `file://` URL) shows the pages,
but ES modules and the search index do not load from `file://` in most browsers, so animation, search and
filters fall back to their static versions.

## Changing content without touching layout
- **Contact details, domain, base path, release flags:** `config/site.json`.
- **Page text and status labels:** `content/*.mjs`. Each route is one `r({...})` record (title, description,
  status, sections, references, related links). Status must be one of the values in `content/schema.mjs`.
  Never upgrade a status (e.g. to “Released (verified)”) without owner evidence; record the source in
  `content/claims-register.json`.
- **Legal drafts:** `content/legal.mjs`; approval flags and versions in `config/legal-review.json`.
- **Homepage scenes:** `src/scenes/home-scenes.mjs` (see `docs/MOTION_SPEC.md`).
- **Logos:** replace files in `assets/brand/` keeping the same filenames; keep aspect ratios. Regenerate favicons
  from the supplied icon (see `docs/ASSET_REGISTER.md`).

## Whitepapers
Seven papers (0001–0007, published by Aion-IA) are in `whitepaper/` with verified metadata. Drop further approved PDFs into `whitepaper/`, optionally describe them in `whitepaper/metadata.json`, run
`npm run build`, check `/whitepapers/` in the preview, then deploy. A static site cannot see files added after
deployment: every addition or removal needs a rebuild and redeploy (CI does this on pushes to `whitepaper/**`).
Full procedure and safety rules: `docs/WHITEPAPER_GUIDE.md`.

## Project enquiries
The form submits **in place** over HTTPS to a hosted endpoint (Formspree recommended), which emails info@qiris.in with
the visitor's address as Reply-To. It never opens a mail application. GitHub Pages cannot send email itself, so this
endpoint is the site's one external service. Until `config/site.json → enquiry.endpoint` is set, the contact page
honestly says online submission is not available yet and shows info@qiris.in. Setup, contract and live-test steps:
`docs/ENQUIRY_SETUP.md`. No secrets ever go in this repository.

## Programme statuses
Defined once in `content/programmes.mjs` (owner update 2026-12-21) and applied everywhere: Q-Studio *Live*;
Q-Crypt and QIO *In organisational use*; Q-Learning *Live · In ongoing development*; Q-CORTEX and PRISM-5
*Prototyping*; Q-Nexus and Q-Atlas *Research stage*; photonic hardware *Planned · Development to commence soon*.

## Deployment
`dist/` is ready to upload to GitHub Pages, Cloudflare Pages or S3 + CloudFront. Base path, canonical URL,
DNS, headers and rollback: `docs/DEPLOYMENT.md`. Before public launch set `release.indexing` to `true` (this
emits `sitemap.xml` and removes `noindex`) only after owner content approval.

## Build revision and checksum
Each build writes `dist/assets/data/build.json` (revision hash, time, counts, modes). `npm run package` writes
`QIRIS-THE-SIGNAL-Website.zip.sha256`. Verify with `sha256sum -c QIRIS-THE-SIGNAL-Website.zip.sha256`.

## Offline use
Everything (fonts, scripts, images) is bundled locally. Running `npm run preview` works fully offline; only the
optional hosted form endpoint and outbound reference links need a network.

## Documentation
`docs/` — route register, content guide, claim register, motion spec, asset register, whitepaper guide,
enquiry setup, privacy data map, legal review checklist, grievance runbook, deployment, test evidence,
known limitations, checkpoint. Screenshots from the test run are in `docs/screenshots/` (not published).
