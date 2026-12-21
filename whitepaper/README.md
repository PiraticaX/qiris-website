# whitepaper/ — owner instructions (not published)

Only this folder's top-level `.pdf` files are published, after a build.

1. Check every PDF is approved for public release: remove confidential content and unnecessary
   document metadata (author names, internal paths, comments), and confirm you hold the rights.
   A signature check is not malware scanning — scan files with your organisation's tools.
2. Copy the PDFs here. Spaces and Unicode in filenames are fine.
3. Optionally describe each file in `metadata.json` (keyed by exact filename). Unknown fields warn.
4. Run `npm run build`, then `npm run preview` and open `/whitepapers/` to check the list and count.
5. Deploy `dist/` (CI rebuilds automatically on changes under `whitepaper/**`).

Excluded automatically: hidden files, names starting `_draft-`, entries with `"publish": false`,
symlinks, subfolders, non-PDF content and files over the size limit (100 MB by default).
Excluded files are never copied to `dist/`. Anything that IS copied to a public host is publicly
readable, even if not listed — never place private PDFs in this folder.

Approved categories: Quantum computing, Photonics, Cryptography, Communication, Sensing, Space,
Applied computing, Engineering, Research methods, Company.
