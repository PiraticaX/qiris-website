// Central motion controller for the homepage chapters.
// p = clamp((scrollY - stickStart) / (chapterHeight - stageHeight)); same p → same state.
// No scroll hijacking: we only read scroll position and write SVG attributes.
import { clamp, parseFade, fadeAt, parseDraw, drawAt, parseTf, tfAt, tfString, parsePhase, phaseActive, parsePulse, pulseAt } from './scene-engine.js';

export function initScenes(motion) {
  const chapters = [...document.querySelectorAll('[data-chapter]')].map(setup);
  if (!chapters.length) return;
  const rail = new Map([...document.querySelectorAll('[data-rail-link]')].map((a) => [a.dataset.railLink, a]));
  let raf = 0, dirty = true, active = motion.active;

  function setup(sec) {
    const svg = sec.querySelector('.scene-svg');
    const els = [];
    svg.querySelectorAll('[data-draw],[data-fade],[data-tf],[data-follow],[data-pulse]').forEach((el) => {
      const e = { el };
      if (el.dataset.draw) e.draw = parseDraw(el.dataset.draw);
      if (el.dataset.fade) e.fade = parseFade(el.dataset.fade);
      if (el.dataset.tf) e.tf = parseTf(el.dataset.tf);
      if (el.dataset.pulse) e.pulse = parsePulse(el.dataset.pulse);
      if (el.dataset.follow) {
        const [id, a, b] = el.dataset.follow.split(/\s+/);
        const path = svg.querySelector('#' + CSS.escape(id));
        if (path) { e.follow = { path, a: Number(a), b: Number(b), len: null }; }
      }
      e.layer = !!el.closest('.layer, .layer-guides');
      els.push(e);
    });
    const phases = [...sec.querySelectorAll('[data-phase]')].map((li) => ({ li, ph: parsePhase(li.dataset.phase) }));
    const c = { sec, stage: sec.querySelector('.stage'), id: sec.id, still: Number(sec.dataset.still), els, phases, top: 0, span: 1, last: -1, assembled: false, visible: false };
    const toggle = sec.querySelector('[data-assemble]');
    if (toggle) {
      toggle.addEventListener('click', () => {
        c.assembled = !c.assembled;
        toggle.setAttribute('aria-pressed', String(c.assembled));
        toggle.textContent = c.assembled ? 'Exploded view' : 'Assembled view';
        c.last = -1; render(c, true);
      });
      c.toggle = toggle;
    }
    return c;
  }

  function measure() {
    for (const c of chapters) {
      const stickTop = parseFloat(getComputedStyle(c.stage).top) || 0;
      const r = c.sec.getBoundingClientRect();
      c.top = r.top + window.scrollY - stickTop;
      c.span = Math.max(1, c.sec.offsetHeight - c.stage.offsetHeight);
    }
  }

  function apply(c, p) {
    const pl = c.assembled ? 0.9 : p;
    for (const e of c.els) {
      const q = e.layer ? pl : p;
      if (e.fade) e.el.setAttribute('opacity', fadeAt(e.fade, q));
      if (e.draw) e.el.setAttribute('stroke-dashoffset', drawAt(e.draw, q));
      if (e.tf) e.el.setAttribute('transform', tfString(tfAt(e.tf, q)));
      if (e.pulse) e.el.setAttribute('stroke-dashoffset', pulseAt(e.pulse, q));
      if (e.follow) {
        const f = e.follow;
        const inRange = active && q > f.a && q < f.b;
        e.el.setAttribute('opacity', inRange ? 1 : 0);
        if (inRange) {
          if (f.len === null) f.len = f.path.getTotalLength();
          const pt = f.path.getPointAtLength(clamp((q - f.a) / (f.b - f.a)) * f.len);
          e.el.setAttribute('cx', pt.x.toFixed(2)); e.el.setAttribute('cy', pt.y.toFixed(2));
        }
      }
    }
    for (const { li, ph } of c.phases) li.classList.toggle('is-active', phaseActive(ph, p));
  }

  function render(c, force = false) {
    const p = active ? clamp((window.scrollY - c.top) / c.span) : c.still;
    const rounded = Math.round(p * 2000) / 2000;
    if (!force && rounded === c.last) return;
    c.last = rounded;
    apply(c, rounded);
  }

  function frame() {
    raf = 0;
    if (dirty) { measure(); dirty = false; }
    const vh = window.innerHeight;
    let current = null;
    for (const c of chapters) {
      const r = c.sec.getBoundingClientRect();
      c.visible = r.bottom > -vh * 0.5 && r.top < vh * 1.5;
      if (c.visible) render(c);
      else if (c.assembled) { c.assembled = false; c.toggle?.setAttribute('aria-pressed', 'false'); if (c.toggle) c.toggle.textContent = 'Assembled view'; c.last = -1; }
      if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) current = c.id;
    }
    rail.forEach((a, id) => { if (id === current) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };

  function onMode(isActive) {
    active = isActive;
    dirty = true;
    chapters.forEach((c) => { c.last = -1; });
    if (active) { window.addEventListener('scroll', schedule, { passive: true }); }
    else { window.removeEventListener('scroll', schedule); }
    // Render synchronously so the very first painted frame already shows the correct state for the
    // current scroll position (no jump from the baked poster state), then refine on the next frame.
    measure(); chapters.forEach((c) => render(c, true)); dirty = true; schedule();
  }

  window.addEventListener('resize', () => { dirty = true; schedule(); }, { passive: true });
  window.addEventListener('load', () => { dirty = true; schedule(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { dirty = true; schedule(); });
  motion.onChange(onMode);
  onMode(motion.active);

  // The first-visit entry sequence is handled by entry-gate.js + CSS (no work here).
}
