// Project enquiry form — in-place HTTPS submission to the configured hosted endpoint.
// States: idle → validating → submitting → accepted | rejected | rate-limited | unknown (timeout/network) | offline,
// plus "unavailable" when no endpoint is configured. Never opens a mail client; never fakes success.
// Form data lives only in memory: no storage, cookies, URL parameters, analytics or console logging.
import { TOPIC_MAP, normalise, validate, buildPayload, formatText, interpretResponse } from './enquiry-core.js';

export function initEnquiry() {
  const form = document.querySelector('[data-enquiry]');
  if (!form) return;
  const endpoint = form.dataset.endpoint || '';
  const statusEl = form.querySelector('[data-status]');
  const summaryBox = document.querySelector('[data-err-summary]');
  const submit = form.querySelector('[data-submit]');
  const submitLabel = submit.querySelector('.btn-label');
  const fallback = form.querySelector('[data-copy-fallback]');
  const retryBox = form.querySelector('[data-retry]');
  const fieldIds = { name: 'f-name', email: 'f-email', organisation: 'f-organisation', role: 'f-role', country: 'f-country', phone: 'f-phone', area: 'f-area', engagement: 'f-type', timeline: 'f-timeline', summary: 'f-summary', consent: 'f-consent' };
  const touched = new Set();
  let busy = false;
  let lastOutcomeUnknown = false;

  // Context topic from a fixed enum only (never personal data in the URL).
  const topic = new URLSearchParams(location.search).get('topic');
  if (topic && Object.hasOwn(TOPIC_MAP, topic)) {
    form.elements.area.value = TOPIC_MAP[topic];
    const chip = document.querySelector('[data-topic-chip]');
    if (chip && topic !== 'other') { chip.textContent = `Topic: ${TOPIC_MAP[topic]}`; chip.hidden = false; }
  }

  const counter = form.querySelector('[data-count]');
  const sum = form.elements.summary;
  const max = Number(sum.getAttribute('maxlength')) || 3000;
  const updateCount = () => { counter.textContent = `${max - [...sum.value].length} characters remaining`; };
  sum.addEventListener('input', updateCount); updateCount();

  const read = () => normalise({
    name: form.elements.name.value, email: form.elements.email.value, organisation: form.elements.organisation.value,
    role: form.elements.role.value, country: form.elements.country.value, phone: form.elements.phone.value,
    area: form.elements.area.value, engagement: form.elements.engagement.value, timeline: form.elements.timeline.value,
    summary: sum.value, consent: form.elements.consent.checked
  });

  function showErrors(errors) {
    for (const [k, id] of Object.entries(fieldIds)) {
      const input = document.getElementById(id);
      const err = document.getElementById(id + '-err');
      if (!err) continue;
      const msg = errors[k];
      err.hidden = !msg; err.textContent = msg || '';
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        const ids = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)); ids.add(err.id);
        input.setAttribute('aria-describedby', [...ids].join(' '));
      } else input.removeAttribute('aria-invalid');
    }
  }
  // Errors appear on submit; a field's error clears as soon as it is fixed (no layout shift on blur).
  const onEdit = (e) => {
    const k = Object.entries(fieldIds).find(([, id]) => id === e.target.id)?.[0];
    if (!k || !touched.has(k)) return;
    if (!validate(read())[k]) { const err = document.getElementById(fieldIds[k] + '-err'); if (err && !err.hidden) { err.hidden = true; err.textContent = ''; e.target.removeAttribute('aria-invalid'); } }
  };
  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);

  function errorSummary(errors) {
    const keys = Object.keys(errors);
    summaryBox.hidden = !keys.length;
    const ul = summaryBox.querySelector('ul'); ul.replaceChildren();
    for (const k of keys) {
      const li = document.createElement('li'); const a = document.createElement('a');
      a.href = '#' + (fieldIds[k] || 'f-name'); a.textContent = errors[k];
      a.addEventListener('click', (ev) => { ev.preventDefault(); document.getElementById(fieldIds[k] || 'f-name').focus(); });
      li.append(a); ul.append(li);
    }
    if (keys.length) summaryBox.focus();
  }

  const say = (msg, kind = 'ok', role = 'status') => {
    statusEl.setAttribute('role', role);
    statusEl.replaceChildren(); const p = document.createElement('p'); p.className = kind; p.textContent = msg; statusEl.append(p);
  };
  const setBusy = (on) => {
    busy = on; submit.disabled = on; form.setAttribute('aria-busy', String(on));
    submit.classList.toggle('is-sending', on);
    submitLabel.textContent = on ? 'Submitting enquiry…' : 'Submit enquiry';
  };

  async function send(v) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), Number(form.dataset.timeout) || 15000);
    try {
      const res = await fetch(endpoint, {
        method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'strict-origin-when-cross-origin', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(buildPayload(v, { subjectMode: form.dataset.subjectMode, noticeVersion: form.dataset.noticeVersion, source: location.origin + location.pathname, honeypot: form.elements._gotcha.value }))
      });
      let json = null; try { json = await res.json(); } catch { json = null; }
      return interpretResponse(res.status, json);
    } catch { return { state: 'unknown' }; } finally { clearTimeout(timer); }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return; // duplicate-click guard
    if (!endpoint) { say(`Online submission is not available yet. Please email ${form.dataset.email} — your details are still in the form and can be copied.`, 'bad', 'alert'); return; }
    const v = read();
    const errors = validate(v);
    Object.keys(fieldIds).forEach((k) => touched.add(k));
    showErrors(errors); errorSummary(errors);
    if (Object.keys(errors).length) { say('Please correct the highlighted fields.', 'bad', 'alert'); return; }
    if (lastOutcomeUnknown && !window.confirm('Your previous attempt may already have reached QIRIS. Send it again?')) return;
    if (!navigator.onLine) { say(`You appear to be offline. Nothing was sent. Reconnect and submit again, or email ${form.dataset.email}.`, 'bad', 'alert'); return; }

    setBusy(true); retryBox.hidden = true; say('Submitting enquiry…');
    const result = await send(v);
    setBusy(false);
    lastOutcomeUnknown = result.state === 'unknown';
    if (result.state === 'accepted') {
      form.reset(); updateCount(); touched.clear(); summaryBox.hidden = true;
      say(`Your enquiry has been submitted to QIRIS.${result.reference ? ` Reference: ${result.reference}.` : ''} We will reply to the email address you provided.`);
      statusEl.focus();
    } else if (result.state === 'rejected') {
      const fe = {};
      for (const [f, m] of Object.entries(result.fields || {})) { const k = f === 'organisation' ? 'organisation' : f === 'message' ? 'summary' : f; if (fieldIds[k]) fe[k] = m; }
      if (Object.keys(fe).length) { showErrors(fe); errorSummary(fe); }
      say(`Your enquiry was not accepted${result.message ? `: ${result.message}` : ''}. Your details are still in the form — please check them and submit again, or email ${form.dataset.email}.`, 'bad', 'alert');
    } else if (result.state === 'rate-limited') {
      say(`Too many submissions were received from this connection. Nothing more was sent. Please wait a few minutes, or email ${form.dataset.email}.`, 'bad', 'alert');
    } else {
      say(`Submission status unknown — the connection failed or timed out, so we cannot tell whether QIRIS received it. Please check before resending, or email ${form.dataset.email}.`, 'bad', 'alert');
      retryBox.hidden = false;
    }
  });

  form.querySelector('[data-copy]').addEventListener('click', async () => {
    const text = formatText(read());
    try {
      if (!navigator.clipboard || !window.isSecureContext) throw new Error('no clipboard');
      await navigator.clipboard.writeText(text);
      fallback.hidden = true;
      say('Copied. You can paste it into an email to ' + form.dataset.email + '.');
    } catch {
      fallback.value = text; fallback.hidden = false; fallback.focus(); fallback.select();
      say('Copy is not available here. The text is selected below — copy it with your keyboard.', 'bad');
    }
  });

  form.querySelector('[data-clear]').addEventListener('click', () => {
    const hasContent = ['name', 'email', 'organisation', 'role', 'country', 'phone', 'summary'].some((k) => form.elements[k].value.trim());
    if (hasContent && !window.confirm('Clear everything you have entered in this form?')) return;
    form.reset(); updateCount(); touched.clear(); showErrors({}); summaryBox.hidden = true; fallback.hidden = true; fallback.value = ''; retryBox.hidden = true; lastOutcomeUnknown = false;
    say('The form has been cleared.');
  });
}
