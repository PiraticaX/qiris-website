# Project enquiry setup — in-place submission to info@qiris.in

**Status: implemented, awaiting endpoint and owner verification.** The form submits in place over HTTPS to a hosted
endpoint. It never opens a mail application. With no endpoint configured (the state of this repository), the contact
page says plainly that online submission is not available yet, disables the Submit button and shows info@qiris.in.

## Why an extra service is needed
GitHub Pages serves static files only and runs no server-side code. A browser cannot send email securely by itself:
SMTP passwords or email-API keys in website JavaScript would be public. So a hosted form service (recommended:
**Formspree**) or an owner-controlled HTTPS serverless endpoint receives the submission and emails it to info@qiris.in.
The website stays static; this endpoint is its only live dependency.

## Owner steps (Formspree) — nothing below has been done on your behalf
1. **Review and approve the provider.** Read Formspree's current terms, privacy policy and data-processing terms;
   confirm storage location, retention controls, sub-processors and whether the plan you choose supports what you need.
   Record the decision in `docs/PRIVACY_DATA_MAP.md` and `docs/LEGAL_REVIEW_CHECKLIST.md`.
2. **Create the form** in a QIRIS-owned Formspree account (use a role login, MFA on). Set the notification
   destination to **info@qiris.in** and complete Formspree's recipient verification for that address.
3. **Restrict and protect it** in the Formspree dashboard: allowed domain(s) `qiris.in` (and the repository subpath
   domain if you will test there), spam filtering on; leave reCAPTCHA off unless privacy-reviewed (the site already
   sends a `_gotcha` honeypot field). Set a retention period that matches your approved schedule.
4. **Copy the public form URL**, which looks like `https://formspree.io/f/abcd1234`. This ID is public; it is not a secret.
5. **Edit `config/site.json`** (only this file holds the setting):
   ```json
   "enquiry": {
     "deliveryMode": "hosted",
     "provider": "Formspree",
     "endpoint": "https://formspree.io/f/abcd1234",
     "recipient": "info@qiris.in",
     "providerConfigured": true,
     "privacyReviewed": true,
     "retentionReviewed": true,
     "deliveryVerified": false,
     "subjectMode": "dynamic",
     "noticeVersion": "notice-1.0",
     "requestTimeoutMs": 15000
   }
   ```
   Set the three review flags to `true` only once those reviews are actually complete. `recipient` is informational:
   routing is enforced inside the Formspree account, and the browser cannot choose or override it.
6. **Approve the notice:** in `config/legal-review.json` set `enquiryNotice.approved: true` and the matching version,
   after counsel signs off the wording in `src/templates/render.mjs` (contact notice) and `content/legal.mjs` (privacy policy).
7. **Build and preview:** `npm run build && npm run preview`, open http://127.0.0.1:4173/contact/. The page now says the
   enquiry is submitted through Formspree, and the Content-Security-Policy automatically allows exactly
   `https://formspree.io` in `connect-src` and `form-action` (nothing else).
8. **Authorised live test (REV-19).** Deploy to the real origin, then submit one synthetic enquiry (e.g. name “QIRIS
   test”, organisation “Delivery test”, no personal data). Confirm in the info@qiris.in inbox:
   - the email arrives; subject reads `[QIRIS Website] <Area> | <Engagement> | Delivery test` (if Formspree does not
     apply the `subject` field on your plan, set `"subjectMode": "fixed"` — subject becomes `[QIRIS Website] New project
     enquiry` and area/engagement remain at the top of the body);
   - the body lists the fields in order, including the formatted `message` block (PROJECT / CONTACT / REQUIREMENTS / …);
   - **Reply** goes to the visitor email (Formspree uses the `email` field as Reply-To — documented as available on all plans);
   - the browser stayed on the contact page and showed “Your enquiry has been submitted to QIRIS.”
   Then also check one failure path (e.g. temporarily disable the form) shows an error, not success.
9. Set `"deliveryVerified": true`, record date/evidence in `docs/TEST_EVIDENCE.md`, rebuild with
   `npm run build:production` (the build refuses production if any required flag is missing) and deploy.

## Alternative: owner-controlled serverless endpoint
Keep the same front-end contract and put the URL in `enquiry.endpoint` with `"provider": "<your service name>"`.
The endpoint must: accept `POST application/json` from the allowed origin(s) only; enforce the same required fields,
enums and length limits server-side; cap body size (e.g. 16 KB); rate-limit per IP; drop requests whose `_gotcha` is
non-empty; strip CR/LF from anything used in headers; send mail with its own authenticated sender, `Reply-To` = the
validated visitor email and the fixed recipient info@qiris.in; escape values in any HTML template; keep mail
credentials in the platform's secret manager (never in this repository, `dist/`, GitHub Actions logs or artifacts);
return `{"ok": true, "reference": "<id>"}` on acceptance, `{"errors": [{"field", "message"}]}` with 4xx on
validation failure and 429 when rate-limited; log without personal data; rotate credentials and monitor failures.

## Front-end contract (implemented in `src/scripts/enquiry-core.js` and `enquiry.js`)
Request: `POST` to the endpoint, `Content-Type: application/json`, `Accept: application/json`, `credentials: omit`.
Body (in this order): `subject`, `Project area`, `Engagement`, `name`, `organisation`, `email`, optional `role`,
`country`, `phone`, `timeline`, then `message` (the formatted plain-text body), `notice_version`, `acknowledgement`,
`source`, `_gotcha`. Empty optional fields are omitted — no “undefined”.

| Response | Visitor sees | Form data |
|---|---|---|
| 2xx with `{"ok": true}` | “Your enquiry has been submitted to QIRIS.” (+ reference only if returned) | cleared |
| 4xx with `errors[]` | “not accepted” + field messages next to the fields | kept |
| 429 | “Too many submissions… nothing more was sent” | kept |
| 5xx, timeout (15 s), network failure, 2xx without `ok:true` | “Submission status unknown… check before resending” + guidance | kept; a resend asks for confirmation |
| offline (detected before sending) | “You appear to be offline. Nothing was sent.” | kept |
| no endpoint configured | “Online submission is not available yet” + info@qiris.in; Submit disabled | kept in memory |

Submit is disabled with “Submitting enquiry…” and a small red transmission marker while a request is in flight
(duplicate-click guard). Data is never written to storage, cookies, the URL, analytics or the console.
The wording says **submitted**, never “received in your inbox”: HTTP acceptance is not inbox delivery.

## Tests
`npm run test:e2e` → FORM-00 (unconfigured state) and FORM-01..08 (mocked endpoint on a `.invalid` host, built with
`QIRIS_ALLOW_TEST_ENDPOINT=1`, which the normal build refuses). Unit tests cover subject/payload/response handling and
the release guards. **Mocked evidence is not delivery evidence.**
