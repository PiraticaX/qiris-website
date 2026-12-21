// Component hotspots: neutral outline → hover/focus brightens one part → select shows annotation.
// Buttons are the accessible controls; SVG parts mirror them for pointer users. Nothing navigates
// on inspect; each note carries a separate detail link.
export function initInspectors() {
  document.querySelectorAll('[data-inspector]').forEach((insp) => {
    const root = insp.closest('.chapter, .art-fig');
    if (!root) return;
    const btns = [...insp.querySelectorAll('[data-part-btn]')];
    const notes = [...insp.querySelectorAll('[data-note-for]')];
    const empty = insp.querySelector('[data-note-empty]');
    const parts = [...root.querySelectorAll('.scene-svg [data-part]')];
    let selected = null;

    // Hover previews are visual only; aria-pressed reflects the committed selection.
    const show = (id) => {
      root.classList.toggle('is-inspecting', !!id);
      parts.forEach((p) => p.classList.toggle('is-selected', p.dataset.part === id));
      btns.forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.partBtn === selected)); b.classList.toggle('is-preview', b.dataset.partBtn === id && id !== selected); });
      notes.forEach((n) => { n.hidden = n.dataset.noteFor !== id; });
      if (empty) empty.hidden = !!id;
    };
    const select = (id) => { selected = selected === id ? null : id; show(selected); };

    btns.forEach((b) => {
      b.addEventListener('click', () => select(b.dataset.partBtn));
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(b.dataset.partBtn); });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(selected); });
    });
    parts.forEach((p) => {
      const id = p.dataset.part;
      if (!btns.some((b) => b.dataset.partBtn === id)) return;
      p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(id); });
      p.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') show(selected); });
      p.addEventListener('click', () => select(id));
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && selected) { selected = null; show(null); } });
  });
}
