# Known limitations and open prerequisites

## Blocked on QIRIS (external prerequisites)
- **Legal review pending.** Privacy, Terms, Data rights and Accessibility pages are drafts with visible banners and `noindex`. Entity name, registered office, provider names, retention schedule, grievance period and effective dates are unconfirmed. See LEGAL_REVIEW_CHECKLIST.md.
- **Enquiry endpoint not configured.** In-place hosted submission is implemented (Formspree contract) and tested against a mock endpoint only. Until QIRIS creates and verifies the form, the contact page shows “Online submission is not available yet” with info@qiris.in. Live inbox delivery (REV-19) is unverified. Without JavaScript, the form posts directly to the provider, which shows its own confirmation page.
- **Whitepapers:** seven Aion-IA papers are published. Their embedded PDF Author property contains an account identifier; the files are intentionally unaltered (owner decision).
- **Content approval.** Programme statuses follow the owner's 2026-12-21 update. Q-Studio is live, but its public product URL was not supplied, so no product link is shown. No CIN or registered office is shown. Leadership, news, publications, partners and IP pages are intentionally empty states.
- **Scientific review.** Science copy and references were written carefully and linked to primary sources but have not been reviewed by an independent scientist.
- **Translations.** English only; no Eighth Schedule language versions exist (none machine-generated).
- **Domain/hosting.** Canonical host unverified; nothing deployed; robots disallow-all until `release.indexing` is enabled.

## Engineering trade-offs
- **No WebGL/Three.js.** All eight acts are SVG with 2D affine “camera” moves (top-down → axonometric, zooms, match cuts). This keeps the site light and identical without a GPU, but there is no free-orbit 3D model or “Rotate view” control.
- **Mobile and short screens use still posters** (each act at a representative state) rather than scroll animation, by design.
- **Subpage artwork** reuses the 17 homepage illustrations at topic-appropriate states (e.g. magnetometer pages show the magnetometer state). Not every one of the 110 pages has a bespoke drawing; index, legal and corporate pages use none or the ecosystem diagram.
- **Hardware view toggles** (“Overview / Internal / Exploded”) are only on the homepage Build act (Assembled/Exploded), because separate genuine assets do not exist for other hardware.
- **Atlas** has filters, search and an inspector; optional graph zoom/pan was not implemented.
- **`file://` use:** pages display, but modules and the search index need `npm run preview` or a web server.
- **CSP** is a `<meta>` tag (no `frame-ancestors` via meta). Full header set is provided in `dist/_headers` for hosts that support it.
- **Fonts:** Geist woff2 files are the package's full Latin builds (~46 KB each; two weights preloaded). Further subsetting is possible.

## Testing coverage gaps
- Browser tests ran in **Chromium only** (system Chrome 158). Firefox, Safari/iOS, Android Chrome and Edge were not available in this environment and are untested.
- No manual screen-reader pass (NVDA/JAWS/VoiceOver); automated axe-core found 0 violations on 12 pages × 2 motion modes, which is not proof of full accessibility.
- Performance figures are local, unthrottled lab measurements (no field data, no CPU/network throttling, uncompressed sizes). LCP/CLS targets cannot be claimed for real users until field data exists.
- 200% zoom was approximated by narrow viewports (320–768 px) rather than browser zoom.

- **Formspree subject field.** Formspree documents `subject` as the notification subject but does not state plan coverage; verify in the live test and switch `subjectMode` to `fixed` if needed.
- **GitHub Actions pins.** Actions are pinned to major versions; pin to commit SHAs before enabling deployment.
