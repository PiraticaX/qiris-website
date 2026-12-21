# Change register — revision 2026-12-21

Baseline: the previously delivered project (no Git repository was present; a full pre-revision copy was kept
outside the project during the work). Baseline build/verify/unit tests passed before any edit (110 routes, 0 papers).
**No source files were deleted.** Generated files (`dist/`, `config/routes.json`, `docs/ROUTE_REGISTER.md`) are rebuilt.

## Added
| File | Reason |
|---|---|
| `content/programmes.mjs` | Canonical programme registry (owner statuses, programme→route mapping, status order) reused by every view |
| `src/scripts/entry-gate.js` | Pre-paint gate for the first-visit entry sequence (session flag, reduced-motion/anchor/back-forward skips, safety timeouts) |
| `whitepaper/mcea.pdf`, `qepf.pdf`, `QEMSO.pdf`, `QVMS.pdf`, `QPODT.pdf`, `QNRB.pdf`, `QDSP.pdf` | Owner-supplied papers 0001–0007, byte-identical copies |
| `tests/browser/capture.mjs` | Repeatable baseline/after screenshot capture (chapter start/middle/end, key pages, desktop + mobile) |
| `tests/browser/entry-frames.mjs` | Deterministic entry-sequence frames (pauses CSS animations at fixed times) |
| `docs/CHANGE_REGISTER.md`, `docs/REVISION_REPORT.md` | This register; verification report and owner checklist |
| `docs/screenshots/baseline/`, `after/`, `compare/` | Before/after evidence (52 pairs) + entry frames; not published |

## Modified
| File | Change |
|---|---|
| `config/site.json` | `legalName: QIRIS Private Limited` (verified), canonical host + `customDomain`, `release.production`, new `enquiry` block (hosted, Formspree, empty endpoint, review/verification flags, subject mode, notice version), entry session key |
| `config/legal-review.json` | Draft versions 0.2, DPDP baseline check date and sources; approval flags left pending |
| `config/enquiry.example.json` | Formspree example and response contract |
| `content/schema.mjs` | New statuses (Live, Live · In ongoing development, In organisational use, Prototyping, Research stage, Planned · Development to commence soon); enquiry areas/engagements from registry |
| `content/catalogue.mjs` | Applies registry status to every programme route |
| `content/systems.mjs`, `technology.mjs`, `industries-company.mjs`, `hardware-research.mjs` | Status wording aligned with the owner update; CTA topics for Q-Studio/Q-Learning/Q-CORTEX/PRISM-5; roadmap list generated from registry; publications page mentions the whitepaper library |
| `content/legal.mjs` | Registered name as operator; hosted form processing (Formspree, pending approval); session-storage disclosure; terms §2 status/whitepaper wording |
| `content/claims-register.json` | C03, C05–C11, C14 updated; C16 (status ≠ performance), C17 (whitepapers) added |
| `src/scenes/home-scenes.mjs` | Status-accurate labels/notes from registry; line-weight hierarchy; chip fibre interface, cladding, sidewall layer; gravimeter flanges/bolts/braces; trust boundary; satellite panel detail; travelling pulses; ecosystem label anchoring (fixes clipped “Q-Ne…”) and three other overflowing labels |
| `src/scenes/svg.mjs`, `src/scripts/scene-engine.js`, `scene-controller.js` | `data-pulse` primitive (baked + runtime); synchronous first render; old intro code removed |
| `src/templates/render.mjs` | Contact page rebuilt for hosted in-place submission + unavailable state + phone field; CSP limited to the configured form origin (no `mailto:`); `legalName` in footer and Organization JSON-LD; entry overlay markup and gate script on home; whitepaper rows with number, date, pages, credit + credit note; atlas status filter and labels |
| `src/scripts/enquiry-core.js`, `enquiry.js` | Mailto path removed; Formspree-compatible JSON payload, dynamic/fixed subject, formatted body, response interpretation (accepted/rejected/429/unknown/offline), duplicate guard, retry guidance |
| `src/scripts/atlas.js` | Status filter |
| `src/styles/base.css`, `pages.css`, `print.css` | Line-weight classes and pulse style; entry-sequence CSS; enquiry states; whitepaper credit styles; `tel` field style |
| `scripts/build.mjs` | Hosted-mode guards (HTTPS, placeholder/test-host rejection, Formspree URL shape, no credentials), production gate, CNAME on root builds, whitepapers in search index |
| `scripts/build-whitepapers.mjs` | `publisher`, `paperNumber`, `pages` metadata; page counting; `%%EOF` check; missing-metadata flag; Finance/Life sciences categories |
| `scripts/verify.mjs` | Fails on enquiry `mailto`, status-line mismatches and visible “Q-Ne” truncation; readiness report shows enquiry flags |
| `tests/unit/*.mjs` | 23 tests (was 18): enquiry contract, release/production guards, registry, real whitepapers, EOF/page checks |
| `tests/browser/run.mjs` | 24 scenarios (was 21): hosted form states, entry sequence, label containment, status consistency, real PDFs |
| `.github/workflows/static-site.yml` | Optional `--production` build via `QIRIS_PRODUCTION`; whitepaper trigger documented |
| `package.json` | `build:production` script |
| `README.md` and docs (`ENQUIRY_SETUP`, `DEPLOYMENT`, `WHITEPAPER_GUIDE`, `PRIVACY_DATA_MAP`, `MOTION_SPEC`, `CLAIM_REGISTER`, `LEGAL_REVIEW_CHECKLIST`, `KNOWN_LIMITATIONS`, `ASSET_REGISTER`, `CHECKPOINT`, `TEST_EVIDENCE`) | Updated to the revision |

## Unchanged by design
Colour tokens, typefaces, type scale, navigation, eight-act order/names/chapter lengths/scroll mapping, compositions,
all 110 public URLs, logos and favicons. Page weight: home 347 KiB / 20 requests uncompressed (baseline 331 KiB / 19;
+1 KB gate script, slightly larger SVG).
