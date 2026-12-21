// QIRIS — The Signal. Progressive enhancement only: every page works without this file.
import { initMotion } from './motion-preference.js';
import { initNavigation } from './navigation.js';
import { initScenes } from './scene-controller.js';
import { initInspectors } from './inspector.js';
import { initAtlas } from './atlas.js';
import { initWhitepapers } from './whitepapers.js';
import { initEnquiry } from './enquiry.js';
import { initDataRights } from './data-rights.js';
import { initCursor } from './cursor.js';

const root = document.documentElement;
root.classList.remove('no-js');
root.classList.add('js');

const safe = (name, fn) => { try { fn(); } catch (err) { console.error(`[qiris] ${name} failed`, err); } };

const motion = initMotion();
safe('navigation', () => initNavigation());
safe('inspectors', () => initInspectors());
safe('scenes', () => initScenes(motion));
safe('atlas', () => initAtlas());
safe('whitepapers', () => initWhitepapers());
safe('enquiry', () => initEnquiry());
safe('data-rights', () => initDataRights());
safe('cursor', () => initCursor(motion));
