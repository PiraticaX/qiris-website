// Whitepapers: local search, category filter and sort. Links work without JS. No analytics.
export function initWhitepapers() {
  const root = document.querySelector('[data-wp]');
  const list = root?.querySelector('[data-wp-list]');
  if (!list) return;
  const q = root.querySelector('[data-wp-q]');
  const cat = root.querySelector('[data-wp-cat]');
  const sort = root.querySelector('[data-wp-sort]');
  const shown = root.querySelector('[data-wp-shown]');
  const none = root.querySelector('[data-wp-none]');
  const rows = [...list.children];
  const hasDates = rows.some((r) => r.dataset.date);
  if (!hasDates) { sort.value = 'title'; sort.querySelector('option[value="date"]').textContent = 'Newest first (no dates published)'; }

  const byTitle = (a, b) => a.dataset.title.localeCompare(b.dataset.title, 'en', { sensitivity: 'base' });
  const byDate = (a, b) => {
    const da = a.dataset.date, db = b.dataset.date;
    if (da && db && da !== db) return da < db ? 1 : -1;
    if (da && !db) return -1; if (!da && db) return 1;
    return byTitle(a, b);
  };
  const update = () => {
    const terms = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const c = cat ? cat.value : '';
    let n = 0;
    for (const r of rows) {
      const ok = (!c || r.dataset.cat === c) && terms.every((t) => r.dataset.text.includes(t));
      r.hidden = !ok; if (ok) n++;
    }
    [...rows].sort(sort.value === 'title' ? byTitle : byDate).forEach((r) => list.append(r));
    shown.textContent = `Showing ${n} of ${rows.length}`;
    none.hidden = n !== 0;
  };
  q.addEventListener('input', update);
  cat?.addEventListener('change', update);
  sort.addEventListener('change', update);
  root.querySelector('[data-wp-clear]')?.addEventListener('click', () => { q.value = ''; if (cat) cat.value = ''; update(); q.focus(); });
  update();
}
