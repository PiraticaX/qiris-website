// Pure enquiry helpers (no DOM). Unit-tested in Node.
// Delivery: HTTPS POST to an owner-approved hosted endpoint (Formspree or an owner-controlled serverless
// endpoint). There is no mail-client (mailto) path: submitting never opens an email application.
export const TOPIC_MAP = {
  studio: 'Q-Studio', crypt: 'Q-Crypt', applied: 'QIO', learning: 'Q-Learning', cortex: 'Q-CORTEX', prism: 'PRISM-5',
  comms: 'Q-Nexus', space: 'Q-Atlas', photonics: 'Photonic quantum computing hardware', computing: 'Quantum computing (general)',
  sensing: 'Quantum sensing', research: 'Research collaboration', other: 'Other'
};
export const AREAS = Object.values(TOPIC_MAP);
export const ENGAGEMENTS = ['Enterprise enquiry', 'Institutional enquiry', 'Research collaboration', 'Hardware R&D partnership', 'Education and training', 'Partnership', 'Other'];
export const TIMELINES = ['', 'Exploratory', 'Near-term', 'Later', 'Not decided'];
export const FIXED_SUBJECT = '[QIRIS Website] New project enquiry';
export const LIMITS = { name: [2, 100], email: [3, 254], organisation: [2, 150], role: [0, 100], country: [0, 80], phone: [0, 30], summary: [20, 3000] };

// Remove control characters (incl. CR/LF for single-line fields) so nothing can become a mail header.
export const clean1 = (s) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').replace(/\s+/g, ' ').trim();
export const cleanMulti = (s) => String(s ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u2028\u2029]/g, '').replace(/\n{4,}/g, '\n\n\n').trim();
const EMAIL_RE = /^[^\s@<>()"',;:\\]+@[^\s@<>()"',;:\\]+\.[^\s@<>()"',;:\\]{2,}$/;
const PHONE_RE = /^[+()0-9 .\-]{6,30}$/;
const len = (s) => [...s].length;

export function normalise(raw) {
  return {
    name: clean1(raw.name), email: clean1(raw.email).toLowerCase(), organisation: clean1(raw.organisation),
    role: clean1(raw.role), country: clean1(raw.country), phone: clean1(raw.phone), area: clean1(raw.area),
    engagement: clean1(raw.engagement), timeline: clean1(raw.timeline), summary: cleanMulti(raw.summary), consent: !!raw.consent
  };
}

export function validate(v) {
  const e = {};
  const between = (k) => len(v[k]) >= LIMITS[k][0] && len(v[k]) <= LIMITS[k][1];
  if (!between('name')) e.name = 'Enter your full name (2–100 characters).';
  if (!EMAIL_RE.test(v.email) || v.email.length > 254) e.email = 'Enter a valid email address, such as name@example.org.';
  if (!between('organisation')) e.organisation = 'Enter your organisation (2–150 characters), or “Independent researcher”.';
  if (!between('role')) e.role = 'Role must be 100 characters or fewer.';
  if (!between('country')) e.country = 'Country or region must be 80 characters or fewer.';
  if (v.phone && !PHONE_RE.test(v.phone)) e.phone = 'Enter a phone number using digits, spaces, +, ( ) or -, or leave it blank.';
  if (!AREAS.includes(v.area)) e.area = 'Choose a project or technology area.';
  if (!ENGAGEMENTS.includes(v.engagement)) e.engagement = 'Choose a type of engagement.';
  if (!TIMELINES.includes(v.timeline || '')) e.timeline = 'Choose a timeline from the list.';
  if (!between('summary')) e.summary = `Describe your project in 20–${LIMITS.summary[1]} characters.`;
  else if (/<\s*script|<\/?[a-z][^>]*>/i.test(v.summary)) e.summary = 'Please use plain text without HTML tags.';
  if (!v.consent) e.consent = 'Please acknowledge the privacy notice so QIRIS can process your enquiry.';
  return e;
}

// "[QIRIS Website] Q-Crypt | Enterprise enquiry | Example Organisation" — controlled labels + bounded organisation.
export function buildSubject(v) {
  const org = len(v.organisation) > 60 ? [...v.organisation].slice(0, 59).join('') + '…' : v.organisation;
  return clean1(`[QIRIS Website] ${v.area} | ${v.engagement} | ${org || 'Organisation not given'}`).slice(0, 160);
}

// Plain-text body in the agreed layout. Optional lines are omitted when empty (no "undefined").
export function formatBody(v, ctx = {}) {
  const opt = (label, val) => (val ? `${label}: ${val}` : null);
  return [
    'New project enquiry submitted via qiris.in', '',
    'PROJECT', `Area: ${v.area}`, `Engagement: ${v.engagement}`, '',
    'CONTACT', `Name: ${v.name}`, `Organisation: ${v.organisation}`, `Email: ${v.email}`, opt('Role', v.role), opt('Country', v.country), opt('Phone', v.phone), '',
    'REQUIREMENTS', v.summary, '',
    ...(v.timeline ? ['ADDITIONAL INFORMATION', `Timeline: ${v.timeline}`, ''] : []),
    'SUBMISSION CONTEXT', `Privacy notice version: ${ctx.noticeVersion || 'unknown'}`, `Acknowledgement: ${v.consent ? 'Privacy notice acknowledged' : 'Not acknowledged'}`, `Source: ${ctx.source || 'https://qiris.in/contact/'}`
  ].filter((x) => x !== null).join('\n');
}

// Payload for Formspree (JSON, Accept: application/json) or a compatible custom endpoint.
// `email` is used by Formspree as Reply-To; `subject` sets the notification subject where supported.
export function buildPayload(v, ctx = {}) {
  const p = {
    subject: ctx.subjectMode === 'fixed' ? FIXED_SUBJECT : buildSubject(v),
    'Project area': v.area,
    Engagement: v.engagement,
    name: v.name,
    organisation: v.organisation,
    email: v.email
  };
  if (v.role) p.role = v.role;
  if (v.country) p.country = v.country;
  if (v.phone) p.phone = v.phone;
  if (v.timeline) p.timeline = v.timeline;
  p.message = formatBody(v, ctx);
  p.notice_version = ctx.noticeVersion || 'unknown';
  p.acknowledgement = v.consent ? 'Privacy notice acknowledged' : 'Not acknowledged';
  p.source = ctx.source || 'https://qiris.in/contact/';
  p._gotcha = ctx.honeypot || '';
  return p;
}

// Interpret the provider response. Success only on an explicit acceptance.
export function interpretResponse(status, json) {
  if (status >= 200 && status < 300 && json && json.ok === true) {
    const ref = typeof json.reference === 'string' ? json.reference : (typeof json.id === 'string' ? json.id : null);
    return { state: 'accepted', reference: ref ? ref.slice(0, 80) : null };
  }
  if (status === 429) return { state: 'rate-limited' };
  if (status >= 400 && status < 500) {
    let message = null; const fields = {};
    if (json && Array.isArray(json.errors)) {
      for (const er of json.errors.slice(0, 10)) {
        const msg = typeof er?.message === 'string' ? er.message.slice(0, 200) : null;
        if (er && typeof er.field === 'string' && msg) fields[er.field] = msg; else if (msg) message = msg;
      }
    } else if (json && typeof json.error === 'string') message = json.error.slice(0, 200);
    return { state: 'rejected', message, fields };
  }
  return { state: 'unknown' };
}

export function formatText(v) { return formatBody(v, {}); }
