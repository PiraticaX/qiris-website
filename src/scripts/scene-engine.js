// Shared, pure scene engine. Used by the browser (scroll-driven state) and by the
// Node build (to bake the still/poster state into static SVG attributes).
// Deterministic: the same progress value p always produces the same state.
//
// Declarative attributes on SVG elements:
//   data-draw="a b"          stroke reveal (pathLength=1), linear in p from a to b
//   data-fade="a b c d [m]"  opacity 0→m over a..b, m→0 over c..d (use -1/2 to disable a side)
//   data-tf="p:a,b,c,d,e,f;p:..."  matrix keyframes, smooth interpolation, clamped
//   data-follow="pathId a b" position along a path (browser only)
//   data-pulse="a b L"     a red envelope of length L (fraction of the path) travelling along the path from a to b
//   data-phase="a b"         HTML element active while a <= p < b

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smooth = (t) => t * t * (3 - 2 * t);
export const ramp = (p, a, b) => (b <= a ? (p >= b ? 1 : 0) : clamp((p - a) / (b - a)));
const r4 = (n) => Math.round(n * 10000) / 10000;

export function parseFade(s) {
  const v = s.trim().split(/\s+/).map(Number);
  return { a: v[0], b: v[1], c: v.length > 2 ? v[2] : 2, d: v.length > 3 ? v[3] : 3, m: v.length > 4 ? v[4] : 1 };
}
export function fadeAt(f, p) {
  const inn = f.a < 0 ? 1 : smooth(ramp(p, f.a, f.b));
  const out = f.c > 1.5 ? 1 : 1 - smooth(ramp(p, f.c, f.d));
  return r4(f.m * Math.min(inn, out));
}
export function parseDraw(s) {
  const v = s.trim().split(/\s+/).map(Number);
  return { a: v[0], b: v[1] };
}
export function drawAt(d, p) { return r4(1 - ramp(p, d.a, d.b)); } // dashoffset with pathLength=1

export function parseTf(s) {
  return s.split(';').map((kf) => {
    const [pp, m] = kf.split(':');
    return { p: Number(pp), m: m.split(',').map(Number) };
  }).sort((x, y) => x.p - y.p);
}
export function tfAt(kfs, p) {
  if (p <= kfs[0].p) return kfs[0].m;
  const last = kfs[kfs.length - 1];
  if (p >= last.p) return last.m;
  for (let i = 0; i < kfs.length - 1; i++) {
    const k0 = kfs[i], k1 = kfs[i + 1];
    if (p >= k0.p && p <= k1.p) {
      const t = smooth(ramp(p, k0.p, k1.p));
      return k0.m.map((v, j) => r4(v + (k1.m[j] - v) * t));
    }
  }
  return last.m;
}
export const tfString = (m) => `matrix(${m.join(' ')})`;

// Travelling pulse on a pathLength=1 path: dash of length L moves from the start (t=0) to beyond the end (t=1).
// Before a / after b the dash sits outside the path (invisible), so the state is deterministic and reversible.
export function parsePulse(s) { const v = s.trim().split(/\s+/).map(Number); return { a: v[0], b: v[1], L: v[2] || 0.12 }; }
export const pulseDash = (pl) => `${pl.L} 3`;
export function pulseAt(pl, p) {
  if (p <= pl.a || p >= pl.b) return r4(pl.L + 1.5); // off-path
  const t = ramp(p, pl.a, pl.b) * (1 + pl.L);
  return r4(pl.L - t);
}

export function parsePhase(s) { const [a, b] = s.trim().split(/\s+/).map(Number); return { a, b }; }
export const phaseActive = (ph, p) => p >= ph.a && (p < ph.b || (ph.b >= 1 && p >= 1));

// Matrix helpers for scene authoring
export const M = {
  id: [1, 0, 0, 1, 0, 0],
  t: (x, y) => [1, 0, 0, 1, x, y],
  // scale s about point (px,py) applied after matrix m
  scaleAbout(m, s, px, py) {
    return [m[0] * s, m[1] * s, m[2] * s, m[3] * s, r4(m[4] * s + (1 - s) * px), r4(m[5] * s + (1 - s) * py)];
  },
  apply(m, x, y) { return [r4(m[0] * x + m[2] * y + m[4]), r4(m[1] * x + m[3] * y + m[5])]; },
  translate(m, dx, dy) { return [m[0], m[1], m[2], m[3], r4(m[4] + dx), r4(m[5] + dy)]; }
};
