// Optional decorative red dot that follows a fine pointer. The native pointer is never hidden.
export function initCursor(motion) {
  const dot = document.querySelector('.cursor-dot');
  if (!dot || !window.matchMedia('(pointer: fine)').matches) return;
  const root = document.documentElement;
  let x = -50, y = -50, raf = 0;
  const draw = () => { raf = 0; dot.style.transform = `translate3d(${x + 10}px, ${y + 14}px, 0)`; };
  const enabled = () => motion.active;
  root.classList.toggle('has-cursor', enabled());
  motion.onChange(() => root.classList.toggle('has-cursor', enabled()));
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !enabled()) return;
    x = e.clientX; y = e.clientY;
    const t = e.target;
    const hide = t.closest && (t.closest('input, textarea, select, [contenteditable]') || e.buttons !== 0);
    dot.classList.toggle('on', !hide);
    if (!raf) raf = requestAnimationFrame(draw);
  }, { passive: true });
  document.addEventListener('pointerleave', () => dot.classList.remove('on'));
  document.addEventListener('selectionchange', () => { if (String(window.getSelection())) dot.classList.remove('on'); });
}
