// Tiny SVG string builder that bakes the engine state for a given still progress value,
// so every scene renders a meaningful poster without JavaScript.
import { parseFade, fadeAt, parseDraw, drawAt, parseTf, tfAt, tfString, parsePulse, pulseAt, pulseDash } from '../scripts/scene-engine.js';

let STILL = 0.5;
export const setStill = (p) => { STILL = p; };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function h(tag, attrs = {}, ...children) {
  const a = { ...attrs };
  if (a['data-draw']) {
    a.pathLength = '1';
    a['stroke-dasharray'] = '1 1';
    a['stroke-dashoffset'] = String(drawAt(parseDraw(a['data-draw']), STILL));
  }
  if (a['data-pulse']) {
    const pl = parsePulse(a['data-pulse']);
    a.pathLength = '1';
    a['stroke-dasharray'] = pulseDash(pl);
    a['stroke-dashoffset'] = String(pulseAt(pl, STILL));
  }
  if (a['data-fade']) a.opacity = String(fadeAt(parseFade(a['data-fade']), STILL));
  if (a['data-tf']) a.transform = tfString(tfAt(parseTf(a['data-tf']), STILL));
  if (a['data-follow']) a.opacity = a.opacity ?? '0';
  const attrStr = Object.entries(a).filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
  const kids = children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false).join('');
  return kids || ['g', 'text', 'svg', 'tspan', 'clipPath', 'defs', 'mask', 'title', 'desc'].includes(tag)
    ? `<${tag}${attrStr}>${kids}</${tag}>` : `<${tag}${attrStr}/>`;
}
export const text = (s) => esc(s);
export const tfAttr = (kfs) => kfs.map(([p, m]) => `${p}:${m.join(',')}`).join(';');

// Common primitives
export const line = (x1, y1, x2, y2, cls = 'w', extra = {}) => h('line', { x1, y1, x2, y2, class: cls, ...extra });
export const rect = (x, y, w, hh, cls = 'w', extra = {}) => h('rect', { x, y, width: w, height: hh, class: cls, ...extra });
export const path = (d, cls = 'w', extra = {}) => h('path', { d, class: cls, ...extra });
export const circle = (cx, cy, r, cls = 'w', extra = {}) => h('circle', { cx, cy, r, class: cls, ...extra });
export const label = (x, y, s, extra = {}) => h('text', { x, y, class: 'lbl', ...extra }, text(s));
export const poly = (pts, cls = 'w', extra = {}) => h('polygon', { points: pts.map((p) => p.join(',')).join(' '), class: cls, ...extra });
// S-bend between two points (horizontal tangents)
// Pulse overlay: a brighter short red envelope on top of an existing path
export const pulse = (d, a, b, L = 0.1, extra = {}) => h('path', { d, class: 's pulse', 'data-pulse': `${a} ${b} ${L}`, ...extra });
export const sbend = (x0, y0, x1, y1) => { const mx = (x0 + x1) / 2; return `C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`; };
