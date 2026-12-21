// Technology atlas: filter by type and domain, search titles/descriptions, preview in inspector.
export function initAtlas() {
  const root = document.querySelector('[data-atlas]');
  if (!root) return;
  const q = root.querySelector('[data-atlas-q]');
  const types = [...root.querySelectorAll('[data-atlas-type]')];
  const domain = root.querySelector('[data-atlas-domain]');
  const status = root.querySelector('[data-atlas-status]');
  const items = [...root.querySelectorAll('[data-atlas-list] > li')];
  const count = root.querySelector('[data-atlas-count]');
  const empty = root.querySelector('[data-atlas-empty]');
  const insp = root.querySelector('[data-atlas-inspector]');
  const clusters = [...document.querySelectorAll('[data-cluster]')];

  const update = () => {
    const terms = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const type = types.find((t) => t.checked)?.value || 'all';
    const dom = domain.value;
    let n = 0;
    for (const li of items) {
      const ok = (type === 'all' || li.dataset.type === type) && (dom === 'all' || li.dataset.domain === dom) && (status.value === 'all' || li.dataset.status === status.value) && terms.every((t) => li.dataset.text.includes(t));
      li.hidden = !ok; if (ok) n++;
    }
    count.textContent = `${n} of ${items.length} entries`;
    empty.hidden = n !== 0;
  };
  q.addEventListener('input', update);
  types.forEach((t) => t.addEventListener('change', update));
  domain.addEventListener('change', update);
  status.addEventListener('change', update);
  root.querySelectorAll('[data-atlas-reset]').forEach((b) => b.addEventListener('click', () => {
    q.value = ''; types[0].checked = true; domain.value = 'all'; status.value = 'all'; update(); q.focus();
  }));

  const body = insp.querySelector('.ai-body'), none = insp.querySelector('.ai-empty');
  const preview = (a) => {
    root.querySelectorAll('.is-selected').forEach((x) => x.classList.remove('is-selected'));
    a.classList.add('is-selected');
    none.hidden = true; body.hidden = false;
    body.querySelector('.ai-t').textContent = a.dataset.title;
    body.querySelector('.ai-s').textContent = 'Status · ' + a.dataset.status;
    body.querySelector('.ai-d').textContent = a.dataset.desc;
    body.querySelector('.ai-l').href = a.href;
    const d = a.closest('li').dataset.domain;
    clusters.forEach((c) => c.classList.toggle('is-on', c.dataset.cluster === d));
  };
  root.querySelectorAll('[data-atlas-item]').forEach((a) => {
    a.addEventListener('focus', () => preview(a));
    a.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') preview(a); });
  });
  update();
}
