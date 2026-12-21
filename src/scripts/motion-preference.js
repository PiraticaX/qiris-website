// Motion / Still view. Stores ONE non-identifying value ("motion" | "still") in localStorage,
// and only after the visitor explicitly chooses. Disclosed in the Privacy Policy.
const KEY = 'qiris-motion';
const listeners = new Set();

function readPref() { try { const v = localStorage.getItem(KEY); return v === 'motion' || v === 'still' ? v : null; } catch { return null; } }
function writePref(v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch { /* storage unavailable: preference lasts for this page only */ } }

export function initMotion() {
  const root = document.documentElement;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqLayout = window.matchMedia('(min-width: 901px) and (min-height: 620px)');
  let pref = readPref();

  const state = {
    get wantsMotion() { return pref ? pref === 'motion' : !mqReduce.matches; },
    get layoutAllows() { return mqLayout.matches; },
    get active() { return this.wantsMotion && this.layoutAllows; },
    onChange(fn) { listeners.add(fn); },
    set(v) { pref = v; writePref(v); apply(); }
  };

  const toggles = document.querySelectorAll('[data-motion-toggle]');
  const resets = document.querySelectorAll('[data-motion-reset]');

  function apply() {
    const active = state.active;
    root.classList.toggle('motion', active);
    root.classList.toggle('still', !active);
    toggles.forEach((b) => {
      b.hidden = !state.layoutAllows;
      b.setAttribute('aria-pressed', String(!state.wantsMotion));
      b.querySelector('.mt-label').textContent = state.wantsMotion ? 'Still view' : 'Motion view';
      b.setAttribute('aria-label', state.wantsMotion ? 'Switch to still view (stop animation)' : 'Switch to motion view');
    });
    resets.forEach((b) => { b.hidden = !pref; });
    listeners.forEach((fn) => fn(active));
  }

  toggles.forEach((b) => b.addEventListener('click', () => state.set(state.wantsMotion ? 'still' : 'motion')));
  resets.forEach((b) => b.addEventListener('click', () => state.set(null)));
  mqReduce.addEventListener('change', apply);
  mqLayout.addEventListener('change', apply);
  apply();
  return state;
}
