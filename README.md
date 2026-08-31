# QIRIS — Quantum Communication & Sensing

Marketing website for QIRIS, an Aion-IA company. React + TypeScript + Vite + Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

## Build

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  components/       One component per section (Navbar, Hero, Technology, ...)
  lib/useReveal.ts  Scroll-reveal hook (IntersectionObserver + CSS)
  assets/           Logo asset
  index.css         Tailwind entry + design tokens (grid, signal animation)
public/
  qiris-logo.png    Supplied QIRIS brand mark (also used as favicon)
```

## Notes

- Color system, type scale and the signal/measurement motif are defined in
  `tailwind.config.js` and `src/index.css`. Change tokens there rather than
  in individual components.
- `src/components/Logo.tsx` renders the supplied logo asset. Swap
  `src/assets/qiris-logo.png` for a higher-resolution export if one becomes
  available — no other code needs to change.
- `src/components/SignalField.tsx` is the reusable animated visual (used in
  the hero and the "future" section). It respects `prefers-reduced-motion`.
- All animation respects `prefers-reduced-motion: reduce` (see `index.css`).
