# Whitepaper publishing guide

A static website cannot list a folder on the server or notice files uploaded later. Instead, the build scans
`whitepaper/`, writes a manifest (`dist/assets/data/whitepapers.json`), pre-renders `/whitepapers/` and copies
only the eligible PDFs to `dist/whitepaper/`. **Every addition or removal needs a rebuild and redeploy.**

## Current library (verified 2026-12-21)
| File | No. | Title | Date | Pages | Authors | Publisher | Category |
|---|---|---|---|---|---|---|---|
| mcea.pdf | 0001 | Multi-Channel Entanglement Based Authentication | 2025-05-04 | 9 | B M Darshan Kumar | Aion-IA | Cryptography |
| qepf.pdf | 0002 | Quantum-Encoded Protein Fingerprints | 2025-06-01 | 9 | B M Darshan Kumar | Aion-IA | Life sciences |
| QEMSO.pdf | 0003 | Quantum-Entangled Market Sentiment Oracle | 2025-08-10 | 7 | B M Darshan Kumar, M Suraj | Aion-IA | Finance |
| QVMS.pdf | 0004 | Quantum Viral Mutation Simulator | 2025-08-20 | 9 | B M Darshan Kumar, M Suraj | Aion-IA | Life sciences |
| QPODT.pdf | 0005 | Quantum Portfolio Optimization with Decoherence Tracking | 2025-09-15 | 7 | B M Darshan Kumar, M Suraj | Aion-IA | Finance |
| QNRB.pdf | 0006 | Quantum Noise-Resilient Blockchain | 2025-09-30 | 11 | B M Darshan Kumar, M Suraj | Aion-IA | Cryptography |
| QDSP.pdf | 0007 | Quantum Decoy Signature Protocol | 2025-09-30 | 12 | B M Darshan Kumar, M Suraj | Aion-IA | Cryptography |

Titles, numbers and dates come from each cover; page counts are read from the files at build time (a metadata mismatch
produces a warning and the file's count wins). The PDFs are copied byte-for-byte (SHA-256 recorded in the manifest and
checked by tests). **Owner review item:** every file's embedded PDF *Author* property is an account identifier
(`google1588667395`). The site does not display it, but anyone downloading the PDF can read it. If you want it removed,
re-export the PDFs from the source documents and replace the files — the build never alters PDF bytes.

## Owner procedure
1. **Vet each PDF.** It must be approved for public release. Remove confidential content and unnecessary metadata
   (author fields, internal paths, comments, attachments). Confirm rights for figures and text. Scan with your own
   security tools — the build only checks that the file starts with `%PDF-`; that is not malware scanning.
2. **Copy** the PDFs into `whitepaper/` (top level only). Spaces and Unicode are fine.
3. **Describe** them (optional) in `whitepaper/metadata.json`, keyed by exact filename:
   ```json
   "QDSP.pdf": {
     "publish": true, "title": "Quantum Decoy Signature Protocol", "paperNumber": "0007", "date": "2025-09-30",
     "pages": 12, "authors": ["B M Darshan Kumar", "M Suraj"], "publisher": "Aion-IA", "category": "Cryptography",
     "version": null, "abstract": null, "doi": null,
     "relatedRoutes": ["/technologies/quantum-cybersecurity/", "/research/cryptographic-systems/"] }
   ```
   Without metadata the paper is still listed, with a title derived from the filename, a visible “awaiting metadata review” note and a build warning. Abstracts are never generated: add one only if the author supplies it. `publisher`, `paperNumber` and `pages` are optional. Dates must be ISO `YYYY-MM-DD`;
   categories must be from the approved list in `whitepaper/README.md`; DOIs must be `https://doi.org/10.…`;
   HTML is rejected. `relatedRoutes` adds a “Related whitepapers” link on those pages. File modification time is never used as a publication date.
4. **Build and check:** `npm run build && npm run preview`, open `/whitepapers/`, confirm the count and that each
   Read/Download link opens the right file. Build warnings name any excluded file and why.
5. **Deploy** `dist/` (CI rebuilds automatically on pushes that change `whitepaper/**`).
6. **Withdraw** a paper by deleting it (or setting `"publish": false`) and redeploying. The clean build removes it from
   `dist/`. Copies may persist in CDN caches, browser caches and search engines — purge the host cache if possible.
7. **Never** place private or sensitive PDFs in this folder. Anything copied to a public host is publicly readable even if not listed.

## Exclusions (never copied to dist)
Hidden files · names beginning `_draft-` · `"publish": false` · symlinks · subfolders · non-PDF content ·
files over 100 MB (configurable in `scripts/build-whitepapers.mjs`) · case/Unicode filename collisions.

## Behaviour
Default sort: known dates newest first, undated after, then title A–Z. Search covers title, authors, category and
abstract when supplied, entirely in the browser; nothing is logged. PDFs open in the browser's own viewer; no
pdf.js, no download tracking. Host file-size limits (e.g. GitHub's 100 MB per-file limit) must be checked before uploading large files.
Tested: PDF-01…05 (empty state, 16 fixture PDFs incl. long and Unicode names, search, MIME type, removal after rebuild).

## Publishing a new paper on GitHub Pages (exact commands)
```bash
cp ~/Downloads/NEWPAPER.pdf whitepaper/            # exact filename is preserved (case, spaces, Unicode)
# optional: add an entry keyed "NEWPAPER.pdf" to whitepaper/metadata.json
npm run build && npm run verify && npm run preview  # check http://127.0.0.1:4173/whitepapers/
git add whitepaper/ && git commit -m "Add whitepaper NEWPAPER" && git push origin main
```
The push changes `whitepaper/**`, which triggers `.github/workflows/static-site.yml`: it rebuilds the manifest, the
`/whitepapers/` page and the search index, runs the tests and (when deployment is enabled) publishes `dist/`.
GitHub Pages cannot list a folder at runtime — a PDF uploaded without a rebuild will not appear.
Ordering: newest cover date first, then title (unchanged from the original library behaviour).
