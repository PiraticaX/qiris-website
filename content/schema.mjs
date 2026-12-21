// Route record schema and helpers. Every public route is one record.
// Fields: id, path, parent, section, nav, title, h1, description, status, template,
// art, lede, sections[{h, p[], list?}], questions[], refs[{label,url}], related[], ctaTopic,
// publish, claims[] (ids into claims-register.json)

export const STATUS = Object.freeze({
  PROPOSED: 'Proposed R&D',
  ONGOING: 'Ongoing product development',
  TOPIC: 'Research topic',
  RELEASED: 'Released (verified)',
  UNSPECIFIED: 'Not publicly specified',
  CORPORATE: 'Corporate information',
  CONCEPT: 'Concept study',
  // Owner-confirmed programme statuses (revision 2026-12-21; see content/programmes.mjs)
  LIVE: 'Live',
  LIVE_DEV: 'Live · In ongoing development',
  ORG_USE: 'In organisational use',
  PROTOTYPING: 'Prototyping',
  RESEARCH: 'Research stage',
  PLANNED: 'Planned · Development to commence soon'
});

export const ENGAGEMENT_TYPES = ['Enterprise enquiry', 'Institutional enquiry', 'Research collaboration', 'Hardware R&D partnership', 'Education and training', 'Partnership', 'Other'];

// ctaTopic must be one of these fixed keys (safe enum passed via ?topic=)
// Labels are the enquiry "Project or technology area" options; programme names come from content/programmes.mjs
export const TOPICS = {
  studio: 'Q-Studio',
  crypt: 'Q-Crypt',
  applied: 'QIO',
  learning: 'Q-Learning',
  cortex: 'Q-CORTEX',
  prism: 'PRISM-5',
  comms: 'Q-Nexus',
  space: 'Q-Atlas',
  photonics: 'Photonic quantum computing hardware',
  computing: 'Quantum computing (general)',
  sensing: 'Quantum sensing',
  research: 'Research collaboration',
  other: 'Other'
};
export const PROJECT_AREAS = Object.values(TOPICS);

const required = ['path', 'title', 'description', 'status', 'template'];

export function r(o) {
  const path = o.path;
  const rec = {
    id: o.id || (path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/[\/.]/g, '-')),
    path,
    parent: o.parent ?? parentOf(path),
    section: o.section || path.split('/')[1] || 'home',
    nav: o.nav || o.title,
    title: o.title,
    h1: o.h1 || o.title,
    description: o.desc || o.description,
    status: o.status,
    template: o.template || 'editorial',
    art: o.art || null,
    lede: o.lede || '',
    sections: (o.s || []).map(([h, ...rest]) => {
      const list = rest.find((x) => Array.isArray(x));
      return { h, p: rest.filter((x) => typeof x === 'string'), list: list || null };
    }),
    questions: o.q || [],
    refs: (o.refs || []).map(([label, url]) => ({ label, url })),
    related: o.rel || [],
    ctaTopic: o.cta || 'other',
    publish: o.publish !== false,
    index: o.index !== false,
    claims: o.claims || [],
    extra: o.extra || null
  };
  for (const k of required) if (!rec[k]) throw new Error(`Route ${path} missing ${k}`);
  if (!TOPICS[rec.ctaTopic]) throw new Error(`Route ${path} has unknown ctaTopic ${rec.ctaTopic}`);
  return rec;
}

function parentOf(path) {
  if (path === '/' || path === '/404.html') return null;
  const parts = path.replace(/\/$/, '').split('/');
  parts.pop();
  const p = parts.join('/') + '/';
  return p === '/' ? '/' : p;
}

// Reference library — authoritative sources for general scientific statements.
// Retrieved/checked as links on 2026-12-21; owner must re-verify before publication.
export const REF = {
  fips203: ['NIST FIPS 203 — Module-Lattice-Based Key-Encapsulation Mechanism Standard', 'https://csrc.nist.gov/pubs/fips/203/final'],
  fips204: ['NIST FIPS 204 — Module-Lattice-Based Digital Signature Standard', 'https://csrc.nist.gov/pubs/fips/204/final'],
  fips205: ['NIST FIPS 205 — Stateless Hash-Based Digital Signature Standard', 'https://csrc.nist.gov/pubs/fips/205/final'],
  nistpqc: ['NIST Post-Quantum Cryptography project', 'https://csrc.nist.gov/projects/post-quantum-cryptography'],
  sp80090b: ['NIST SP 800-90B — Recommendation for the Entropy Sources Used for Random Bit Generation', 'https://csrc.nist.gov/pubs/sp/800/90/b/final'],
  nsaqkd: ['NSA — Quantum Key Distribution (QKD) and Quantum Cryptography (QC)', 'https://www.nsa.gov/Cybersecurity/Quantum-Key-Distribution-QKD-and-Quantum-Cryptography-QC/'],
  ncscqkd: ['NCSC (UK) — Quantum security technologies', 'https://www.ncsc.gov.uk/whitepaper/quantum-security-technologies'],
  bb84: ['Bennett & Brassard — Quantum cryptography: public key distribution and coin tossing (reprint, Theoretical Computer Science, 2014)', 'https://doi.org/10.1016/j.tcs.2014.05.025'],
  shor: ['Shor — Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer (arXiv)', 'https://arxiv.org/abs/quant-ph/9508027'],
  grover: ['Grover — A fast quantum mechanical algorithm for database search (arXiv)', 'https://arxiv.org/abs/quant-ph/9605043'],
  klm: ['Knill, Laflamme & Milburn — A scheme for efficient quantum computation with linear optics (Nature, 2001)', 'https://doi.org/10.1038/35051009'],
  photonicsreview: ['Wang, Sciarrino, Laing & Thompson — Integrated photonic quantum technologies (Nature Photonics, 2020)', 'https://doi.org/10.1038/s41566-019-0532-1'],
  surface: ['Fowler et al. — Surface codes: towards practical large-scale quantum computation (arXiv)', 'https://arxiv.org/abs/1208.0928'],
  atominterf: ['Kasevich & Chu — Atomic interferometry using stimulated Raman transitions (Phys. Rev. Lett., 1991)', 'https://doi.org/10.1103/PhysRevLett.67.181'],
  magnetometry: ['Budker & Romalis — Optical magnetometry (Nature Physics, 2007)', 'https://doi.org/10.1038/nphys566'],
  qinternet: ['Kimble — The quantum internet (Nature, 2008)', 'https://doi.org/10.1038/nature07127'],
  repeater: ['Briegel, Dür, Cirac & Zoller — Quantum repeaters (Phys. Rev. Lett., 1998)', 'https://doi.org/10.1103/PhysRevLett.81.5932'],
  qrng: ['Herrero-Collantes & Garcia-Escartin — Quantum random number generators (Rev. Mod. Phys., 2017)', 'https://doi.org/10.1103/RevModPhys.89.015004'],
  vqe: ['Peruzzo et al. — A variational eigenvalue solver on a photonic quantum processor (Nature Communications, 2014)', 'https://doi.org/10.1038/ncomms5213'],
  qaoa: ['Farhi, Goldstone & Gutmann — A Quantum Approximate Optimization Algorithm (arXiv)', 'https://arxiv.org/abs/1411.4028'],
  si: ['BIPM — The International System of Units (SI)', 'https://www.bipm.org/en/measurement-units'],
  gum: ['JCGM — Guides in metrology (GUM: evaluation of measurement data)', 'https://www.bipm.org/en/committees/jc/jcgm/publications'],
  wcag: ['W3C — Web Content Accessibility Guidelines (WCAG) 2.2', 'https://www.w3.org/TR/WCAG22/'],
  dpdp: ['Digital Personal Data Protection Act, 2023 (India Code, official text)', 'https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf'],
  dpdprules: ['MeitY — DPDP Rules, 2025, G.S.R. 846(E)', 'https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf'],
  dpdpcommence: ['MeitY — Commencement notification, G.S.R. 843(E)', 'https://www.meity.gov.in/static/uploads/2025/11/c56ceae6c383460ca69577428d36828b.pdf']
};
export const refs = (...keys) => keys.map((k) => { if (!REF[k]) throw new Error('Unknown ref ' + k); return REF[k]; });
