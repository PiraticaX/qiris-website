// Header behaviour, directory dialog and static search (query never leaves the browser).
export function initNavigation() {
  const header = document.querySelector('[data-header]');
  const dialog = document.getElementById('directory');
  const opener = document.querySelector('[data-menu-open]');
  const base = document.body.dataset.base || '/';

  // Compact header on downward scroll; never while focus is inside it or the directory is open.
  let lastY = window.scrollY, ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const focusInside = header.contains(document.activeElement);
      const compact = y > 120 && y > lastY && !focusInside && !(dialog && dialog.open);
      if (y < 120 || y < lastY - 4) header.classList.remove('is-compact');
      else if (compact) header.classList.add('is-compact');
      lastY = y; ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', () => header.classList.remove('is-compact'));

  if (!dialog || typeof dialog.showModal !== 'function' || !opener) return; // no-JS/old browsers: Menu stays a link to the atlas

  const groupBtns = [...dialog.querySelectorAll('[data-dir-group]')];
  const panels = [...dialog.querySelectorAll('[data-dir-panel]')];
  const narrow = window.matchMedia('(max-width: 860px)');
  const showGroup = (id) => {
    groupBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dirGroup === id)));
    panels.forEach((p) => p.classList.toggle('is-active', p.dataset.dirPanel === id));
  };
  const setNarrow = () => panels.forEach((p, i) => { p.open = narrow.matches ? i === 0 : true; });
  setNarrow(); narrow.addEventListener('change', setNarrow);
  // Pre-select the group for the current section
  const sec = location.pathname.slice(base.length).split('/')[0];
  const map = { technologies: 'technologies', systems: 'systems', hardware: 'hardware', research: 'research', whitepapers: 'research', industries: 'industries', about: 'company', news: 'company', careers: 'company', 'work-with-us': 'company' };
  if (map[sec]) showGroup(map[sec]);
  groupBtns.forEach((b) => {
    b.addEventListener('click', () => showGroup(b.dataset.dirGroup));
    b.addEventListener('focus', () => showGroup(b.dataset.dirGroup));
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showGroup(b.dataset.dirGroup); });
  });

  let restoreTo = null;
  opener.addEventListener('click', (e) => {
    e.preventDefault();
    restoreTo = document.activeElement;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
  });
  const close = () => dialog.close();
  dialog.querySelector('[data-menu-close]').addEventListener('click', close);
  dialog.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    (restoreTo && document.contains(restoreTo) ? restoreTo : opener).focus();
  });
  dialog.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });

  // Static search over the generated route index
  const input = dialog.querySelector('[data-dir-search]');
  const out = dialog.querySelector('[data-dir-results]');
  const count = dialog.querySelector('[data-dir-count]');
  let index = null, failed = false;
  const load = async () => {
    if (index || failed) return;
    try {
      const res = await fetch(base + 'assets/data/search-index.json', { credentials: 'same-origin' });
      if (!res.ok) throw new Error(String(res.status));
      index = await res.json();
    } catch { failed = true; count.textContent = 'Search is unavailable here. Use the lists below or the Technology atlas.'; }
  };
  input.addEventListener('focus', load, { once: true });
  input.addEventListener('input', async () => {
    await load();
    if (!index) return;
    const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    out.replaceChildren();
    if (!terms.length) { count.textContent = ''; return; }
    const hits = index.filter((r) => terms.every((t) => r.k.includes(t))).slice(0, 12);
    count.textContent = hits.length ? `${hits.length}${hits.length === 12 ? '+' : ''} result${hits.length === 1 ? '' : 's'}` : 'No pages match. Try a broader term.';
    for (const r of hits) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = base + r.p.replace(/^\//, '');
      a.textContent = r.t;
      const d = document.createElement('span'); d.className = 'rd'; d.textContent = r.d;
      a.append(d); li.append(a); out.append(li);
    }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { const f = out.querySelector('a'); if (f) { e.preventDefault(); f.focus(); } }
  });
  out.addEventListener('keydown', (e) => {
    const links = [...out.querySelectorAll('a')]; const i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && i < links.length - 1) { e.preventDefault(); links[i + 1].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
  });
}
