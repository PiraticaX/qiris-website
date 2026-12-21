# Checkpoint — 21 December 2026 (revision)

Revision applied: registered name, programme registry/statuses, Q-Nexus label fix, seven whitepapers, entry sequence, engineering-art refinements, hosted in-place enquiries, legal/privacy drafts v0.2, tests (23 unit, 24 browser). See `docs/REVISION_REPORT.md` and `docs/CHANGE_REGISTER.md`.

## Original build

## Done
- Shell: fixed header, accessible directory dialog with local search, footer, breadcrumbs, skip links, Motion/Still switch, decorative cursor.
- Homepage: eight acts with original SVG art, deterministic scroll engine, hotspot inspectors, chapter rail, connector continuity, assembled/exploded toggle, coda.
- All 110 routes generated with distinct content, statuses, references, related links and CTAs; atlas; whitepapers pipeline; contact form (mailto + hosted adapter); data-rights helper; legal drafts.
- Build, verify, lint, unit tests (18), browser suite (21 scenarios), CI workflow, docs, packaging.

## Remaining (owner-dependent)
LEGAL_REVIEW_CHECKLIST items 1–13, 16–17; FORM-06 live delivery; whitepaper PDFs; content/status confirmations; scientific review; cross-browser and screen-reader testing on real devices; deployment.

## Resume
`npm ci && npm run build && npm run verify && npm run test:e2e` (set `CHROME_PATH` if using system Chrome).
