# Deployment

Nothing has been deployed. Public launch is a separate owner-authorised action; no accounts, DNS or hosting were created.

## Before any public deployment
1. Owner content approval and legal checklist complete.
2. Confirm canonical host (`siteUrl`, `canonicalHostVerified`) and base path in `config/site.json`.
3. Set `release.indexing: true` to emit `sitemap.xml` and drop `noindex` (staging builds keep it false).
4. `npm run lint && npm test && npm run build && npm run verify && npm run test:e2e`.

## GitHub Pages
Official docs (checked 2026-12-21): Pages publishes static files only and does not run server-side languages; its usage
limits page says Pages “is not intended for or allowed to be used as a free web-hosting service to run your online
business”, and sites should not handle sensitive transactions. A corporate information site with an external form
service is the normal use case, but QIRIS should read the current terms and decide; heavy commercial traffic or
transactions would call for another host. Limits: published site ≤ 1 GB, soft 100 GB/month bandwidth.

**Custom domain.** A root build writes `dist/CNAME` (`qiris.in`, from `config/site.json → customDomain`); subpath builds
do not. With the Actions-based Pages deployment used here, GitHub takes the domain from *Settings → Pages → Custom
domain* — set it there to `qiris.in`, add the DNS records GitHub lists for apex domains (A/AAAA to GitHub Pages, plus a
`www` CNAME if wanted), wait for the certificate, then tick *Enforce HTTPS*. DNS has not been changed.

**Enquiry endpoint.** Set repository variable `QIRIS_PRODUCTION=true` only when `config/site.json` holds the approved
Formspree URL and review flags; the build then fails fast if anything is missing. No GitHub secrets are needed — the
form URL is public configuration, and GitHub Actions secrets must never be used as browser configuration.

### Updating your existing GitHub repository without losing history
The ZIP contains the project folder without `.git`. Copy it over a clone of your repository rather than replacing the repo:
```bash
git clone https://github.com/<owner>/<repo>.git qiris-site && cd qiris-site
git switch -c revision-2026-12                         # review on a branch
rsync -a --delete --exclude .git --exclude node_modules ../qiris-the-signal/ ./
git status                                              # review every change (see docs/CHANGE_REGISTER.md)
npm ci && npm run lint && npm test && npm run build && npm run verify
git add -A && git commit -m "QIRIS revision: legal name, statuses, whitepapers, entry sequence, hosted enquiries"
git push -u origin revision-2026-12                     # open a pull request; merge to main when approved
```
(`--delete` removes files that the revision removed; drop it if your repository holds extra files you want to keep.)
Then in *Settings → Pages* choose *Source: GitHub Actions*, and set variable `QIRIS_DEPLOY_ENABLED=true` when ready.

### Previous notes
Serves static files only (no server-side code), per GitHub's documentation. Workflow: `.github/workflows/static-site.yml`
(checkout → install → lint → unit tests → build → verify → browser tests → upload Pages artifact → deploy).
Deployment is gated by repository variable `QIRIS_DEPLOY_ENABLED=true` and the protected `github-pages` environment;
permissions are minimal. Pin actions to commit SHAs before enabling. For a project site set variable `QIRIS_BASE_PATH=/<repo>/`.
`.nojekyll` is generated; add a `CNAME` file only once the custom domain is confirmed.
GitHub Pages cannot set custom HTTP headers; the CSP is delivered as a `<meta>` tag (supported directives only — `frame-ancestors` is not enforceable via meta, so clickjacking protection there relies on the host).

## Cloudflare Pages
Build command `npm run build`, output `dist`. `dist/_headers` sets `nosniff`, referrer policy, `X-Frame-Options: DENY`, Permissions-Policy and caching (immutable for fingerprinted CSS/JS/fonts; revalidate HTML, data, PDFs). Verify headers on the live preview before marking done. Add HSTS only after HTTPS on the final domain is confirmed.

## AWS S3 + CloudFront
Private S3 bucket (no public access, no public write) behind CloudFront with Origin Access Control and TLS. Upload `dist/` (`aws s3 sync dist/ s3://bucket --delete`), set `Content-Type` correctly (PDF = `application/pdf`), configure a response-headers policy equivalent to `_headers`, and a custom error response mapping 404 → `/404.html`. Costs and configuration require owner authorisation.

## Caching and rollback
CSS/JS are fingerprinted (`site.<hash>.css`, `assets/js/<hash>/`); HTML, `assets/data/*` and PDFs should revalidate. Keep each approved `dist/` artifact (CI uploads one per run); roll back by redeploying the previous artifact. `dist/assets/data/build.json` records the revision, counts and modes; keep legal-policy versions with it.

## Domain / DNS
Owner action at the registrar: point qiris.in (and www) to the chosen host per its documentation, enable HTTPS, then set canonical redirects (www ↔ apex) where the host supports them.
