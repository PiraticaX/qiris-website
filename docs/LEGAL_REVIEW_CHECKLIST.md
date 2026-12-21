# Pre-launch legal acceptance checklist

**`legalReviewStatus: pending`** (`config/legal-review.json`). This checklist is separate from automated tests.
The site must not be presented as legally compliant or certified. Draft pages carry a visible “Draft — pending QIRIS legal and privacy review” banner and are `noindex`.

**Revision 2026-12-21:** registered name *QIRIS Private Limited* confirmed by the owner and applied (item 1 partly done:
CIN and registered office still missing). Enquiries now go to a hosted form provider (Formspree proposed); privacy and
terms drafts updated (v draft-0.2). Pending flags were **not** cleared.

DPDP status checked 2026-12-21 against official/primary sources and current reporting: DPDP Rules 2025 notified
13/14 Nov 2025 (G.S.R. 846(E)); Rules 1, 2, 17–21 in force from publication; Rule 4 after 12 months; Rules 3, 5–16,
22–23 eighteen months after publication (≈ 13 May 2027). MeitY consulted in Jan 2026 on compressing this to 12 months
(13 Nov 2026); secondary sources dated Oct 2026 report that no amendment had been notified. **Counsel must confirm
whether any amendment has since been notified — if it has, the notice/consent obligations may already apply.**
Sources: india code (Act), meity.gov.in (G.S.R. 843(E), 846(E)), PIB backgrounder 17 Nov 2025.

Legal baseline consulted for drafting (official sources, links checked 2026-12-21; re-verify at launch):
DPDP Act 2023 (India Code) · G.S.R. 843(E) commencement notification (13 Nov 2025; principal obligations commence May 2027) · G.S.R. 846(E) DPDP Rules 2025.

| # | Item | Owner | Evidence required | Review date | Result |
|---|---|---|---|---|---|
| 1 | Verified legal entity name, registration, registered office (if different from HQ) | QIRIS | Registration documents | 2026-12-21 | name confirmed (QIRIS Private Limited); CIN + registered office pending |
| 2 | Authorised privacy/grievance contact and response period (≤ 90 days if Rule 14 applies) | QIRIS | Named role, written SLA | | pending |
| 3 | Hosting (GitHub Pages), mailbox and form provider (Formspree proposed): identity, role, contract/DPA, storage region | QIRIS | Signed terms, config screenshots | | pending |
| 4 | Purpose-specific notice and consent wording (enquiry form, privacy policy) | Counsel | Approved text + version id | | pending |
| 5 | Applicable commencement dates and multilingual access pathway (Eighth Schedule languages) | Counsel | Written opinion; human-verified translations if required | | pending |
| 6 | Retention and deletion schedule incl. logs and backups | QIRIS + counsel | Approved schedule | | pending |
| 7 | Security safeguards and incident/breach procedure (Rule 7 when operative) | QIRIS | Runbook, MFA evidence | | pending |
| 8 | Rights and grievance workflow operational | QIRIS | Test request handled end-to-end | | pending |
| 9 | Cross-border transfers analysis | Counsel | Opinion | | pending |
| 10 | Children: enquiries limited to adults/representatives; no child data solicited | Counsel | Opinion | | pending |
| 11 | Accessibility statement accurate | QIRIS | Review against test evidence | | pending |
| 12 | Terms: governing law, venue, liability, indemnity wording (bracketed placeholders in §10, §11) | Counsel | Approved terms | | pending |
| 13 | Forms operational and tested by owner (REV-19 live mailbox test, see ENQUIRY_SETUP.md step 8) | QIRIS | Mailbox receipt record | | pending — implemented, awaiting endpoint |
| 14 | No non-essential tracking (confirmed by PRIV-01 network audit) | Engineering | `tests/results/browser-results.json` | 2026-12-21 | pass (automated) |
| 15 | No unlicensed assets (see LICENSES.md, ASSET_REGISTER.md) | Engineering | Registers | 2026-12-21 | pass (self-assessed) |
| 16 | Effective dates and versions set on publication | Counsel | Version table | | pending |
| 17 | Counsel sign-off | Counsel | Signed memo (kept outside repo) | | pending |

On approval: set flags in `config/legal-review.json`, add effective dates/versions, remove bracketed drafting notes in `content/legal.mjs`, rebuild, and keep the legal version alongside the deployment revision (`dist/assets/data/build.json`).
