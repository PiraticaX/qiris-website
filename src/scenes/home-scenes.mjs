// The Signal — eight homepage acts. Original SVG artwork, authored procedurally.
// viewBox 0 0 800 600 for every scene; the red connector enters at x=560 from the top
// and leaves at x=560 through the bottom, so consecutive scenes join into one line.
import { h, setStill, line, rect, path, circle, label, poly, sbend, tfAttr, pulse } from './svg.mjs';
import { programmeById } from '../../content/programmes.mjs';
const st = (id) => programmeById(id).status;
import { M } from '../scripts/scene-engine.js';

const X = 560; // connector column
const entry = (toY) => path(`M${X} -420 V${toY}`, 's conn', { 'data-fade': '-1 -1 0.14 0.24' });
const exit = (d, a = 0.86) => path(d, 's conn', { 'data-draw': `${a} 1` });
const part = (id, anchor, ...kids) => h('g', { class: 'part', 'data-part': id }, ...kids,
  circle(anchor[0], anchor[1], 5, 'part-dot'));

// ---------------------------------------------------------------- ACT 0 · ORIGIN (photonic chip)
function origin(P) {
  setStill(P ?? 0.6);
  const TOP = [1.25, 0, 0, 1.25, 75, 162.5];
  const ISO = M.scaleAbout([0.84, -0.36, 0.46, 0.40, 131, 350], 1.18, 400, 300);
  const out = M.apply(ISO, 520, 160);
  const ZOOM = M.scaleAbout(ISO, 1.35, out[0], out[1]);
  const kf = tfAttr([[0.35, TOP], [0.6, ISO], [0.66, ISO], [0.82, ZOOM]]);
  const A = `M52 70 H120 ${sbend(120, 70, 180, 102)} H250 ${sbend(250, 102, 310, 70)} H350 ${sbend(350, 70, 400, 102)} H440 ${sbend(440, 102, 480, 60)}`;
  const B = `M52 150 H120 ${sbend(120, 150, 180, 118)} H250 ${sbend(250, 118, 310, 150)} H350 ${sbend(350, 150, 400, 118)} H440 ${sbend(440, 118, 480, 160)}`;
  const RED = `M52 70 H120 ${sbend(120, 70, 180, 102)} H250 ${sbend(250, 102, 310, 70)} H350 ${sbend(350, 70, 400, 102)} H420 C430 102 430 118 440 118 ${sbend(440, 118, 480, 160)} H520`;
  const grating = (x, y) => Array.from({ length: 8 }, (_, i) => line(x + i * 3.5, y - 11, x + i * 3.5, y + 11, 'w thin')).join('');
  // substrate faces (screen space, visible only in axonometric view)
  const c = (x, y) => M.apply(ISO, x, y);
  const T = 30;
  const face1 = [c(0, 0), c(0, 220), [c(0, 220)[0], c(0, 220)[1] + T], [c(0, 0)[0], c(0, 0)[1] + T]];
  const face2 = [c(0, 220), c(520, 220), [c(520, 220)[0], c(520, 220)[1] + T], [c(0, 220)[0], c(0, 220)[1] + T]];
  const plane = h('g', { 'data-tf': kf, class: 'plane', 'data-fade': '-1 -1 0.8 0.92' },
    rect(0, 0, 520, 220, 'w2'),
    rect(5, 5, 510, 210, 'rear'),
    h('g', { 'data-fade': '0.12 0.2' }, rect(-34, 52, 22, 116, 'w3'), line(-40, 70, -12, 70, 'w3'), line(-40, 150, -12, 150, 'w3'), line(-12, 70, 18, 70, 'g'), line(-12, 150, 18, 150, 'g')),
    rect(12, 12, 496, 196, 'g dash'),
    part('input', [30, 70], grating(18, 70), grating(18, 150), label(14, 40, 'IN', { class: 'lbl tiny' })),
    path(A, 'w', { 'data-draw': '0.15 0.35' }), path(B, 'w', { 'data-draw': '0.17 0.35' }),
    path('M120 30 H160 M300 30 H340', 'g', { 'data-fade': '0.15 0.3' }),
    part('mzi', [325, 110],
      rect(178, 96, 74, 28, 'g dash'), rect(398, 96, 44, 28, 'g dash'),
      rect(305, 62, 32, 16, 'a'), rect(305, 142, 32, 16, 'a'),
      label(300, 54, 'φ', { class: 'lbl' })),
    circle(470, 36, 13, 'w', { 'data-fade': '0.2 0.35' }),
    part('detector', [495, 110], grating(480, 60), grating(480, 160), rect(470, 186, 40, 18, 'a')),
    path(RED, 's', { id: 'chip-red', 'data-draw': '0.15 0.6' }),
    pulse(RED, 0.15, 0.62, 0.08),
    circle(52, 70, 4.5, 'sf', { 'data-follow': 'chip-red 0.15 0.6', class: 'sf marker' }),
    circle(52, 70, 4.5, 'sf', { 'data-fade': '-1 -1 0.14 0.16' })
  );
  // substrate sidewalls with a buried-oxide line, so the chip reads as a layered die rather than a flat card
  const mid = (pts, f) => [pts[0], pts[1]].map(([x, y]) => [x, y + T * f]);
  const box1 = mid(face1, 0.32), box2 = mid(face2, 0.32);
  const faces = h('g', { 'data-fade': '0.58 0.64 0.8 0.92' }, poly(face1, 'w fillk2'), poly(face2, 'w fillk2'),
    line(box1[0][0], box1[0][1], box1[1][0], box1[1][1], 'rear'), line(box2[0][0], box2[0][1], box2[1][0], box2[1][1], 'rear'));
  const svg = [faces, plane,
    h('g', { 'data-fade': '0.5 0.6 0.8 0.9' }, label(790, out[1] + 96, 'Optical path · conceptual', { 'text-anchor': 'end' })),
    exit(`M${out[0]} ${out[1]} C${out[0] + 40} ${out[1] + 10} ${X} ${out[1] + 60} ${X} ${out[1] + 160} V1000`, 0.8)];
  return {
    id: 'origin', act: 'Act 0', name: 'Origin', still: P ?? 0.6,
    h: 'The next frontier is fundamental.', sub: 'Engineering quantum technologies from first principles.',
    cta: ['/technologies/', 'Explore the technologies'], cta2: ['/technology-atlas/', 'Skip to technology atlas'],
    figLabel: 'Illustrative schematic: an integrated photonic chip with input couplers, an interferometer region and output couplers. One optical path is highlighted in red. Concept study; not a device drawing.',
    tag: 'Concept study', svg,
    phases: [[0, 0.15, 'Input coupler'], [0.15, 0.35, 'Waveguides drawn input to output'], [0.35, 0.6, 'Axonometric view · optical path'], [0.6, 0.82, 'Output waveguide'], [0.82, 1, 'The signal leaves the chip']],
    parts: [
      ['input', 'Input coupler', 'Grating couplers move light from fibre into on-chip waveguides. Coupling loss here is one of the main constraints on photonic systems.', '/technologies/integrated-photonics/'],
      ['mzi', 'Interferometer and mode control', 'Directional couplers split light; phase shifters (φ) set how paths interfere. Meshes of these implement reconfigurable linear-optical transformations.', '/technologies/photonic-quantum-computing/'],
      ['detector', 'Output and detector interface', 'Outputs route to couplers or detectors. Detector efficiency and timing determine what a photonic architecture can do.', '/hardware/quantum-optical-interfaces/']],
    detail: ['/technologies/photonic-quantum-computing/', 'Photonic computing']
  };
}

// ---------------------------------------------------------------- ACT 1 · SENSE (gravimeter → magnetometer → inertial)
function sense(P) {
  setStill(P ?? 0.42);
  const ext = h('g', { 'data-fade': '-1 -1 0.13 0.33 1', class: 'ext' });
  const body = [
    rect(470, 112, 180, 316, 'w2'), rect(455, 98, 210, 16, 'w'), rect(461, 92, 198, 6, 'w3'), rect(455, 426, 210, 16, 'w'), rect(461, 442, 198, 5, 'w3'),
    ...[470, 510, 550, 590, 630, 650].map((x) => circle(x - 5, 434, 2, 'w thin')), path('M470 482 L520 500 M650 482 L600 500', 'rear'),
    ...[470, 490, 510, 530, 550, 570, 590, 610, 630, 650].map((x) => circle(x - 5, 106, 2, 'w thin')),
    rect(540, 52, 40, 46, 'w'), rect(532, 40, 56, 12, 'w'),
    rect(428, 252, 42, 40, 'w'), rect(420, 238, 10, 68, 'w'), rect(650, 252, 42, 40, 'w'), rect(690, 238, 10, 68, 'w'),
    rect(520, 442, 80, 26, 'w'), rect(440, 468, 240, 14, 'w'),
    line(460, 482, 460, 500), line(660, 482, 660, 500), rect(430, 500, 260, 8, 'w')
  ];
  const outerParts = h('g', {}, part('chamber', [560, 140], ...body));
  const cut = h('g', { 'data-fade': '0.13 0.33 0.5 0.6' },
    rect(486, 128, 148, 284, 'g'),
    path('M486 128 L500 114 M486 160 L520 126 M486 400 L520 366 M600 412 L634 378 M620 412 L634 398', 'g thin'),
    part('optics', [560, 150], h('ellipse', { cx: 560, cy: 150, rx: 32, ry: 6, class: 'w' }), h('ellipse', { cx: 560, cy: 178, rx: 26, ry: 5, class: 'w' }), h('ellipse', { cx: 560, cy: 372, rx: 26, ry: 5, class: 'w' })),
    path(`M${X} 40 V400`, 's', { 'data-draw': '0.13 0.3' }),
    pulse(`M${X} 40 V400`, 0.14, 0.34, 0.07),
    part('region', [600, 262], ...[[-6, -14], [4, -10], [-2, -4], [7, 0], [-7, 4], [2, 6], [-3, 13], [6, 12], [0, -18], [0, 18]].map(([dx, dy]) => circle(X + dx, 262 + dy, 1.8, 'sf'))),
    path('M538 396 L582 380', 'w'), // retro mirror at 45° (schematic)
    rect(310, 248, 74, 48, 'w'), line(347, 296, 347, 468), path('M384 272 H470', 's', { 'data-draw': '0.18 0.3' }), pulse('M384 272 H470', 0.2, 0.32, 0.25),
    label(310, 316, 'Laser delivery', { class: 'lbl tiny' }),
    label(670, 330, 'Interrogation', { class: 'lbl tiny', 'data-fade': '0.22 0.3' }),
    h('g', { 'data-fade': '0.33 0.42' },
      part('readout', [230, 150],
        line(110, 210, 330, 210, 'a'), line(110, 90, 110, 210, 'a'),
        path(Array.from({ length: 56 }, (_, i) => `${i ? 'L' : 'M'}${110 + i * 4} ${150 - 40 * Math.cos(i * 0.28) * Math.exp(-i * 0.012)}`).join(' '), 'w', { id: 'fringe', 'data-draw': '0.33 0.5' }),
        circle(110, 110, 4, 'sf marker', { 'data-follow': 'fringe 0.33 0.5' }),
        label(110, 232, 'Interference readout · illustrative, no units', { class: 'lbl tiny' })))
  );
  const grav = h('g', { 'data-fade': '-1 -1 0.5 0.6' }, ext + h('g', { 'data-fade': '-1 -1 0.13 0.33 1' }, outerParts), h('g', { 'data-fade': '0.13 0.33 0.5 0.6 0.35' }, ...body), cut);
  const mag = h('g', { 'data-fade': '0.55 0.66 0.69 0.75' },
    rect(500, 230, 120, 70, 'w', { rx: 14 }), h('ellipse', { cx: 470, cy: 265, rx: 14, ry: 92, class: 'w' }), h('ellipse', { cx: 650, cy: 265, rx: 14, ry: 92, class: 'w' }),
    path('M300 265 H500', 's'), path(`M${X} 120 V230`, 'w'), rect(530, 300, 60, 30, 'a'),
    path('M380 170 C470 120 650 120 740 170 M380 360 C470 410 650 410 740 360', 'g dash'),
    label(300, 252, 'Pump', { class: 'lbl tiny' }), label(570, 120, 'Probe', { class: 'lbl tiny' }), label(500, 452, 'Magnetometry · concept study', {}));
  const iso = (x, y) => [480 + x * 0.87 - y * 0.87, 300 + x * 0.5 + y * 0.5];
  const cube = (s) => { const p = (x, y, z) => { const [a, b] = iso(x, y); return [a, b - z]; }; return [
    poly([p(-s, -s, s), p(s, -s, s), p(s, s, s), p(-s, s, s)], 'w'), path(`M${p(-s, s, s)} L${p(-s, s, -s)} L${p(s, s, -s)} L${p(s, -s, -s)} L${p(s, -s, s)} M${p(s, s, -s)} L${p(s, s, s)}`, 'w')]; };
  const ax = (dx, dy, dz, lab, cls) => { const [a, b] = iso(dx, dy); return [path(`M480 300 L${a} ${b - dz}`, cls, cls === 's' ? { 'data-draw': '0.74 0.82' } : {}), label(a + 6, b - dz - 4, lab)]; };
  const inert = h('g', { 'data-fade': '0.72 0.8 0.84 0.9' }, ...cube(60), ...ax(140, 0, 0, 'x', 's'), ...ax(0, 140, 0, 'y', 'w'), ...ax(0, 0, 150, 'z', 'w'), label(380, 470, 'Inertial measurement · concept study'));
  const row = h('g', { 'data-fade': '0.86 0.93' },
    ...[[300, 'Gravimetry'], [480, 'Magnetometry'], [660, 'Inertial']].map(([x, l]) => [rect(x - 50, 260, 100, 120, 'w'), label(x - 44, 400, l, { class: 'lbl tiny' })]),
    rect(276, 280, 48, 80, 'a'), rect(456, 300, 48, 36, 'a', { rx: 8 }), poly([[660, 290], [690, 320], [660, 350], [630, 320]], 'a'),
    path('M250 200 C300 170 330 230 380 200 S460 170 500 200 S600 230 640 200 S700 180 720 200', 'w', { 'data-draw': '0.88 0.96' }));
  const svg = [entry(40), grav, mag, inert, row, exit(`M${X} 200 V1000`, 0.92)];
  return {
    id: 'sense', act: 'Act 1', name: 'Sense', still: P ?? 0.42,
    h: 'Measure the invisible.', sub: 'Quantum sensing and precision instrumentation for phenomena that are difficult to measure.',
    cta: ['/technologies/quantum-sensing/', 'Explore quantum sensing'],
    sublinks: [['/technologies/gravimetry/', 'Gravimetry'], ['/technologies/magnetometry/', 'Magnetometry'], ['/technologies/inertial-navigation/', 'Inertial navigation']],
    figLabel: 'Illustrative schematic: a cold-atom gravimeter concept with a vertical vacuum chamber, optics, an atom interrogation region and a laser path in red, followed by magnetometer and inertial sensor studies. Concept study; no measurement data.',
    tag: 'Concept study', svg,
    phases: [[0, 0.13, 'Laser enters the instrument'], [0.13, 0.33, 'Interior: optics and atom interrogation region'], [0.33, 0.5, 'Interference readout · illustrative'], [0.5, 0.68, 'Magnetometry'], [0.68, 0.85, 'Inertial measurement'], [0.85, 1, 'Three sensing studies']],
    parts: [
      ['chamber', 'Vacuum chamber', 'Atoms are cooled and released inside an ultra-high-vacuum chamber so they fall freely without collisions.', '/hardware/quantum-gravimeter/'],
      ['optics', 'Optical assemblies', 'Laser pulses split, redirect and recombine the atoms’ matter waves. Beam quality and stability set much of the uncertainty budget.', '/technologies/gravimetry/'],
      ['region', 'Interrogation region', 'The atom cloud (red points, schematic) is interrogated while it falls. Gravity shifts the phase between the two paths.', '/technologies/quantum-sensing/'],
      ['readout', 'Readout', 'The final atom populations reveal the interference phase. The curve shown is illustrative and is not a sensitivity benchmark.', '/technologies/precision-metrology/']],
    detail: ['/technologies/quantum-sensing/', 'Quantum sensing']
  };
}

// ---------------------------------------------------------------- ACT 2 · INTELLIGENCE
function intelligence(P) {
  setStill(P ?? 0.3);
  const pts = Array.from({ length: 12 }, (_, i) => [320 + i * 40, 150 - 38 * Math.sin(i * 0.9)]);
  const wave = path(`M320 150 ${Array.from({ length: 116 }, (_, i) => `L${320 + i * 4} ${150 - 38 * Math.sin(((320 + i * 4 - 320) / 40) * 0.9)}`).join(' ')}`, 'w', { 'data-fade': '-1 -1 0.06 0.16' });
  const samples = h('g', { 'data-fade': '0.04 0.12 0.36 0.42' }, ...pts.map(([x, y]) => circle(x, y, 3, 'wf')), circle(X, pts[(X - 320) / 40][1], 5, 'sf'));
  const N = [[400, 300], [480, 250], [560, 300], [640, 250], [720, 300], [440, 380], [520, 400], [600, 380], [680, 400], [560, 470], [480, 470], [640, 470]];
  const E = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 2], [2, 7], [7, 8], [8, 4], [6, 10], [10, 9], [9, 11], [11, 8], [7, 9], [1, 6], [3, 7]];
  const net = h('g', { 'data-fade': '0.18 0.26 0.38 0.46', class: 'part', 'data-part': 'qio' },
    ...E.map(([a, b], i) => line(...N[a], ...N[b], 'g', { 'data-draw': `${0.18 + i * 0.006} ${0.26 + i * 0.006}` })),
    ...N.map(([x, y]) => circle(x, y, 6, 'w fillk')),
    path(`M${N[0]} L${N[5]} L${N[6]} L${N[2]} L${N[7]} L${N[8]} L${N[4]}`, 's', { 'data-draw': '0.28 0.38' }),
    pulse(`M${N[0]} L${N[5]} L${N[6]} L${N[2]} L${N[7]} L${N[8]} L${N[4]}`, 0.3, 0.4, 0.06),
    path(`M${X} ${pts[6][1]} L${N[2]}`, 's', { 'data-draw': '0.14 0.2' }),
    label(380, 530, 'Illustrative optimisation · candidate path in red'));
  const twin = h('g', { 'data-fade': '0.4 0.46 0.54 0.58' },
    ...[['Observation', 310], ['Model', 490], ['Bounded recommendation', 680]].map(([l, x]) => [rect(x - 82, 250, 164, 70, 'w fillk'), label(x, 278, l, { class: 'lbl tiny', 'text-anchor': 'middle' })]),
    path('M392 300 H408 M572 300 H598', 'w'), path('M310 320 V360 H680 V320', 'g dash'),
    path('M228 300 H762', 's', { 'data-draw': '0.44 0.55' }), label(228, 400, 'Edge AI and digital twins · conceptual flow'));
  const hex = Array.from({ length: 6 }, (_, i) => [560 + 60 * Math.cos(Math.PI / 6 + i * Math.PI / 3), 290 + 60 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
  const mol = h('g', { 'data-fade': '0.56 0.62 0.66 0.7', class: 'part', 'data-part': 'drug' },
    poly(hex, 'w'), poly(hex.map(([x, y]) => [560 + (x - 560) * 0.72, 290 + (y - 290) * 0.72]), 'g'),
    ...hex.map(([x, y], i) => [line(x, y, 560 + (x - 560) * 1.7, 290 + (y - 290) * 1.7, 'w'), circle(560 + (x - 560) * 1.7, 290 + (y - 290) * 1.7, i % 2 ? 7 : 5, 'w fillk')]),
    circle(hex[1][0], hex[1][1], 5, 'sf'), label(470, 470, 'Molecular structure · schematic'));
  const fin = h('g', { 'data-fade': '0.68 0.74 0.76 0.8', class: 'part', 'data-part': 'finance' },
    line(360, 440, 760, 440, 'a'), line(360, 160, 360, 440, 'a'),
    ...[90, 140, 70, 180, 120, 60].map((v, i) => rect(390 + i * 60, 440 - v, 34, v, 'w')),
    path('M380 380 L450 340 L510 360 L570 290 L630 300 L690 250 L750 240', 's', { 'data-draw': '0.7 0.76' }),
    label(360, 470, 'Allocation graph · synthetic, not advice'));
  const B = [['qio', 'QIO', 380, 200], ['edge', 'Edge AI', 560, 160], ['twin', 'Digital twins', 740, 200], ['drug', 'Drug discovery', 740, 400], ['finance', 'Finance', 560, 440], ['industrial', 'Industrial', 380, 400]];
  const sys = h('g', { 'data-fade': '0.76 0.84 0.9 0.95' },
    circle(560, 300, 46, 'w'), label(526, 304, 'Model', { class: 'lbl tiny' }),
    ...B.map(([id, l, x, y]) => h('g', { class: 'part', 'data-part': id }, line(560, 300, x, y, 'g'), circle(x, y, 26, 'w fillk'), label(x, y + 44, l, { class: 'lbl tiny', 'text-anchor': 'middle' }), circle(x, y, 5, 'part-dot'))));
  const wires = h('g', { 'data-fade': '0.9 0.97' }, ...[220, 280, 340, 400].map((y, i) => line(300, y, 780, y, 'w', { 'data-draw': `${0.9 + i * 0.01} 0.98` })));
  const svg = [entry(150), wave, samples, net, twin, mol, fin, sys, wires, exit(`M${X} 400 V1000`, 0.94)];
  return {
    id: 'intelligence', act: 'Act 2', name: 'Intelligence', still: P ?? 0.3,
    h: 'Intelligence begins with understanding.', sub: 'Translate observations and models into computable decisions.',
    cta: ['/systems/qio/', 'Explore QIO research'],
    figLabel: 'Illustrative schematic: a measurement waveform resampled into points, then a constraint graph with one candidate path in red, followed by edge AI, molecule and allocation diagrams. Conceptual; no performance claims.',
    tag: 'Illustrative schematic', svg, branches: B.map(([id, l]) => [id, l]),
    phases: [[0, 0.18, 'Signal resampled into data'], [0.18, 0.38, 'Constrained optimisation · illustrative'], [0.38, 0.56, 'Observation → model → bounded recommendation'], [0.56, 0.75, 'Molecules, portfolios and resource networks'], [0.75, 0.9, 'Application branches'], [0.9, 1, 'Into computation']],
    parts: [
      ['qio', 'QIO', `${st('qio')}: classical quantum-inspired and hybrid optimisation for constrained problems, benchmarked against strong classical solvers. No speed-up is claimed.`, '/systems/qio/'],
      ['edge', 'Edge AI', 'Local inference under power and memory limits, with outputs framed as bounded recommendations.', '/technologies/edge-ai/'],
      ['twin', 'Digital twins', 'Physics and data models updated from measurements, with uncertainty stated.', '/technologies/digital-twins/'],
      ['drug', 'Drug discovery', 'Computational chemistry research for hypothesis generation. No clinical claims.', '/industries/pharmaceuticals-and-drug-discovery/'],
      ['finance', 'Financial optimisation', 'Portfolio and resource-allocation research. Not financial advice.', '/industries/banking-and-finance/'],
      ['industrial', 'Industrial applications', 'Scheduling, planning and quality research for manufacturing and logistics.', '/industries/manufacturing/']],
    detail: ['/systems/qio/', 'QIO']
  };
}

// ---------------------------------------------------------------- ACT 3 · COMPUTE
function compute(P) {
  setStill(P ?? 0.3);
  const W = [150, 205, 260, 315];
  const gate = (x, y, s, id) => [rect(x - 14, y - 14, 28, 28, 'w fillk'), label(x - (s.length > 1 ? 9 : 4), y + 4, s)];
  const cx = (x, c, t) => [line(x, W[c], x, W[t], 'w'), circle(x, W[c], 4, 'wf'), circle(x, W[t], 10, 'w fillk'), line(x - 10, W[t], x + 10, W[t]), line(x, W[t] - 10, x, W[t] + 10)];
  const meas = (x, y) => [rect(x - 16, y - 14, 32, 28, 'w fillk'), path(`M${x - 9} ${y + 6} A10 10 0 0 1 ${x + 9} ${y + 6} M${x} ${y + 7} L${x + 7} ${y - 6}`, 'w')];
  const circ = h('g', { 'data-tf': tfAttr([[0.4, M.id], [0.5, M.scaleAbout(M.translate(M.id, 0, -40), 0.8, 540, 150)], [0.6, M.scaleAbout(M.translate(M.id, 0, -40), 0.8, 540, 150)]]), 'data-fade': '-1 -1 0.6 0.66' },
    ...W.map((y, i) => [line(330, y, 780, y, 'w'), label(296, y + 4, `q${i}`), circle(330, y, 2.5, 'wf')]),
    ...W.map((y, i) => pulse(`M330 ${y} H760`, 0.02 + i * 0.03, 0.18 + i * 0.03, 0.06)),
    h('g', { class: 'part', 'data-part': 'gates' }, ...gate(380, W[0], 'H'), ...gate(380, W[3], 'H'), ...gate(450, W[2], 'Rz'), ...cx(520, 0, 1), ...cx(590, 1, 2), ...cx(660, 2, 3), circle(380, W[0], 5, 'part-dot')),
    h('g', { class: 'part', 'data-part': 'measure' }, ...W.map((y) => meas(740, y)), circle(740, W[0], 5, 'part-dot')),
    h('rect', { x: 352, y: 128, width: 4, height: 210, class: 'sfill', 'data-tf': tfAttr([[0, M.id], [0.2, M.t(380, 0)]]) }),
    label(330, 360, 'Illustrative circuit · simulated, not run on hardware', { class: 'lbl tiny' }));
  const code = h('g', { 'data-fade': '0.2 0.28 0.6 0.66', class: 'part', 'data-part': 'studio' },
    rect(40, 110, 220, 230, 'w'), line(40, 134, 260, 134, 'g'), label(52, 127, `Q-Studio · ${st('q-studio').toLowerCase()} · schematic`, { class: 'lbl tiny' }),
    ...['c = Circuit(4)', 'c.h(0); c.h(3)', 'c.rz(2, theta)', 'c.cx(0, 1)', 'c.cx(1, 2)', 'c.cx(2, 3)', 'c.measure_all()', '# backend: simulator'].map((s, i) => label(54, 160 + i * 22, s, { class: 'lbl code' })),
    path('M260 225 H320', 's', { 'data-draw': '0.24 0.32' }));
  const stack = h('g', { 'data-fade': '0.42 0.5 0.6 0.66', class: 'part', 'data-part': 'stack' },
    ...[['Application', 360], ['Compiler · transpiler', 410], ['Runtime', 460], ['Simulator  |  Hardware backend (where supported)', 510]].map(([l, y], i) => [rect(330, y - 18, 450, 36, i === 3 ? 'g' : 'w'), label(344, y + 4, l, { class: 'lbl tiny' })]),
    path(`M${X} 290 V492`, 's', { 'data-draw': '0.5 0.6' }));
  const loopP = 'M560 150 C680 150 700 300 680 330 C660 420 600 450 560 450 C460 450 420 400 420 300 C420 200 460 150 560 150';
  const cortex = h('g', { 'data-fade': '0.62 0.68 0.78 0.84', class: 'part', 'data-part': 'cortex' },
    path(loopP, 'g', { id: 'cortex-loop' }),
    ...[['Measurement', 560, 150], ['Model', 690, 300], ['Recommendation', 560, 450], ['Verification', 420, 300]].map(([l, x, y]) => [circle(x, y, 8, 'w fillk'), label(x + 14, y - 12, l, { class: 'lbl tiny' })]),
    circle(560, 150, 5, 'sf marker', { 'data-follow': 'cortex-loop 0.66 0.8' }),
    path('M100 470 L140 462 L180 470 L220 455 L260 448 L300 430', 'w'), line(100, 490, 300, 490, 'a'), label(100, 512, 'Drift · synthetic data', { class: 'lbl tiny' }),
    label(400, 520, `Q-CORTEX · ${st('q-cortex').toLowerCase()} · no automatic changes`, { class: 'lbl tiny' }));
  const learn = h('g', { 'data-fade': '0.8 0.85 0.9 0.94', class: 'part', 'data-part': 'learning' },
    line(340, 300, 760, 300, 'w'), ...[['Foundations', 360], ['Programming', 500], ['Engineering practice', 640]].map(([l, x]) => [circle(x, 300, 9, 'w fillk'), label(x - 20, 330, l, { class: 'lbl tiny' })]),
    label(340, 380, `Q-Learning · ${st('q-learning').toLowerCase()}`, { class: 'lbl tiny' }));
  const packet = h('g', { 'data-fade': '0.9 0.95' }, rect(X - 10, 290, 20, 20, 'sfill'));
  const svg = [entry(W[0]), circ, code, stack, cortex, learn, packet, exit(`M${X} 310 V1000`, 0.94)];
  return {
    id: 'compute', act: 'Act 3', name: 'Compute', still: P ?? 0.3,
    h: 'From mathematical possibility to engineered reality.', sub: 'Quantum software, processor engineering and scientific validation.',
    cta: ['/systems/q-studio/', 'Explore Q-Studio'], sublinks: [['/systems/q-cortex/', 'Q-CORTEX'], ['/systems/q-learning/', 'Q-Learning'], ['/technologies/quantum-computing/', 'Quantum computing']],
    figLabel: 'Illustrative schematic: a four-qubit circuit with Hadamard, rotation and controlled-NOT gates, a conceptual code panel, a software stack and a calibration loop. Simulated and conceptual; no connection to a quantum processor.',
    tag: 'Illustrative schematic', svg,
    phases: [[0, 0.2, 'Circuit · illustrative'], [0.2, 0.4, 'Q-Studio · circuit and code'], [0.4, 0.6, 'Compiler, runtime and backends'], [0.6, 0.8, 'Q-CORTEX · measure, model, recommend, verify'], [0.8, 0.9, 'Q-Learning'], [0.9, 1, 'Result becomes a packet']],
    parts: [
      ['gates', 'Gates', 'H creates superposition, Rz rotates phase, and controlled-NOT gates create entanglement between wires. This example is illustrative.', '/technologies/quantum-algorithms/'],
      ['measure', 'Measurement', 'Measurement turns quantum states into classical bits. Repeating a circuit builds up the statistics that carry the answer.', '/technologies/quantum-computing/'],
      ['studio', 'Q-Studio', `${st('q-studio')}: circuit and code designed together, with results always labelled by backend — simulator or hardware.`, '/systems/q-studio/'],
      ['stack', 'Software stack', 'Compilers map circuits to what a backend supports. Not every algorithm can run on every machine.', '/systems/q-studio/'],
      ['cortex', 'Q-CORTEX', `${st('q-cortex')}: measurement → model → recommendation → verification, with human-reviewed changes.`, '/systems/q-cortex/'],
      ['learning', 'Q-Learning', `${st('q-learning')}: learning pathways from fundamentals to engineering practice. No accreditation is implied.`, '/systems/q-learning/']],
    detail: ['/technologies/quantum-computing/', 'Quantum computing']
  };
}

// ---------------------------------------------------------------- ACT 4 · SECURE
function secure(P) {
  setStill(P ?? 0.3);
  const N = { app: [380, 170, 'Application'], api: [X, 150, 'API'], cert: [720, 190, 'Certificate'], key: [700, 330, 'Key handle'], edge: [X, 330, 'Network edge'], cloud: [400, 330, 'Cloud service'], legacy: [480, 460, 'Legacy system'] };
  const E = [['app', 'api'], ['api', 'cert'], ['cert', 'key'], ['api', 'edge'], ['edge', 'key'], ['edge', 'cloud'], ['cloud', 'app'], ['cloud', 'legacy'], ['edge', 'legacy']];
  const stageX = []; { let x = 40; for (const l of ['Discover', 'Inventory', 'Risk review', 'Authorised migration', 'Validate']) { stageX.push(x); x += l.length * 7.2 + 36; } }
  const stages = [['Discover', 0.17, 0.26], ['Inventory', 0.26, 0.35], ['Risk review', 0.35, 0.44], ['Authorised migration', 0.44, 0.53], ['Validate', 0.53, 0.68]];
  const estate = h('g', { 'data-fade': '-1 -1 0.68 0.74' },
    ...E.map(([a, b], i) => line(N[a][0], N[a][1], N[b][0], N[b][1], 'g', { 'data-draw': `${0.02 + i * 0.012} ${0.12 + i * 0.012}` })),
    ...Object.entries(N).map(([k, [x, y, l]]) => h('g', { class: 'part', 'data-part': k === 'cert' ? 'cbom' : k === 'legacy' ? 'risk' : 'discover' },
      rect(x - 34, y - 16, 68, 32, 'w fillk'), label(x - 30, y + 34, l, { class: 'lbl tiny' }), circle(x + 34, y - 16, 4, 'part-dot'))),
    h('g', { 'data-fade': '0.26 0.35' }, path(`M${N.api[0]} ${N.api[1]} L${N.cert[0]} ${N.cert[1]} M${N.cert[0]} ${N.cert[1]} L${N.key[0]} ${N.key[1]}`, 'w')),
    h('g', { 'data-fade': '0.35 0.42 0.52 0.56' }, rect(N.legacy[0] - 42, N.legacy[1] - 24, 84, 48, 's dash')),
    h('g', { 'data-fade': '0.44 0.52' }, rect(N.legacy[0] - 34, N.legacy[1] - 70, 68, 26, 'w dash'), label(N.legacy[0] - 30, N.legacy[1] - 53, 'v2 proposed', { class: 'lbl tiny' })),
    h('g', { 'data-fade': '0.53 0.6' }, path(`M${N.legacy[0] + 44} ${N.legacy[1] - 4} l8 8 l14 -16`, 'w'), label(N.legacy[0] + 40, N.legacy[1] + 29, 'Sample validated · demonstration', { class: 'lbl tiny' })),
    h('g', { 'data-fade': '0.02 0.1' }, rect(318, 112, 456, 386, 'rear', { rx: 6, 'stroke-dasharray': '6 6' }), label(326, 106, 'Authorised estate · assessment boundary', { class: 'lbl tiny dim' })),
    path(`M${X} 0 V150 L${N.edge[0]} ${N.edge[1]} L${N.legacy[0]} ${N.legacy[1]}`, 's', { 'data-draw': '0.06 0.2' }),
    pulse(`M${X} 0 V150 L${N.edge[0]} ${N.edge[1]} L${N.legacy[0]} ${N.legacy[1]}`, 0.2, 0.34, 0.08),
    ...stages.map(([l, a, b], i) => { const x0 = stageX[i]; return h('g', {}, label(x0, 560, l, { class: 'lbl tiny dim' }), h('g', { 'data-fade': `${a} ${a + 0.02} ${b} ${b + 0.02}` }, label(x0, 560, l, { class: 'lbl tiny hot' }), line(x0, 570, x0 + l.length * 7.2, 570, 's'))); }));
  const chain = [['Device', 250], ['Authorised gateway', 420], ['Secure service', 590], ['Peer', 740]];
  const nexus = h('g', { 'data-fade': '0.68 0.74 0.84 0.88', class: 'part', 'data-part': 'nexus' },
    ...chain.map(([l, x]) => [rect(x - 44, 280, 88, 44, 'w fillk'), label(x, 346, l, { class: 'lbl tiny', 'text-anchor': 'middle' })]),
    path('M294 302 H376 M464 302 H546 M634 302 H696', 'w'),
    path('M294 302 H696', 's', { id: 'nexus-link', 'data-draw': '0.74 0.84' }),
    pulse('M294 302 H696', 0.76, 0.86, 0.12), path('M688 296 L696 302 L688 308', 's', { 'data-fade': '0.8 0.84' }),
    label(206, 250, `Q-Nexus · ${st('q-nexus').toLowerCase()} · proposed architecture`, { class: 'lbl tiny' }));
  const phone = h('g', { 'data-fade': '0.85 0.9', class: 'part', 'data-part': 'one' },
    rect(500, 130, 120, 250, 'w fillk', { rx: 22 }), rect(510, 146, 100, 218, 'g', { rx: 12 }),
    rect(620, 210, 5, 34, 'sfill', { rx: 2 }),
    label(430, 420, 'Q-Nexus ONE · concept study · research stage', { class: 'lbl tiny' }), circle(622, 227, 5, 'part-dot'));
  const svg = [estate, nexus, phone, exit(`M${X} 380 V1000`, 0.95)];
  return {
    id: 'secure', act: 'Act 4', name: 'Secure', still: P ?? 0.3,
    h: 'The future must be secure by design.', sub: 'Cryptographic modernisation and sovereign communication research.',
    cta: ['/systems/q-crypt/', 'Explore Q-Crypt'], cta2: ['/systems/q-nexus/', 'Explore Q-Nexus'],
    figLabel: 'Illustrative schematic: an enterprise estate graph — application, API, certificate, key handle, network edge, cloud and legacy system — moving through discover, inventory, risk review, authorised migration and validation; then a proposed Q-Nexus architecture and a handset concept with one red side control. Conceptual demonstration, not real findings.',
    tag: 'Illustrative schematic', svg,
    phases: [[0, 0.17, 'A packet enters an authorised estate'], [0.17, 0.35, 'Q-Crypt · discover and inventory'], [0.35, 0.53, 'Risk review and authorised migration'], [0.53, 0.68, 'Controlled validation'], [0.68, 0.85, 'Q-Nexus · proposed architecture'], [0.85, 1, 'Q-Nexus ONE · concept']],
    parts: [
      ['discover', 'Discover', `Cryptographic observations collected from systems the organisation is authorised to assess. Q-Crypt status: ${st('q-crypt').toLowerCase()}.`, '/systems/q-crypt/discover-assess/'],
      ['cbom', 'Inventory · CBOM', 'A cryptographic bill of materials links algorithms, keys and certificates to the systems they protect.', '/systems/q-crypt/discover-assess/'],
      ['risk', 'Risk review and migration', 'Prioritisation records reasons, not an arbitrary score. Changes are proposed as versions and approved by the organisation.', '/systems/q-crypt/migrate-validate/'],
      ['nexus', 'Q-Nexus architecture', `Device, authorised gateway, secure service and peer. ${st('q-nexus')}: a proposed architecture, not an operational network; no end-to-end guarantee is claimed.`, '/systems/q-nexus/network/'],
      ['one', 'Q-Nexus ONE', 'Camera-free handset concept with one red control, no wired ports and central policy management.', '/systems/q-nexus/one/']],
    detail: ['/technologies/quantum-cybersecurity/', 'Quantum cybersecurity']
  };
}

// ---------------------------------------------------------------- ACT 5 · SPACE
function space(P) {
  setStill(P ?? 0.7);
  const cx = 400, cy = 1100, R = 700;
  const gy = (x) => cy - Math.sqrt(R * R - (x - cx) ** 2);
  const st = [X, gy(X)];
  const globe = h('g', {},
    circle(cx, cy, R, 'w'),
    ...[0.25, 0.5, 0.75].map((f) => h('ellipse', { cx, cy, rx: R * f, ry: R, class: 'g' })),
    ...[460, 520, 580].map((y) => { const dx = Math.sqrt(R * R - (cy - y) ** 2); return path(`M${cx - dx} ${y} Q${cx} ${y - 40} ${cx + dx} ${y}`, 'g'); }));
  const station = h('g', { class: 'part', 'data-part': 'ground' },
    rect(st[0] - 34, st[1] - 30, 68, 30, 'w fillk'), path(`M${st[0] - 34} ${st[1] - 30} A34 30 0 0 1 ${st[0] + 34} ${st[1] - 30}`, 'w fillk'),
    path(`M${st[0] - 6} ${st[1] - 48} L${st[0] - 30} ${st[1] - 82} L${st[0] - 18} ${st[1] - 90} L${st[0] + 6} ${st[1] - 56} Z`, 'w fillk'),
    label(st[0] + 44, st[1] - 10, 'Optical ground station', { class: 'lbl tiny' }), circle(st[0] - 24, st[1] - 86, 5, 'part-dot'));
  const S = [300, 170];
  const panel = (x0) => [rect(x0, S[1] - 30, 110, 60, 'w', { 'data-draw': '0.2 0.32' }), ...[1, 2, 3, 4].map((i) => line(x0 + i * 22, S[1] - 30, x0 + i * 22, S[1] + 30, 'g')), line(x0, S[1] - 10, x0 + 110, S[1] - 10, 'rear'), line(x0, S[1], x0 + 110, S[1], 'g'), line(x0, S[1] + 10, x0 + 110, S[1] + 10, 'rear')];
  const sat = h('g', { 'data-fade': '0.15 0.2' },
    h('g', { class: 'part', 'data-part': 'compute' }, rect(S[0] - 30, S[1] - 30, 60, 60, 'w fillk', { 'data-draw': '0.18 0.28' }), rect(S[0] - 18, S[1] - 18, 36, 36, 'g'), circle(S[0], S[1] - 30, 4, 'part-dot')),
    ...panel(S[0] - 150), ...panel(S[0] + 40), line(S[0] - 40, S[1], S[0] - 30, S[1]), line(S[0] + 30, S[1], S[0] + 40, S[1]),
    h('g', { class: 'part', 'data-part': 'terminal' }, circle(S[0] + 18, S[1] + 40, 9, 'w fillk', { 'data-fade': '0.26 0.34' }), line(S[0] + 12, S[1] + 30, S[0] + 14, S[1] + 32, 'w'), circle(S[0] + 18, S[1] + 40, 4, 'part-dot')));
  const tx = [st[0] - 26, st[1] - 88], rx = [S[0] + 18, S[1] + 40];
  const link = h('g', { 'data-fade': '0.4 0.46' },
    path(`M${tx[0]} ${tx[1]} L${rx[0]} ${rx[1]}`, 's dot', { id: 'uplink' }),
    pulse(`M${tx[0]} ${tx[1]} L${rx[0]} ${rx[1]}`, 0.4, 0.49, 0.1), pulse(`M${rx[0]} ${rx[1]} L${tx[0]} ${tx[1]}`, 0.49, 0.58, 0.1),
    path(`M${rx[0]} ${rx[1]} L${tx[0]} ${tx[1]}`, 'none', { id: 'downlink' }),
    circle(tx[0], tx[1], 4.5, 'sf marker', { 'data-follow': 'uplink 0.4 0.49' }), circle(rx[0], rx[1], 4.5, 'sf marker', { 'data-follow': 'downlink 0.49 0.58' }),
    label((tx[0] + rx[0]) / 2 + 12, (tx[1] + rx[1]) / 2, 'Conceptual link', { class: 'lbl tiny' }),
    label(tx[0] - 52, tx[1] - 6, 'TX/RX', { class: 'lbl tiny' }), label(rx[0] + 12, rx[1] + 18, 'RX/TX', { class: 'lbl tiny' }));
  const layers = h('g', { 'data-fade': '0.58 0.66 0.9 0.96', class: 'part', 'data-part': 'sensing' },
    ...[['Sensing', 160, 70], ['Communications', 380, 70], ['Resilience', 120, 270], ['Autonomy', 420, 270]].map(([l, x, y]) => [line(S[0], S[1], x + 30, y + (y < 100 ? 14 : -14), 'g dash'), label(x, y + (y < 100 ? 0 : 10), l, { class: 'lbl tiny' })]),
    label(120, 330, 'Q-Atlas · proposed layers', { class: 'lbl tiny' }));
  const focus = h('g', { 'data-fade': '0.73 0.8' }, rect(S[0] - 40, S[1] - 40, 80, 80, 's dash'));
  const scene = h('g', { 'data-tf': tfAttr([[0, M.scaleAbout(M.id, 1.7, st[0], st[1])], [0.18, M.id], [0.73, M.id], [0.88, M.scaleAbout(M.id, 1.35, S[0], S[1])]]) }, globe, station, sat, link, layers, focus);
  const svg = [h('defs', {}, h('clipPath', { id: 'clip-space' }, rect(0, 0, 800, 600, 'none'))), entry(st[1] - 90), h('g', { 'clip-path': 'url(#clip-space)' }, scene), exit(`M${S[0]} ${S[1] + 30} C${S[0]} 300 ${X} 300 ${X} 420 V1000`, 0.9)];
  return {
    id: 'space', act: 'Act 5', name: 'Space', still: P ?? 0.7,
    h: 'Intelligence without geographical boundaries.', sub: 'Space technology, quantum sensing and resilient autonomous engineering.',
    cta: ['/systems/q-atlas/', 'Explore Q-Atlas'], sublinks: [['/technologies/space-technology/', 'Space technology'], ['/systems/q-atlas/communication/', 'Satellite communication research']],
    figLabel: 'Illustrative schematic: an abstract Earth limb with an optical ground station and a satellite, linked by a red dotted conceptual link with separate uplink and downlink markers, and proposed Q-Atlas layers. Not a real link, location or operational system.',
    tag: 'Concept study', svg,
    phases: [[0, 0.18, 'From ground station to Earth’s curvature'], [0.18, 0.4, 'Satellite structure'], [0.4, 0.58, 'Conceptual link · uplink then downlink'], [0.58, 0.73, 'Q-Atlas layers'], [0.73, 0.88, 'Onboard compute'], [0.88, 1, 'Into the system']],
    parts: [
      ['ground', 'Optical ground station', 'A telescope that points and tracks to exchange light with a satellite. Weather and atmosphere limit optical links.', '/systems/q-atlas/communication/'],
      ['terminal', 'Optical terminal', 'The satellite’s optical terminal. A quantum link establishes keys; data still travels on conventional channels. Nothing travels faster than light.', '/technologies/quantum-communications/'],
      ['sensing', 'Q-Atlas layers', 'Sensing, communications, resilience and autonomy — proposed research areas, civilian and non-operational.', '/systems/q-atlas/'],
      ['compute', 'Onboard compute', 'Radiation-aware, resilient computing research. No space qualification is claimed.', '/hardware/space-grade-computing/']],
    detail: ['/technologies/space-technology/', 'Space technology']
  };
}

// ---------------------------------------------------------------- ACT 6 · BUILD
function build(P) {
  setStill(P ?? 0.45);
  const ISO = [0.74, -0.3, 0.42, 0.34, 0, 0];
  const at = (dx, dy) => M.translate(ISO, dx, dy);
  // faces are computed in screen space (translate only); plane content uses the full matrix
  const faces = (T, w, hh, t) => { const c = (x, y) => M.apply(ISO, x, y); const a = c(0, hh), b = c(w, hh), d = c(0, 0);
    return h('g', { transform: `translate(${T[4]} ${T[5]})` }, poly([d, a, [a[0], a[1] + t], [d[0], d[1] + t]], 'w fillk'), poly([a, b, [b[0], b[1] + t], [a[0], a[1] + t]], 'w fillk')); };
  const plane = (T, w, hh, ...kids) => h('g', { transform: `matrix(${T.join(' ')})` }, rect(0, 0, w, hh, 'w fillk'), ...kids);
  const A = `M30 50 H100 ${sbend(100, 50, 150, 80)} H210 ${sbend(210, 80, 260, 50)} H330`;
  const B = `M30 120 H100 ${sbend(100, 120, 150, 95)} H210 ${sbend(210, 95, 260, 120)} H330`;
    const chipT = at(380, 150), pcbT = at(360, 290), encT = at(340, 430);
  const chip = h('g', { class: 'layer layer-chip part', 'data-part': 'photonic', 'data-tf': tfAttr([[0.78, M.id], [0.9, M.t(0, 150)]]) },
    faces(chipT, 360, 170, 14), plane(chipT, 360, 170, path(A, 'w', { 'data-draw': '0.02 0.12' }), path(B, 'w', { 'data-draw': '0.03 0.12' }),
      ...[0, 1, 2, 3, 4, 5, 6].map((i) => line(14 + i * 3, 40, 14 + i * 3, 60, 'w thin')), ...[0, 1, 2, 3, 4, 5, 6].map((i) => line(14 + i * 3, 110, 14 + i * 3, 130, 'w thin')),
      path('M30 50 H100 ' + sbend(100, 50, 150, 80) + ' H180', 's', { 'data-draw': '0 0.12' }),
      h('g', { 'data-fade': '0.12 0.22' }, rect(250, 135, 40, 24, 'a'), rect(300, 135, 40, 24, 'a'))), circle(...M.apply(chipT, 180, 80), 5, 'part-dot'));
  const pcb = h('g', { class: 'layer layer-pcb part', 'data-part': 'control', 'data-fade': '0.28 0.36', 'data-tf': tfAttr([[0.28, M.t(0, 80)], [0.46, M.id], [0.78, M.id], [0.9, M.t(0, 70)]]) },
    faces(pcbT, 400, 200, 8), plane(pcbT, 400, 200, rect(160, 70, 80, 60, 'w'),
      ...Array.from({ length: 9 }, (_, i) => [line(160 + i * 10, 64, 160 + i * 10, 70, 'w thin'), line(160 + i * 10, 130, 160 + i * 10, 136, 'w thin')]).flat(),
      rect(40, 30, 50, 34, 'g'), rect(300, 140, 60, 34, 'g'), rect(310, 30, 50, 40, 'g'), path('M90 47 H160 M240 100 H330 M200 130 V160 H300', 'g')),
    circle(...M.apply(pcbT, 200, 100), 5, 'part-dot'));
  const enc = h('g', { class: 'layer layer-enc part', 'data-part': 'package', 'data-fade': '0.3 0.42' },
    faces(encT, 440, 230, 46), plane(encT, 440, 230, rect(150, 200, 140, 14, 'g')), circle(...M.apply(encT, 220, 115), 5, 'part-dot'));
  const guides = h('g', { 'data-fade': '0.14 0.24 0.78 0.86', class: 'layer-guides' },
    ...[[0, 0], [360, 0], [0, 170], [360, 170]].map(([x, y]) => { const a = M.apply(chipT, x, y), b = M.apply(encT, x + 40, y + 30); return line(a[0], a[1] + 14, b[0], b[1], 'g dash'); }));
  const cp = M.apply(chipT, 180, 80), pp = M.apply(pcbT, 200, 100);
  const readout = h('g', { class: 'layer-guides' }, path(`M${cp[0]} ${cp[1]} L${pp[0]} ${pp[1]}`, 's', { 'data-draw': '0.46 0.6', 'data-fade': '-1 -1 0.78 0.84' }), pulse(`M${cp[0]} ${cp[1]} L${pp[0]} ${pp[1]}`, 0.6, 0.72, 0.18, { 'data-fade': '-1 -1 0.78 0.84' }));
  const soft = h('g', { 'data-fade': '0.63 0.72 0.9 0.95', class: 'part', 'data-part': 'software' },
    ...[['Quantum application environment', 'Q-Studio'], ['Compiler and runtime', 'Q-Studio'], ['Calibration and readout', 'Q-CORTEX'], ['Error-correction research', 'Q-CORTEX']].map(([l, k], i) => [rect(20, 110 + i * 56, 250, 42, 'w fillk'), label(32, 128 + i * 56, l, { class: 'lbl tiny' }), label(32, 144 + i * 56, `→ ${k} · intended link`, { class: 'lbl tiny dim' })]));
  const all = h('g', { 'data-tf': tfAttr([[0.9, M.id], [1, M.scaleAbout(M.id, 0.82, 520, 360)]]) }, enc, guides, pcb, readout, chip);
  const svg = [entry(M.apply(chipT, 30, 50)[1]), path(`M${X} ${M.apply(chipT, 30, 50)[1]} L${M.apply(chipT, 30, 50).join(' ')}`, 's', { 'data-fade': '-1 -1 0.14 0.24' }), all, soft,
    h('g', { 'data-fade': '0.92 0.98' }, label(250, 580, 'Photonic hardware · planned · development to commence soon', { class: 'lbl tiny hot' })),
    exit(`M${X} 520 V1000`, 0.94)];
  return {
    id: 'build', act: 'Act 6', name: 'Build', still: P ?? 0.45, toggle: true,
    h: 'Build the whole system.', sub: 'A photonic quantum computing research programme, from optical hardware to the software stack.',
    cta: ['/systems/photonic-quantum-computer/', 'Explore the programme'], sublinks: [['/systems/photonic-quantum-computer/architecture/', 'Conceptual architecture'], ['/systems/q-cortex/', 'Q-CORTEX'], ['/systems/q-studio/', 'Q-Studio']],
    figLabel: 'Illustrative schematic: an exploded view of a photonic chip above a control-electronics board and an enclosure, with dashed stacking guides, a red readout path and an adjacent software stack. Concept study organised by function; not a bill of materials.',
    tag: 'Architecture concept study · planned hardware programme', svg,
    phases: [[0, 0.12, 'Photonic circuit'], [0.12, 0.28, 'Photon interface modules · conceptual'], [0.28, 0.46, 'Control electronics and packaging'], [0.46, 0.63, 'Control, readout and calibration'], [0.63, 0.78, 'Software stack'], [0.78, 0.9, 'Assembled package · schematic'], [0.9, 1, 'One node in a wider system']],
    parts: [
      ['photonic', 'Photonic circuit', 'Waveguides, couplers and photon interfaces (sources and detection shown as conceptual blocks). Planned hardware — no QIRIS processor exists yet.', '/hardware/photonic-processors/'],
      ['control', 'Control electronics', 'Drives phase shifters and acts on detection results. Feed-forward latency is a key research question.', '/systems/photonic-quantum-computer/architecture/'],
      ['package', 'Packaging and environment', 'Optical, electrical and thermal interfaces in one package — a distinct engineering need, not a stated implementation.', '/hardware/packaging-and-validation/'],
      ['software', 'Software stack', 'Error-correction research, compiler and runtime, and an application environment — intended ecosystem links to Q-CORTEX and Q-Studio.', '/systems/q-cortex/']],
    detail: ['/systems/photonic-quantum-computer/', 'Photonic quantum computer']
  };
}

// ---------------------------------------------------------------- ACT 7 · ECOSYSTEM
function ecosystem(P) {
  setStill(P ?? 0.75);
  const C = [470, 300];
  const G = {
    compute: ['Compute', [['q-studio', 'Q-Studio', -150], ['q-cortex', 'Q-CORTEX', -120], ['q-learning', 'Q-Learning', -90]]],
    secure: ['Security', [['q-crypt', 'Q-Crypt', -40], ['q-nexus', 'Q-Nexus', -10]]],
    space: ['Sense and space', [['q-atlas', 'Q-Atlas', 40], ['sensing', 'Sensing', 75], ['prism-5', 'PRISM-5', 110]]],
    applied: ['Applied intelligence', [['qio', 'QIO', 150]]]
  };
  const pos = (deg) => [C[0] + 262 * Math.cos((deg * Math.PI) / 180), C[1] + 215 * Math.sin((deg * Math.PI) / 180)];
  // Labels sit outside the node, anchored so they never cross the 0–800 frame (previously Q-Nexus was clipped to "Q-Ne").
  const lab = (x, y, l) => (x < C[0] ? label(x - 12, y + 4, l, { 'text-anchor': 'end' }) : x + 12 + l.length * 8 > 792 ? label(x, y + 24, l, { 'text-anchor': 'middle' }) : label(x + 12, y + 4, l));
  let i = 0;
  const groups = Object.entries(G).map(([gid, [gl, nodes]]) => h('g', { class: 'part', 'data-part': gid },
    ...nodes.map(([id, l, deg]) => { const [x, y] = pos(deg); const k = i++; return h('g', { 'data-fade': `${0.04 + k * 0.02} ${0.1 + k * 0.02}` },
      line(C[0], C[1], x, y, 'g', { 'data-draw': `${0.2 + k * 0.02} ${0.3 + k * 0.02}` }), circle(x, y, 7, 'w fillk'), lab(x, y, l)); }),
    circle(...pos(nodes[0][2]), 5, 'part-dot')));
  const center = h('g', {}, circle(C[0], C[1], 34, 'w fillk'), circle(C[0], C[1], 24, 'g'), circle(C[0], C[1], 4, 'sf'), label(C[0] - 92, C[1] + 56, 'Photonic quantum computing', { class: 'lbl tiny' }));
  const crypt = pos(-40);
  const active = h('g', {}, path(`M${C[0]} ${C[1]} L${crypt[0]} ${crypt[1]}`, 's', { 'data-draw': '0.48 0.6', 'data-fade': '-1 -1 0.86 0.92' }), pulse(`M${C[0]} ${C[1]} L${crypt[0]} ${crypt[1]}`, 0.6, 0.72, 0.2));
  const legend = h('g', { 'data-fade': '0.3 0.4' }, label(20, 580, 'Proposed ecosystem relationships · not tested interoperability', { class: 'lbl tiny' }));
  const arrow = h('g', { 'data-fade': '0.88 0.96' }, path('M700 560 H760 M748 550 L760 560 L748 570', 's'));
  const svg = [entry(C[1] - 34), center, ...groups, active, legend, arrow];
  return {
    id: 'ecosystem', act: 'Act 7', name: 'Ecosystem', still: P ?? 0.75,
    h: 'From photons to planetary systems.', sub: 'Our ambition is to build a comprehensive quantum technology company, connecting research, hardware, software and applications.',
    cta: ['/technology-atlas/', 'Explore all technologies'], sublinks: [['/whitepapers/', 'Whitepapers'], ['/research/', 'Research'], ['/contact/', 'Discuss a project']],
    figLabel: 'Illustrative diagram: proposed ecosystem relationships between the photonic quantum computing programme at the centre and Q-Studio, Q-CORTEX, Q-Learning, Q-Crypt, Q-Nexus, Q-Atlas, sensing, PRISM-5 and QIO. Relationships are intended, not tested interoperability.',
    tag: 'Proposed ecosystem relationships', svg,
    phases: [[0, 0.2, 'Programmes around the photonic system'], [0.2, 0.48, 'Relationships'], [0.48, 0.72, 'One path becomes active'], [0.72, 0.86, 'The whole picture'], [0.86, 1, 'Discuss a project']],
    parts: [
      ['compute', 'Compute', `Q-Studio (${st('q-studio').toLowerCase()}), Q-CORTEX (${st('q-cortex').toLowerCase()}) and Q-Learning (${st('q-learning').toLowerCase()}) relate to the planned photonic hardware through its software and calibration layers.`, '/systems/q-cortex/'],
      ['secure', 'Security', `Q-Crypt (${st('q-crypt').toLowerCase()}) and Q-Nexus (${st('q-nexus').toLowerCase()}) share post-quantum cryptography and communication research.`, '/systems/q-crypt/'],
      ['space', 'Sense and space', `Q-Atlas (${st('q-atlas').toLowerCase()}), quantum sensing and PRISM-5 (${st('prism-5').toLowerCase()}) relate through instrumentation, navigation and resilient computing research.`, '/systems/q-atlas/'],
      ['applied', 'Applied intelligence', `QIO (${st('qio').toLowerCase()}) relates through optimisation; it does not require quantum hardware, and no quantum advantage is claimed.`, '/systems/qio/']],
    relations: ['Photonic quantum computing → Q-CORTEX: calibration, readout and error-correction research (intended link)', 'Photonic quantum computing → Q-Studio: compiler, runtime and applications (intended link)', 'Q-Learning relates to Q-Studio: learning pathways (planned)', 'Q-Crypt relates to Q-Nexus: post-quantum cryptography shared research', 'Q-Nexus relates to Q-Atlas: secure satellite communication research', 'Q-Atlas relates to quantum sensing: instrumentation research', 'PRISM-5 relates to Q-Atlas: aerospace research context', 'QIO relates to applications: optimisation research on classical hardware'],
    detail: ['/systems/', 'All systems']
  };
}

export function buildScenes() { return [origin(), sense(), intelligence(), compute(), secure(), space(), build(), ecosystem()]; }

// Small static art used on subpages (same visual language, still state only).
const ART = { chip: [origin, 0.62], gravimeter: [sense, 0.45], magnetometer: [sense, 0.63], inertial: [sense, 0.8], network: [intelligence, 0.32], molecule: [intelligence, 0.64], finance: [intelligence, 0.745], circuit: [compute, 0.12], layers: [compute, 0.74], graph: [secure, 0.3], handset: [secure, 0.97], link: [secure, 0.82], satellite: [space, 0.7], exploded: [build, 0.45], stack: [build, 0.86], ecosystem: [ecosystem, 0.78], atlas: [ecosystem, 0.78] };
export function sceneArtFor(key) {
  if (!ART[key]) return null;
  const [fn, p] = ART[key];
  return fn(p);
}
