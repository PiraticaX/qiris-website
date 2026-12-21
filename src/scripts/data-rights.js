// Data-rights helper: prepares an email with only the request type in the subject.
// No personal data is placed in the URL; nothing is stored or sent by the website.
export function initDataRights() {
  const form = document.querySelector('[data-rights]');
  if (!form) return;
  const sel = form.querySelector('[data-rights-subject]');
  const status = form.querySelector('[data-rights-status]');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = sel.options[sel.selectedIndex].text.replace(/[\r\n]/g, '');
    const body = 'Request type: ' + label + '\n\nThe email address I used with QIRIS:\n\nMy request (please keep it short; do not include ID documents or passwords):\n';
    window.location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Data rights request: ' + label)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
    status.textContent = 'Your email draft is ready; please complete it and send it from your mail application. If nothing opened, email ' + form.dataset.email + ' directly.';
  });
}
