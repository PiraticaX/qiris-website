// Canonical programme registry — the single source of truth for programme names and public statuses.
// Every view (system pages and their subpages, hardware/technology pages that belong to a programme,
// homepage annotations, atlas filters, search index, enquiry options) reads from here.
// Source: owner product update supplied with the revision brief, recorded 2026-12-21
// (content/claims-register.json C05–C12, C16). Owner-confirmed status ≠ independently verified performance.
import { STATUS as S } from './schema.mjs';

export const PROGRAMMES = [
  { id: 'q-studio', name: 'Q-Studio', path: '/systems/q-studio/', status: S.LIVE, topic: 'studio',
    note: 'Operational today. Public product address to be confirmed by QIRIS before it is linked.', productUrl: null },
  { id: 'q-crypt', name: 'Q-Crypt', path: '/systems/q-crypt/', status: S.ORG_USE, topic: 'crypt',
    note: 'In use by organisations (owner-confirmed). Not every capability module is shipped; no customer references are published.' },
  { id: 'qio', name: 'QIO', path: '/systems/qio/', status: S.ORG_USE, topic: 'applied',
    note: 'In use by organisations (owner-confirmed). No speed-up or quantum-advantage claim is made.' },
  { id: 'q-learning', name: 'Q-Learning', path: '/systems/q-learning/', status: S.LIVE_DEV, topic: 'learning',
    note: 'Learning activity is live and continues to evolve. No accreditation is implied.' },
  { id: 'q-cortex', name: 'Q-CORTEX', path: '/systems/q-cortex/', status: S.PROTOTYPING, topic: 'cortex',
    note: 'Prototype stage; not a released platform.' },
  { id: 'prism-5', name: 'PRISM-5', path: '/systems/prism-5/', status: S.PROTOTYPING, topic: 'prism',
    note: 'Prototype stage; no operational deployment is implied.' },
  { id: 'q-nexus', name: 'Q-Nexus', path: '/systems/q-nexus/', status: S.RESEARCH,
    topic: 'comms', note: 'Ongoing research; the complete hardware and network ecosystem is not commercially deployed.',
    extraPaths: ['/hardware/qrng-modules/', '/hardware/qkd-systems/', '/hardware/secure-mobile-devices/', '/technologies/quantum-key-distribution/', '/technologies/quantum-randomness/'] },
  { id: 'q-atlas', name: 'Q-Atlas', path: '/systems/q-atlas/', status: S.RESEARCH, topic: 'space',
    note: 'Research-stage SpaceTech and autonomous engineering; no operational orbital hardware.',
    extraPaths: ['/hardware/quantum-gravimeter/', '/hardware/quantum-magnetometer/', '/hardware/quantum-inertial-systems/', '/hardware/space-grade-computing/', '/technologies/gravimetry/', '/technologies/magnetometry/', '/technologies/inertial-navigation/'] },
  { id: 'photonic-hardware', name: 'Photonic quantum computing hardware', short: 'Photonic hardware', path: '/systems/photonic-quantum-computer/', status: S.PLANNED, topic: 'photonics',
    note: 'Hardware work is planned to begin soon. No processor exists yet; illustrations are architecture concept studies.',
    extraPaths: ['/hardware/photonic-processors/', '/hardware/quantum-optical-interfaces/', '/hardware/packaging-and-validation/', '/technologies/photonic-quantum-computing/'] }
];

export const programmeById = (id) => PROGRAMMES.find((p) => p.id === id);

// Which programme governs a route (exact extra path, or the programme's own subtree)
export function programmeFor(path) {
  return PROGRAMMES.find((p) => (p.extraPaths || []).includes(path)) || PROGRAMMES.find((p) => path.startsWith(p.path)) || null;
}

// Status labels in the fixed order used by filters
export const STATUS_ORDER = [S.LIVE, S.LIVE_DEV, S.ORG_USE, S.PROTOTYPING, S.RESEARCH, S.PLANNED, S.TOPIC, S.CONCEPT, S.CORPORATE];
