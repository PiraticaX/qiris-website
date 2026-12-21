# Privacy data map (draft — requires QIRIS and counsel confirmation)

Items marked **TBC** must be confirmed by QIRIS before launch. Nothing here claims compliance.

| # | Activity | Data | Source | Purpose | Basis | Recipients / processors | Storage & location | Retention | Safeguards | Owner |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Serving pages and PDFs | IP address, time, URL, user agent, referrer (host logs) | Visitor's browser → host | Operate and secure site | TBC (counsel) | Static host (TBC: GitHub Pages / Cloudflare / AWS) | Host infrastructure, TBC region | Host default, TBC | TLS; no custom analytics; no cookies set by the site | TBC |
| 2 | *(removed)* Mail-client enquiry mode | — | — | — | — | — | — | — | — | — |
| 3 | Enquiry — hosted form (implemented; endpoint not yet configured, so nothing is collected today) | Name, email, organisation, optional role/country/phone, project area, engagement type, project description, optional timeline, acknowledgement + notice version + source page; provider adds submission time and IP | Form | Respond to enquiry; consent record | Consent | Formspree (proposed; QIRIS approval pending) → info@qiris.in mailbox | Provider + mailbox, TBC | TBC; build blocked until `retentionPolicyApproved` | Provider spam/rate limits, TLS, no secrets in code | TBC |
| 4 | Data-rights requests | Email address used, request type, request text | Visitor's own email | Handle rights/grievances | Legal obligation (TBC) | QIRIS mailbox | Mailbox | Per grievance runbook, TBC | Proportionate identity checks off-site | TBC |
| 5 | Motion preference | One value `motion`/`still` in localStorage, only after the visitor chooses | Visitor's browser | Remember display preference | Essential preference (TBC) | None — never sent | Visitor's device only | Until reset (footer button) or cleared | No identifier | — |

| 6 | Entry-sequence flag | `qiris-entry-seen = 1` in sessionStorage (home page only) | Visitor's browser | Play the opening animation once per session | Essential preference (TBC) | None — never sent | Visitor's device, cleared when the tab/browser closes | Session | No identifier | — |

**Operator:** QIRIS Private Limited (registered name confirmed 2026-12-21; CIN and registered office not yet supplied).
**Formspree facts to confirm before launch:** contracting entity, storage location, retention setting, sub-processors, transfer safeguards, DPA. None are asserted on the site.

**Not processed by the site:** analytics, advertising pixels, fingerprinting, session replay, third-party fonts/CDNs, maps, video embeds, CAPTCHAs, cookies.
**Transfers:** depend on host and mailbox providers — TBC; the site does not claim data stays in India.
**Breach response:** see `docs/GRIEVANCE_RUNBOOK.md` §Incidents; Rule 7 notifications apply when operative (counsel to confirm).
