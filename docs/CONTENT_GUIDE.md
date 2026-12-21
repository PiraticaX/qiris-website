# Content guide

**Voice:** precise, plain, internationally readable. Sentence case. Full term before acronym. No “revolutionary”, “game-changing”, emoji, counters, fake quotes or lorem ipsum (the verifier fails on several of these).

**Vocabulary:** *post-quantum* (classical algorithms resistant to quantum attack) · *quantum-inspired* (classical methods) · *photonic quantum computing* (quantum information in light) · QKD establishes keys, it does not encrypt data · hybrid key exchange does not make authentication post-quantum · error correction ≠ error mitigation · sensors have stated uncertainty, never “unlimited precision”.

**Status labels** (from `content/schema.mjs`): Proposed R&D · Ongoing product development · Research topic · Released (verified) · Not publicly specified · Corporate information · Concept study. Use the most conservative accurate label.

**Adding a page:** add an `r({...})` record in the relevant `content/*.mjs`, list it in a directory group in `content/catalogue.mjs` if it should appear in the menu, run `npm run build && npm run verify`. The verifier expects exactly 110 routes — update that number deliberately if the catalogue grows.

**Templates:** `technology`, `system`, `hardware`, `industry`, `research` (hero + art + three editorial sections + questions + references + related + CTA), `index`, `editorial`, plus special `home`, `atlas`, `whitepapers`, `contact`, `legal`, `datarights`, `notfound`.

**Art keys:** `chip, gravimeter, magnetometer, inertial, network, molecule, finance, circuit, layers, graph, handset, link, satellite, exploded, stack, ecosystem, atlas` (see ASSET_REGISTER).

**References:** add to `REF` in `content/schema.mjs` only primary/authoritative sources you have checked; the page shows a review date.
