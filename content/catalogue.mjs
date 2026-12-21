import { r, STATUS as S } from './schema.mjs';
import technology from './technology.mjs';
import systems from './systems.mjs';
import { hardware, research } from './hardware-research.mjs';
import { industries, company, engagement } from './industries-company.mjs';
import { programmeFor } from './programmes.mjs';

const special = [
  r({ path: '/', id: 'home', template: 'home', status: S.CORPORATE, nav: 'Home', title: 'QIRIS — The Signal',
    desc: 'QIRIS is a quantum and deep-technology engineering organisation in Bangalore, working from photonics and sensing to cryptography, space systems and software.', cta: 'other' }),
  r({ path: '/technology-atlas/', template: 'atlas', status: S.CORPORATE, nav: 'Technology atlas', title: 'Technology atlas', parent: '/',
    desc: 'A navigable directory of every QIRIS technology, system, hardware concept, research area and application.', cta: 'other' }),
  r({ path: '/whitepapers/', template: 'whitepapers', status: S.CORPORATE, nav: 'Whitepapers', title: 'Whitepapers', parent: '/research/',
    desc: 'Research and engineering publications from QIRIS, available as PDF.', cta: 'research' }),
  r({ path: '/contact/', template: 'contact', status: S.CORPORATE, nav: 'Contact', title: 'Contact and project enquiries', parent: '/',
    desc: 'Discuss a project with QIRIS. Headquarters: Electronic City, Bangalore. Email: info@qiris.in.', cta: 'other' }),
  r({ path: '/privacy/', template: 'legal', status: S.CORPORATE, nav: 'Privacy', title: 'Privacy Policy', parent: '/', index: false,
    desc: 'How QIRIS handles personal data on this website and in project enquiries. Draft pending legal review.', extra: { kind: 'privacy' } }),
  r({ path: '/terms/', template: 'legal', status: S.CORPORATE, nav: 'Terms', title: 'Terms and Conditions', parent: '/', index: false,
    desc: 'Terms for using the QIRIS website. Draft pending legal review.', extra: { kind: 'terms' } }),
  r({ path: '/data-rights/', template: 'datarights', status: S.CORPORATE, nav: 'Data rights', title: 'Data rights and grievances', parent: '/', index: false,
    desc: 'How to ask QIRIS about your personal data, withdraw consent, request correction or erasure, nominate, or raise a grievance.' }),
  r({ path: '/accessibility/', template: 'legal', status: S.CORPORATE, nav: 'Accessibility', title: 'Accessibility statement', parent: '/',
    desc: 'Accessibility approach, known limitations and how to give feedback.', extra: { kind: 'accessibility' } }),
  r({ path: '/404.html', id: 'not-found', template: 'notfound', status: S.CORPORATE, nav: 'Not found', title: 'Page not found', parent: null, index: false,
    desc: 'The page you asked for does not exist.' })
];

export const routes = [special[0], special[1], ...company, ...technology, ...systems, ...hardware,
  ...research.slice(0, 9), special[2], ...research.slice(9), ...industries, ...engagement, ...special.slice(3)];

// Apply the canonical programme registry: every route belonging to a programme shows that programme's status.
for (const r of routes) {
  const p = programmeFor(r.path);
  if (p) { r.status = p.status; r.programme = p.id; }
}

// Atlas domain clusters
export const DOMAINS = [
  ['compute', 'Compute'],
  ['secure', 'Secure communication'],
  ['sense', 'Sense and space'],
  ['photonics', 'Photonics and hardware'],
  ['applied', 'Intelligent applications']
];
export function domainOf(path) {
  const p = path;
  if (/photonic|integrated-photonics|semiconductor|packaging|optical-interfaces|hardware\/$/.test(p)) return 'photonics';
  if (/crypt|nexus|qkd|qrng|key-distribution|randomness|communications|networking|secure-mobile|cybersecurity|cryptographic|agility|healthcare|telecom|banking|government/.test(p)) return 'secure';
  if (/sens|gravim|magnet|inertial|metrology|space|atlas|prism|aerospace|energy/.test(p)) return 'sense';
  if (/qio|edge|digital-twins|inspired|scientific-software|embedded|industries|logistics|manufactur|pharma|artificial/.test(p)) return 'applied';
  return 'compute';
}
export const TYPES = [['technologies', 'Technology'], ['systems', 'Systems'], ['hardware', 'Hardware'], ['research', 'Research'], ['industries', 'Application']];
export function typeOf(path) {
  const s = path.split('/')[1];
  if (s === 'whitepapers') return 'research';
  return TYPES.find(([k]) => k === s)?.[0] || null;
}

export const PRIMARY_NAV = [
  ['/technologies/', 'Technologies'], ['/systems/', 'Systems'], ['/research/', 'Research'],
  ['/whitepapers/', 'Whitepapers'], ['/about/', 'Company']
];

export const DIRECTORY_GROUPS = [
  { id: 'technologies', label: 'Technologies', root: '/technologies/', sub: [
    ['Compute', ['/technologies/quantum-computing/', '/technologies/photonic-quantum-computing/', '/technologies/quantum-algorithms/', '/technologies/quantum-error-correction/', '/technologies/processor-calibration/', '/technologies/quantum-inspired-computing/']],
    ['Security and communication', ['/technologies/quantum-cybersecurity/', '/technologies/post-quantum-cryptography/', '/technologies/cryptographic-agility/', '/technologies/quantum-communications/', '/technologies/quantum-key-distribution/', '/technologies/quantum-randomness/', '/technologies/quantum-networking/']],
    ['Sensing', ['/technologies/quantum-sensing/', '/technologies/gravimetry/', '/technologies/magnetometry/', '/technologies/inertial-navigation/', '/technologies/precision-metrology/']],
    ['Photonics, space and intelligence', ['/technologies/integrated-photonics/', '/technologies/semiconductor-engineering/', '/technologies/space-technology/', '/technologies/edge-ai/', '/technologies/digital-twins/']]] },
  { id: 'systems', label: 'Systems', root: '/systems/', sub: [
    ['Flagship programmes', ['/systems/q-crypt/', '/systems/q-nexus/', '/systems/q-atlas/', '/systems/photonic-quantum-computer/']],
    ['Q-Crypt', ['/systems/q-crypt/discover-assess/', '/systems/q-crypt/migrate-validate/', '/systems/q-crypt/protect-govern-monitor/', '/systems/q-crypt/consulting/']],
    ['Q-Nexus and Q-Atlas', ['/systems/q-nexus/one/', '/systems/q-nexus/network/', '/systems/q-nexus/identity-and-trust/', '/systems/q-atlas/sensing/', '/systems/q-atlas/communication/', '/systems/q-atlas/autonomous-computing/']],
    ['Portfolio', ['/systems/q-studio/', '/systems/q-cortex/', '/systems/q-learning/', '/systems/prism-5/', '/systems/qio/', '/systems/edge-intelligence/', '/systems/scientific-software/', '/systems/photonic-quantum-computer/architecture/', '/systems/photonic-quantum-computer/engineering-roadmap/']]] },
  { id: 'hardware', label: 'Hardware', root: '/hardware/', sub: [
    ['Photonics', ['/hardware/photonic-processors/', '/hardware/quantum-optical-interfaces/', '/hardware/packaging-and-validation/']],
    ['Sensing', ['/hardware/quantum-gravimeter/', '/hardware/quantum-magnetometer/', '/hardware/quantum-inertial-systems/']],
    ['Security and compute', ['/hardware/qrng-modules/', '/hardware/qkd-systems/', '/hardware/secure-mobile-devices/', '/hardware/space-grade-computing/', '/hardware/embedded-intelligence/']]] },
  { id: 'research', label: 'Research', root: '/research/', sub: [
    ['Focus areas', ['/research/quantum-information/', '/research/photonic-architectures/', '/research/cryptographic-systems/', '/research/sensing-and-metrology/', '/research/space-systems/', '/research/computational-science/']],
    ['Publishing', ['/whitepapers/', '/research/publications/', '/research/reproducibility/', '/research/collaborations/', '/research/intellectual-property/']]] },
  { id: 'industries', label: 'Industries', root: '/industries/', sub: [
    ['Sectors', ['/industries/banking-and-finance/', '/industries/healthcare/', '/industries/pharmaceuticals-and-drug-discovery/', '/industries/telecommunications/', '/industries/semiconductors/', '/industries/energy-and-utilities/', '/industries/manufacturing/']],
    ['More sectors', ['/industries/logistics/', '/industries/aerospace/', '/industries/space/', '/industries/government-and-critical-infrastructure/', '/industries/academia/', '/industries/artificial-intelligence/']]] },
  { id: 'company', label: 'Company', root: '/about/', sub: [
    ['About', ['/about/', '/about/origins/', '/about/vision/', '/about/engineering-philosophy/', '/about/roadmap/', '/about/leadership/', '/about/company-information/', '/news/']],
    ['Work with us', ['/work-with-us/', '/work-with-us/enterprise/', '/work-with-us/institutions/', '/work-with-us/research-partners/', '/work-with-us/engineering-partners/', '/careers/', '/careers/research-and-engineering/', '/careers/internships/']]] }
];
