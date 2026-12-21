/* Entry-sequence gate (classic script, loaded synchronously in the home page <head> so the decision is
   made before first paint — no flash of the hero, no layout change). Progressive enhancement only:
   if this file fails to load, nothing plays and the page is unaffected.
   Plays once per browser session on a direct homepage arrival; never under reduced motion, a stored
   "still" preference, an anchor (#chapter) arrival, back/forward navigation, or unavailable storage.
   Stores one non-identifying session value: qiris-entry-seen = "1". */
(function () {
  var d = document.documentElement;
  try {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var nav = (window.performance && performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
    var seen;
    try { seen = window.sessionStorage.getItem('qiris-entry-seen') === '1'; } catch (e) { seen = true; } // no storage → don't play
    var still = false;
    try { still = window.localStorage.getItem('qiris-motion') === 'still'; } catch (e) { still = false; }
    if (reduce || seen || still || window.location.hash || nav.type === 'back_forward' || window.scrollY > 0) return;
    try { window.sessionStorage.setItem('qiris-entry-seen', '1'); } catch (e) { return; }
    d.classList.add('entry-play');
    var finished = false;
    var done = function () { if (finished) return; finished = true; d.classList.remove('entry-play', 'entry-skip'); d.classList.add('entry-done'); };
    var end = function () { if (finished) return; d.classList.add('entry-skip'); setTimeout(done, 160); };
    setTimeout(done, 1300);          // normal end (overlay is already transparent by ~1.2 s)
    setTimeout(done, 1800);          // hard safety timeout regardless of anything else
    var opts = { once: true, passive: true, capture: true };
    ['wheel', 'keydown', 'pointerdown', 'touchstart'].forEach(function (t) { window.addEventListener(t, end, opts); });
    window.addEventListener('scroll', function () { if (window.scrollY > 2) end(); }, { passive: true });
    window.addEventListener('hashchange', end, opts);
  } catch (e) {
    d.classList.remove('entry-play');
  }
})();
