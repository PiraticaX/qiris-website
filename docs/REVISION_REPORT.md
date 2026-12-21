# Revision report — 21 December 2026

**Production release: BLOCKED** until the enquiry endpoint is configured and verified and legal review completes.
Preview builds are fully functional; `npm run build:production` refuses to build until the required flags are set.

## Verification by status
### Verified (executed here, evidence in `docs/TEST_EVIDENCE.md`)
| ID | Result |
|---|---|
| REV-01 | “QIRIS Private Limited” in footer, Organization JSON-LD `legalName`, contact page, enquiry notice/consent, privacy policy and terms; wordmark/favicon files unchanged |
| REV-02 / REV-21 | All 110 routes build and return 200; every internal link/anchor verified; search, atlas, directory, keyboard paths pass; no URL removed or renamed |
| REV-03 | Clipped “Q-Ne…” (Q-Nexus label in Act 7) fixed by label anchoring; automated check keeps every SVG label inside its frame — it also caught and fixed 4 other overflowing labels; no text-level “Q-Ne” typo existed in source |
| REV-04 | Statuses identical on programme pages (and their subpages), atlas data + status filter, search index, homepage notes, enquiry options |
| REV-05 | No customer, certification, deployment, performance, qubit or advantage claims added; photonic visuals labelled as architecture concept studies of planned hardware |
| REV-06 / REV-07 | 7/7 PDFs listed with cover-verified title, number, date, file-verified page count, authors and Aion-IA credit; served as `application/pdf`; SHA-256 identical to the supplied files; root and subpath |
| REV-08 | Add/remove + rebuild, empty folder, missing/malformed metadata, truncated PDF, drafts, symlinks, Unicode/space/case filenames, markup in metadata — tested |
| REV-09 / 10 / 11 | Entry sequence plays on first visit, finishes ≤ 1.8 s, never intercepts input, ends on interaction; absent for revisit, anchor, back/forward, reduced motion, no JS and gate-script failure; no layout shift or scroll reset |
| REV-12 / 14 / 15 | Eight acts unchanged in order and mapping; 40 forward/backward state comparisons identical; 11 viewports without overflow; reduced-motion/still and keyboard paths pass; axe: 0 violations on 12 pages × 2 modes |
| REV-13 | Visual refinements inside existing scenes, palette unchanged — compare `docs/screenshots/compare/` (52 before/after pairs) |
| REV-16 / 17 / 18 | No mailto submission path; in-place HTTPS POST; validation, pending, accepted, 422 field errors, 429, 5xx, timeout, network failure, offline, duplicate click all truthful (mocked endpoint); test endpoints are refused by normal builds; no credentials, recipient override or data logging |
| REV-22 | Clean build, subpath build, verify, unit and browser suites reproducible with documented commands; ZIP extraction re-verified |

### Implemented but unverified
- **Live delivery to info@qiris.in (REV-19)** — implemented against Formspree's documented contract; cannot be verified without the QIRIS form ID and inbox. Status: *Implemented, awaiting endpoint/owner verification.*
- Formspree applying the dynamic `subject` (its docs don't state plan coverage) — fall back to `subjectMode: "fixed"` if not.
- Cross-browser behaviour beyond Chromium 158 (Safari/iOS, Firefox, Android) and screen readers — not available here.

### Owner-dependent
- Formspree account, recipient verification, allowed domain, retention setting, DPA review (see checklist below).
- Q-Studio public product URL (not supplied → no external link shown).
- CIN, registered office address, grievance contact role and response period.
- Decision on the PDFs' embedded Author identifier (`google1588667395`).
- GitHub Pages custom domain and DNS, deployment enablement.

### Not completed
- Legal sign-off (REV-20 content is updated and accurate to the implementation, but approval flags remain pending by design).
- Independent scientific review of copy and drawings.

## Owner action checklist
1. **Form service:** create the Formspree form in a QIRIS-owned account → set recipient **info@qiris.in** and verify it →
   restrict to `qiris.in` → set retention → review Formspree terms/DPA/storage location with counsel.
2. **Configure:** put the public URL (`https://formspree.io/f/<id>`) in `config/site.json → enquiry.endpoint`; set
   `providerConfigured`, `privacyReviewed`, `retentionReviewed` to `true` only when true; approve the notice in
   `config/legal-review.json`. (Exact steps: `docs/ENQUIRY_SETUP.md`.)
3. **Legal:** counsel reviews `/privacy/`, `/terms/`, `/data-rights/` (draft 0.2), confirms DPDP commencement status
   (18-month schedule vs the unconfirmed 12-month proposal), supplies CIN/registered office/grievance details.
4. **Repository:** copy this project over a clone of your repo on a new branch (commands in `docs/DEPLOYMENT.md`), review
   `git status` against `docs/CHANGE_REGISTER.md`, run `npm ci && npm run lint && npm test && npm run build && npm run verify`, push, open a PR.
5. **GitHub Pages:** Settings → Pages → Source *GitHub Actions*; custom domain `qiris.in`; DNS records per GitHub; Enforce
   HTTPS. Repository variables: `QIRIS_DEPLOY_ENABLED=true`; for a subpath site `QIRIS_BASE_PATH=/<repo>/`; when step 2–3 are
   done, `QIRIS_PRODUCTION=true`. Pin Actions to commit SHAs.
6. **Authorised live test:** submit one synthetic enquiry from the deployed site; confirm arrival, subject, body, Reply-To,
   in-place confirmation, and one failure path (ENQUIRY_SETUP step 8). Then set `deliveryVerified: true` and record evidence.
7. **Launch:** only after 1–6, set `release.indexing: true` (enables sitemap, removes noindex) and redeploy.

Missing inputs needed from QIRIS: Formspree form ID (or serverless endpoint URL) · confirmation that info@qiris.in is verified as
recipient · CIN and registered office address · privacy/grievance contact role and response period · Q-Studio product URL ·
counsel approval of notice, privacy policy and terms · repository name and whether the site serves from `qiris.in` or a subpath.
