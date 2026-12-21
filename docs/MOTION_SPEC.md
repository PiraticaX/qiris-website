# Motion specification

## Model
Each homepage act is a `<section class="chapter">` with a sticky `.stage` (desktop motion mode only).
Progress is `p = clamp((scrollY − stickStart) / (sectionHeight − stageHeight), 0, 1)`, where `stickStart`
is the section's document top minus the stage's computed sticky `top` (the fixed header height, 72 px).
The same `p` always gives the same picture: VIS-02 checks 40 forward/backward comparisons.

Scene elements declare their behaviour in data attributes, interpreted by `src/scripts/scene-engine.js`
(shared by the browser and the build):

| Attribute | Behaviour | Easing |
|---|---|---|
| `data-draw="a b"` | Stroke reveal using `pathLength=1` | linear (the “signal”) |
| `data-fade="a b c d [max]"` | Fade in over a→b, out over c→d | smoothstep |
| `data-tf="p:matrix;p:matrix…"` | Camera/object matrix keyframes | smoothstep between keys |
| `data-follow="pathId a b"` | Red marker travels along a path (browser only) | linear |
| `data-phase="a b"` | Highlights the matching item in the chapter's sequence list | — |

The build evaluates the same functions at each scene's **still value** and writes the results as SVG
attributes, so the poster state is correct without JavaScript, under reduced motion and on mobile.

## Modes
- **Motion:** desktop (≥ 901 × 620 px), no `prefers-reduced-motion`, no stored “still” choice. Sticky stages, rail, intro mark.
- **Still:** everything else. Natural scroll, art below text on narrow screens, each act shown at its still value.
- The header button switches modes and stores one value (`qiris-motion` = `motion|still`) in localStorage. A footer button resets it.
- Rendering only happens on scroll/resize via one `requestAnimationFrame`; idle pages schedule no frames (PERF-02: 0 calls/s).
- No scroll hijacking, wheel capture, autoscroll, parallax on text, flashing or looping animation.

## Acts and still values
| Act | Section id | Still p | Key states |
|---|---|---|---|
| 0 Origin | `#origin` | 0.60 | paths draw .15–.35, top-down → axonometric .35–.60, zoom to output .66–.82, exit .80–1 |
| 1 Sense | `#sense` | 0.42 | X-ray reveal .13–.33, readout .33–.50, magnetometer .55–.75, inertial .72–.90, row of three .86–1 |
| 2 Intelligence | `#intelligence` | 0.30 | samples .04–.18, graph .18–.38, edge/twin flow .40–.58, molecule .56–.70, allocation .68–.80, branches .76–.95, wires .90–1 |
| 3 Compute | `#compute` | 0.30 | gate cursor 0–.20, Q-Studio .20–.66, stack .42–.66, Q-CORTEX loop .62–.84, Q-Learning .80–.94 |
| 4 Secure | `#secure` | 0.30 | estate graph, five stage labels .17–.68, Q-Nexus chain .68–.88, handset .85–1 |
| 5 Space | `#space` | 0.70 | pull-out 0–.18, satellite .15–.40, uplink/downlink .40–.58, layers .58–.96, compute focus .73–.88 |
| 6 Build | `#build` | 0.45 | chip, photon modules, electronics rise .28–.46, readout .46–.60, software .63–.95, assemble .78–.90, pull back .90–1; manual Assembled/Exploded toggle (resets when the act leaves view) |
| 7 Ecosystem | `#ecosystem` | 0.75 | nodes 0–.24, relationships .20–.48, active red path .48–.60, arrow .88–1 |

## Continuity
Every act's red connector enters at x = 560 from the top of the frame and leaves at x = 560 through the bottom
(`.conn` paths, drawn beyond the viewBox), so consecutive sticky frames join into one line (VIS-03).
Transitions between different instruments are match cuts on shared geometry, never claims of physical transformation.

## Not used
WebGL/Three.js was not needed: every scene is SVG, which keeps the site light (home ≈ 331 KiB uncompressed in the lab test),
accessible and identical without a GPU. This is a deliberate fallback-first choice; see KNOWN_LIMITATIONS.

## Revision 2026-12-21
**Entry sequence (first homepage visit per session).** `src/scripts/entry-gate.js` (classic script, synchronous in the
home `<head>`, ~1 KB) decides before first paint; CSS in `pages.css` (“Entry sequence”) draws it. Timeline at 1.2 s total:
0–100 ms registration mark · 100–330 ms white line resolves along the logo's own horizontal axis · 100–650 ms red signal
travels from the symbol's centre to its arrow tip · 330–650 ms two drafting contours resolve and the supplied logo PNG is
revealed with a clip/opacity mask (never redrawn) · 650–850 ms full wordmark holds · 850–1200 ms overlay fades out over
the already-rendered hero. Normal end 1.3 s, hard safety 1.8 s. Skipped for reduced motion, a stored “still” preference,
anchor arrivals, back/forward, unavailable storage, revisits in the same session, and when JavaScript is off or the gate
fails to load. Ends early on wheel/scroll, key press, pointer down, touch or hash change. `pointer-events: none`, below
the skip links, `aria-hidden`; no cookies or identifiers (one sessionStorage value). Mobile drops the contours.
The old 1.4 s “intro mark” is removed.

**Travelling pulse.** New engine attribute `data-pulse="a b L"`: a brighter red envelope of length L moves along the
actual white path (bends included) as p goes a→b; outside that range it sits off-path. Deterministic and reversible like
the others; baked for still/no-JS. Used on the chip guide, gravimeter laser path, optimisation candidate path, each
circuit wire (ordered), the Q-Crypt workflow, the Q-Nexus link (with direction arrow), the satellite up/downlink, the
build-act readout interface and the ecosystem's active path.

**Depth and precision.** Line-weight hierarchy classes (`w2` primary silhouette 1.6 px, `w` structure, `w3` internal,
`rear` recessed planes); chip cladding inset, fibre interface block and buried-oxide sidewall line; gravimeter layered
flanges, bottom bolts, support braces; satellite panel sub-segmentation; Q-Crypt authorised-estate boundary. Scroll
mapping, chapter lengths, compositions and colour tokens are unchanged (VIS-02 reversibility, REV-12).

**Startup.** The scene controller now renders synchronously at initialisation, so the first painted frame already shows
the state for the current scroll position (previously the baked poster state could flash for one frame).
**Label containment.** A browser test (REV-03) checks every SVG label stays inside the 800×600 frame; it found and fixed
four overflowing labels besides the clipped “Q-Ne(xus)”.
