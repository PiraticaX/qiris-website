// Static page renderer. All dynamic values pass through esc(); authored legal HTML is trusted source.
import { PRIMARY_NAV, DIRECTORY_GROUPS, DOMAINS, TYPES, domainOf, typeOf } from '../../content/catalogue.mjs';
import { TOPICS, PROJECT_AREAS, ENGAGEMENT_TYPES } from '../../content/schema.mjs';
import { PROGRAMMES, STATUS_ORDER } from '../../content/programmes.mjs';
import { privacySections, termsSections, accessibilitySections, DATA_RIGHTS_SUBJECTS } from '../../content/legal.mjs';
import { sceneArtFor } from '../scenes/home-scenes.mjs';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

export function createRenderer(ctx) {
  const { site, legal, routes, byPath, assets, whitepapers, scenes, rev, year } = ctx;
  const base = site.basePath.replace(/\/?$/, '/');
  const formOrigin = site.enquiry.endpoint ? new URL(site.enquiry.endpoint).origin : '';
  const url = (p) => (p.startsWith('http') || p.startsWith('mailto:') ? p : base + p.replace(/^\//, ''));
  const abs = (p) => site.siteUrl.replace(/\/$/, '') + base.replace(/\/$/, '') + p;
  const tokens = (html) => html.replace(/\{\{url:([^}]+)\}\}/g, (_, p) => url(p));
  const arrow = (dir = 'right') => `<svg class="arw" viewBox="0 0 16 10" aria-hidden="true" focusable="false"><path d="${dir === 'down' ? 'M8 1v8M4 5l4 4 4-4' : dir === 'ext' ? 'M3 9l9-8M5 1h7v7' : 'M1 5h13M10 1l4 4-4 4'}"/></svg>`;
  const link = (p, label, cls = '') => `<a href="${esc(url(p))}"${cls ? ` class="${cls}"` : ''}>${esc(label)}</a>`;
  const navOf = (p) => byPath.get(p)?.nav || p;

  // ------------------------------------------------------------------ head
  function head(route) {
    const title = route.path === '/' ? route.title : `${route.title} · QIRIS`;
    const noindex = !site.release.indexing || !route.index;
    const csp = [`default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `img-src 'self' data:`, `font-src 'self'`,
      `connect-src 'self'${formOrigin ? ' ' + formOrigin : ''}`,
      `form-action 'self'${formOrigin ? ' ' + formOrigin : ''}`,
      `base-uri 'self'`, `object-src 'none'`, `frame-src 'none'`].join('; ');
    const canonical = route.path === '/404.html' ? null : abs(route.path);
    return `<!DOCTYPE html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="${esc(csp)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(route.description)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}<meta name="theme-color" content="#000000">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="QIRIS">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(route.description)}">
${canonical ? `<meta property="og:url" content="${esc(canonical)}">\n` : ''}<meta property="og:image" content="${esc(abs('/assets/brand/og-image.png'))}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="512x512" href="${url('/assets/brand/qiris-icon-512.png')}">
<link rel="icon" type="image/svg+xml" sizes="any" href="${url('/assets/brand/favicon-qiris.svg')}">
<link rel="apple-touch-icon" href="${url('/assets/brand/favicon-180.png')}">
<link rel="preload" href="${url('/assets/fonts/Geist-Regular.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${url('/assets/fonts/Geist-SemiBold.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${url(assets.css)}">
${route.path === '/' ? `<script src="${url(assets.entryGate)}"></script>
` : ''}<script type="module" src="${url(assets.js)}"></script>
${structured(route)}
</head>`;
  }

  function structured(route) {
    const items = [];
    if (route.path === '/') items.push({ '@context': 'https://schema.org', '@type': 'Organization', name: 'QIRIS', legalName: site.legalName, url: abs('/'), logo: abs('/assets/brand/qiris-logo-horizontal-560.png'), email: site.email, address: { '@type': 'PostalAddress', addressLocality: 'Electronic City, Bangalore', addressCountry: 'IN' } });
    const crumbs = breadcrumbList(route);
    if (crumbs.length > 1) items.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.nav, item: abs(c.path) })) });
    // JSON-LD is data, not script; CSP script-src does not apply to application/ld+json. Escape "<".
    return items.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  }

  function breadcrumbList(route) {
    const out = [];
    let cur = route;
    while (cur) { out.unshift(cur); cur = cur.parent ? byPath.get(cur.parent) : null; }
    return out;
  }

  // ------------------------------------------------------------------ shell
  function header(route) {
    const cur = '/' + (route.path.split('/')[1] || '') + '/';
    return `<a class="skip-link" href="#main">Skip to content</a>${route.path === '/' ? `<a class="skip-link" href="${url('/technology-atlas/')}">Skip cinematic experience</a>` : ''}
<header class="site-header" data-header>
  <div class="hdr">
    <a class="brand" href="${url('/')}" aria-label="QIRIS home"><img src="${url('/assets/brand/qiris-logo-horizontal-560.png')}" alt="QIRIS" width="140" height="39"></a>
    <nav class="primary" aria-label="Primary"><ul>${PRIMARY_NAV.map(([p, l]) => `<li><a href="${url(p)}"${cur === p || (p === '/about/' && ['/about/', '/news/', '/careers/', '/work-with-us/'].includes(cur)) ? ' aria-current="true"' : ''}>${esc(l)}</a></li>`).join('')}</ul></nav>
    <div class="hdr-actions">
      <a class="hdr-cta link-arrow" href="${url('/contact/')}">Discuss a project${arrow()}</a>
      <button type="button" class="motion-toggle" data-motion-toggle aria-pressed="false" hidden><span class="mt-label">Still view</span></button>
      <a class="menu-btn" href="${url('/technology-atlas/')}#catalogue" data-menu-open aria-haspopup="dialog" aria-controls="directory">Menu</a>
    </div>
  </div>
</header>`;
  }

  function directory() {
    const groupLinks = (g) => g.sub.map(([label, paths]) => `<div class="dir-sub"><h3 class="mono-h">${esc(label)}</h3><ul>${paths.map((p) => `<li>${link(p, navOf(p))}</li>`).join('')}</ul></div>`).join('');
    return `<dialog class="directory" id="directory" aria-label="Site directory">
  <div class="dir-head">
    <a class="brand" href="${url('/')}"><img src="${url('/assets/brand/qiris-logo-horizontal-560.png')}" alt="QIRIS" width="140" height="39"></a>
    <button type="button" class="dir-close" data-menu-close>Close</button>
  </div>
  <div class="dir-body">
    <div class="dir-left">
      <div class="dir-search" role="search">
        <label for="dir-q" class="mono-h">Search the site</label>
        <input id="dir-q" type="search" autocomplete="off" spellcheck="false" data-dir-search placeholder="e.g. key distribution">
        <p class="dir-count" data-dir-count aria-live="polite"></p>
        <ul class="dir-results" data-dir-results></ul>
      </div>
      <ul class="dir-groups" role="list">${DIRECTORY_GROUPS.map((g, i) => `<li><button type="button" class="dir-group" data-dir-group="${g.id}" aria-pressed="${i === 0}">${esc(g.label)}</button></li>`).join('')}</ul>
      <ul class="dir-direct">${[['/technology-atlas/', 'Technology atlas'], ['/research/', 'Research'], ['/whitepapers/', 'Whitepapers'], ['/contact/', 'Contact'], ['/privacy/', 'Privacy'], ['/terms/', 'Terms']].map(([p, l]) => `<li>${link(p, l)}</li>`).join('')}</ul>
    </div>
    <div class="dir-right">${DIRECTORY_GROUPS.map((g, i) => `<details class="dir-panel${i === 0 ? ' is-active' : ''}" data-dir-panel="${g.id}" open><summary>${esc(g.label)}</summary><p class="dir-root">${link(g.root, `${g.label} overview`, 'link-arrow')}</p><div class="dir-subs">${groupLinks(g)}</div></details>`).join('')}</div>
  </div>
</dialog>`;
  }

  function footer() {
    const col = (title, items) => `<div class="f-col"><h2 class="mono-h">${esc(title)}</h2><ul>${items.map(([p, l]) => `<li>${link(p, l)}</li>`).join('')}</ul></div>`;
    return `<footer class="site-footer">
  <div class="wrap f-grid">
    <div class="f-id">
      <img src="${url('/assets/brand/qiris-logo-horizontal-560.png')}" alt="QIRIS" width="140" height="39" loading="lazy">
      <p>${esc(site.legalName)}<br>${esc(site.headquarters)}<br><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
    </div>
    ${col('Technology', [['/technologies/', 'Technologies'], ['/technology-atlas/', 'Technology atlas'], ['/hardware/', 'Hardware'], ['/industries/', 'Industries']])}
    ${col('Systems', [['/systems/q-crypt/', 'Q-Crypt'], ['/systems/q-nexus/', 'Q-Nexus'], ['/systems/q-atlas/', 'Q-Atlas'], ['/systems/photonic-quantum-computer/', 'Photonic quantum computer']])}
    ${col('Research', [['/research/', 'Research'], ['/whitepapers/', 'Whitepapers'], ['/research/publications/', 'Publications'], ['/research/collaborations/', 'Collaborations']])}
    ${col('Company', [['/about/', 'About'], ['/news/', 'News'], ['/careers/', 'Careers'], ['/work-with-us/', 'Work with us']])}
    ${col('Contact', [['/contact/', 'Project enquiry'], ['/data-rights/', 'Data rights'], ['/privacy/', 'Privacy'], ['/terms/', 'Terms'], ['/accessibility/', 'Accessibility']])}
  </div>
  <div class="wrap f-base">
    <p>© ${year} ${esc(site.legalName)}. All rights reserved. QIRIS is the brand of ${esc(site.legalName)}.</p>
    <p class="f-tools"><button type="button" class="text-btn" data-motion-reset hidden>Reset motion preference</button> <a href="#top">Return to top</a></p>
  </div>
</footer>`;
  }

  function page(route, mainHtml, { bodyClass = '' } = {}) {
    return `${head(route)}
<body class="${esc(bodyClass)}" id="top" data-base="${esc(base)}" data-rev="${esc(rev)}">
${header(route)}
${directory()}
<main id="main" tabindex="-1">
${mainHtml}
</main>
${footer()}
<div class="cursor-dot" aria-hidden="true"></div>
</body>
</html>
`;
  }

  // ------------------------------------------------------------------ shared blocks
  const crumbs = (route) => {
    const list = breadcrumbList(route);
    if (list.length < 2) return '';
    return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${list.map((c, i) => i === list.length - 1 ? `<li aria-current="page">${esc(c.nav)}</li>` : `<li>${link(c.path, c.path === '/' ? 'Home' : c.nav)}</li>`).join('')}</ol></nav>`;
  };
  const status = (s) => `<p class="status"><span class="status-mark" aria-hidden="true"></span><span class="mono">Status</span> ${esc(s)}</p>`;
  const SECTION_LABEL = { technologies: 'Technology', systems: 'System', hardware: 'Hardware', research: 'Research', industries: 'Industry', about: 'Company', 'work-with-us': 'Work with us', careers: 'Careers', news: 'Company', whitepapers: 'Research' };

  function figure(artKey, { inspector = false, caption = '', hardwareNote = false } = {}) {
    const sc = artKey ? sceneArtFor(artKey) : null;
    if (!sc) return '';
    const parts = sc.parts.filter(([id]) => sc.svg.join('').includes(`data-part="${id}"`));
    return `<figure class="art-fig" data-inspect-root>
  <div class="art"><svg viewBox="0 0 800 600" role="img" aria-label="${esc(sc.figLabel)}" class="scene-svg still-svg" preserveAspectRatio="xMidYMid meet">${sc.svg.join('')}</svg></div>
  <figcaption><span class="tag"><span class="tag-line" aria-hidden="true"></span>${esc(hardwareNote ? 'Conceptual illustration; not a manufacturing drawing' : sc.tag)}</span>${caption ? `<span class="cap">${esc(caption)}</span>` : ''}</figcaption>
  ${inspector && parts.length ? inspectorHtml(sc.id + '-sub', parts) : ''}
</figure>`;
  }

  function inspectorHtml(id, parts) {
    return `<div class="inspector" data-inspector>
  <p class="mono-h" id="${id}-l">Inspect components</p>
  <ul class="hotspots" aria-labelledby="${id}-l">${parts.map(([pid, l]) => `<li><button type="button" class="hotspot" data-part-btn="${esc(pid)}" aria-pressed="false" aria-controls="${id}-note">${esc(l)}</button></li>`).join('')}</ul>
  <div class="note" id="${id}-note" data-note aria-live="polite">${parts.map(([pid, l, note, href]) => `<div class="note-item" data-note-for="${esc(pid)}" hidden><p class="note-title">${esc(l)}</p><p>${esc(note)}</p>${href ? `<p>${link(href, 'Read the detail', 'link-arrow')}</p>` : ''}</div>`).join('')}<p class="note-empty" data-note-empty>Select a component to read what it does.</p></div>
</div>`;
  }

  const sectionsHtml = (route) => route.sections.map((s) => `<section class="ed-sec"><h2>${esc(s.h)}</h2>${s.p.map((p) => `<p>${esc(p)}</p>`).join('')}${s.list ? `<ul class="ed-list">${s.list.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>` : ''}</section>`).join('');

  function extras(route) {
    let out = '';
    if (route.questions.length) out += `<section class="ed-sec"><h2>Open research questions</h2><ul class="ed-list">${route.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></section>`;
    const papers = whitepapers.filter((w) => (w.relatedRoutes || []).includes(route.path));
    if (papers.length) out += `<aside class="refs"><h2 class="mono-h">Related whitepapers</h2><ul>${papers.map((w) => `<li><a href="${esc(url(w.href))}" target="_blank" rel="noopener noreferrer">${esc(w.title)} (PDF)<span class="sr-only"> (opens in a new tab)</span>${arrow('ext')}</a></li>`).join('')}</ul></aside>`;
    if (route.refs.length) out += `<aside class="refs" aria-labelledby="refs-${route.id}"><h2 id="refs-${route.id}" class="mono-h">Further reading</h2><ul>${route.refs.map((r) => `<li><a href="${esc(r.url)}" rel="noopener noreferrer" target="_blank">${esc(r.label)}<span class="sr-only"> (opens in a new tab)</span>${arrow('ext')}</a></li>`).join('')}</ul><p class="refs-note">These sources support the general scientific statements on this page; they do not describe QIRIS work. Links checked 21 December 2026.</p></aside>`;
    if (route.related.length) out += `<nav class="related" aria-labelledby="rel-${route.id}"><h2 id="rel-${route.id}" class="mono-h">Related</h2><ul>${route.related.filter((p) => byPath.has(p)).map((p) => { const r = byPath.get(p); return `<li><a href="${esc(url(p))}"><span class="rel-t">${esc(r.nav)}</span><span class="rel-s">${esc(r.status)}</span>${arrow()}</a></li>`; }).join('')}</ul></nav>`;
    void papers;
    return out;
  }

  const ctaBlock = (route) => `<section class="cta-band"><div class="wrap cta-in"><h2>Work with QIRIS on ${esc(TOPICS[route.ctaTopic] === 'Other' ? 'your project' : TOPICS[route.ctaTopic].toLowerCase())}</h2><p>Tell us about your organisation and the problem you are working on.</p><a class="btn" href="${esc(url('/contact/'))}?topic=${esc(route.ctaTopic)}">${route.template === 'industry' ? 'Enquire about an engagement' : 'Discuss a project'}${arrow()}</a></div></section>`;

  // ------------------------------------------------------------------ page types
  function detail(route) {
    const eyebrow = SECTION_LABEL[route.section] || 'QIRIS';
    const isHw = route.template === 'hardware';
    const art = figure(route.art, { inspector: isHw || route.template === 'system', hardwareNote: isHw });
    return page(route, `
<article class="detail tpl-${route.template}">
  <header class="detail-hero wrap${art ? '' : ' no-art'}">
    <div class="hero-text">
      ${crumbs(route)}
      <p class="eyebrow mono">${esc(eyebrow)}</p>
      <h1>${esc(route.h1)}</h1>
      <p class="lede">${esc(route.lede)}</p>
      ${status(route.status)}
      ${route.path === '/systems/q-studio/' ? `<p><a class="btn" href="https://q-studio.qiris.in">Access Q-Studio${arrow('ext')}</a></p>` : ''}
    </div>
    ${art}
  </header>
  <div class="wrap detail-body">
    <div class="ed">${sectionsHtml(route)}</div>
    <div class="ed-side">${extras(route)}</div>
  </div>
</article>
${ctaBlock(route)}`);
  }

  function index(route) {
    const children = routes.filter((r) => r.parent === route.path && r.publish && r.path !== route.path);
    const grouped = route.path === '/systems/' ? groupBy(children, (r) => r.status) : [[null, children]];
    return page(route, `
<article class="detail tpl-index">
  <header class="detail-hero wrap">
    <div class="hero-text">${crumbs(route)}<h1>${esc(route.h1)}</h1><p class="lede">${esc(route.lede)}</p></div>
    ${figure(route.art)}
  </header>
  <div class="wrap">
    ${route.sections.length ? `<div class="ed ed-intro">${sectionsHtml(route)}</div>` : ''}
    ${grouped.map(([g, list]) => `${g ? `<h2 class="list-h mono-h">${esc(g)}</h2>` : ''}<ul class="route-list">${list.map((c) => `<li><a href="${esc(url(c.path))}"><span class="rl-t">${esc(c.nav)}</span><span class="rl-d">${esc(c.description)}</span><span class="rl-s mono">${esc(c.status)}</span>${arrow()}</a></li>`).join('')}</ul>`).join('')}
  </div>
</article>
${ctaBlock(route)}`);
  }
  const groupBy = (arr, fn) => { const m = new Map(); for (const a of arr) { const k = fn(a); if (!m.has(k)) m.set(k, []); m.get(k).push(a); } return [...m.entries()]; };

  function editorial(route) {
    if (route.template !== 'editorial') return detail(route);
    const children = routes.filter((r) => r.parent === route.path && r.publish);
    return page(route, `
<article class="detail tpl-editorial">
  <header class="detail-hero wrap${route.art ? '' : ' no-art'}">
    <div class="hero-text">${crumbs(route)}<h1>${esc(route.h1)}</h1><p class="lede">${esc(route.lede)}</p></div>
    ${figure(route.art)}
  </header>
  <div class="wrap detail-body">
    <div class="ed">${sectionsHtml(route)}${children.length ? `<ul class="route-list">${children.map((c) => `<li><a href="${esc(url(c.path))}"><span class="rl-t">${esc(c.nav)}</span><span class="rl-d">${esc(c.description)}</span>${arrow()}</a></li>`).join('')}</ul>` : ''}</div>
    <div class="ed-side">${extras(route)}</div>
  </div>
</article>
${ctaBlock(route)}`);
  }

  // ------------------------------------------------------------------ home
  function home(route) {
    const chapter = (s, i) => {
      const parts = s.parts;
      return `<section class="chapter" id="${s.id}" data-chapter="${s.id}" data-still="${s.still}" aria-labelledby="${s.id}-h">
  <div class="stage">
    <div class="wrap stage-grid">
      <div class="ch-text">
        <p class="eyebrow mono">${esc(s.act)} · ${esc(s.name)}</p>
        ${i === 0 ? `<h1 id="${s.id}-h" class="hero-h">${esc(s.h)}</h1>` : `<h2 id="${s.id}-h" class="scene-h">${esc(s.h)}</h2>`}
        <p class="ch-sub">${esc(s.sub)}</p>
        <p class="ch-ctas"><a class="link-arrow strong" href="${esc(url(s.cta[0]))}">${esc(s.cta[1])}${arrow()}</a>${s.cta2 ? ` <a class="link-arrow quiet" href="${esc(url(s.cta2[0]))}">${esc(s.cta2[1])}${arrow()}</a>` : ''}</p>
        ${s.sublinks ? `<ul class="sublinks">${s.sublinks.map(([p, l]) => `<li>${link(p, l)}</li>`).join('')}</ul>` : ''}
        <ol class="phases" aria-label="${esc(s.name)} sequence">${s.phases.map(([a, b, l]) => `<li data-phase="${a} ${b}">${esc(l)}</li>`).join('')}</ol>
        ${inspectorHtml(s.id, parts)}
        ${s.toggle ? `<p class="toggle-row"><button type="button" class="btn-ghost" data-assemble aria-pressed="false">Assembled view</button></p>` : ''}
        ${s.relations ? `<details class="relations"><summary>All relationships as text</summary><ul>${s.relations.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></details>` : ''}
      </div>
      <figure class="ch-art" data-inspect-root>
        <div class="art"><svg viewBox="0 0 800 600" class="scene-svg" role="img" aria-label="${esc(s.figLabel)}" preserveAspectRatio="xMidYMid meet">${s.svg.join('')}</svg></div>
        <figcaption><span class="tag"><span class="tag-line" aria-hidden="true"></span>${esc(s.tag)}</span> ${link(s.detail[0], s.detail[1] + ' detail', 'cap-link')}</figcaption>
      </figure>
    </div>
  </div>
</section>`;
    };
    const papers = whitepapers.length;
    const rail = `<nav class="rail" aria-label="Chapters" data-rail><ol>${scenes.map((s) => `<li><a href="#${s.id}" data-rail-link="${s.id}"><span class="rail-n mono">${esc(s.act.replace('Act ', '0'))}</span><span class="rail-l">${esc(s.name)}</span></a></li>`).join('')}</ol></nav>`;
    return page(route, `
<div class="entry" aria-hidden="true" hidden>
  <div class="entry-mark">
    <img class="entry-logo" src="${url('/assets/brand/qiris-logo-horizontal-560.png')}" alt="" width="560" height="156" decoding="sync">
    <svg class="entry-svg" viewBox="0 0 1406 391" focusable="false">
      <g class="e-reg"><line x1="170" y1="195" x2="210" y2="195"/><line x1="190" y1="175" x2="190" y2="215"/></g>
      <line class="e-line" x1="190" y1="195" x2="520" y2="195" pathLength="1"/>
      <g class="e-contours"><path d="M190 55 A140 140 0 0 0 190 335" pathLength="1"/><path d="M190 55 A140 140 0 0 1 190 335" pathLength="1"/></g>
      <circle class="e-dot" cx="190" cy="195" r="9"/>
    </svg>
  </div>
</div>
${rail}
<div class="home-tools wrap"><a class="link-arrow quiet" href="#origin" data-follow-signal>Follow the signal${arrow('down')}</a><a class="link-arrow quiet" href="${url('/technology-atlas/')}">Technical view${arrow()}</a></div>
${scenes.map(chapter).join('\n')}
<section class="coda" aria-labelledby="coda-h">
  <div class="wrap coda-grid">
    <div>
      <h2 id="coda-h">Work with QIRIS</h2>
      <p class="lede">We work with enterprises, institutions, research groups and engineering partners on quantum computing, cryptographic modernisation, sensing, communication and space research.</p>
      <p><a class="btn" href="${url('/contact/')}">Discuss a project${arrow()}</a></p>
    </div>
    <dl class="facts">
      <div><dt class="mono-h">Headquarters</dt><dd>${esc(site.headquarters)}</dd></div>
      <div><dt class="mono-h">Email</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd></div>
      <div><dt class="mono-h">Publications</dt><dd>${link('/whitepapers/', papers ? `Whitepapers (${papers})` : 'Whitepapers')} · ${link('/research/', 'Research')} · ${link('/technology-atlas/', 'Explore all technologies')}</dd></div>
    </dl>
  </div>
</section>`, { bodyClass: 'is-home' });
  }

  // ------------------------------------------------------------------ atlas
  function atlas(route) {
    const items = routes.filter((r) => r.publish && typeOf(r.path) && r.path.split('/').length > 3 || ['/whitepapers/'].includes(r.path));
    const dCount = Object.fromEntries(DOMAINS.map(([d]) => [d, items.filter((i) => domainOf(i.path) === d).length]));
    const pos = { compute: [170, 160], secure: [470, 120], sense: [650, 330], photonics: [300, 420], applied: [520, 470] };
    const clusterSvg = `<svg viewBox="0 0 800 600" class="scene-svg still-svg atlas-svg" role="img" aria-label="Schematic of five technology domain clusters: compute, secure communication, sense and space, photonics and hardware, intelligent applications. Lines show intended relationships.">
      ${[['compute', 'photonics'], ['compute', 'secure'], ['secure', 'sense'], ['photonics', 'sense'], ['applied', 'compute'], ['applied', 'sense'], ['photonics', 'secure']].map(([a, b]) => `<line class="g dash" x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}"/>`).join('')}
      ${DOMAINS.map(([d, l]) => { const [x, y] = pos[d]; const n = dCount[d]; return `<g class="cluster" data-cluster="${d}"><circle class="w fillk" cx="${x}" cy="${y}" r="${30 + n * 2}"/>${Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return `<circle class="wf" cx="${(x + Math.cos(a) * (18 + n)).toFixed(1)}" cy="${(y + Math.sin(a) * (18 + n)).toFixed(1)}" r="2"/>`; }).join('')}<circle class="sf cluster-dot" cx="${x}" cy="${y}" r="5"/><text class="lbl" x="${x - l.length * 3.6}" y="${y + 52 + n * 2}">${esc(l)}</text></g>`; }).join('')}
    </svg>`;
    return page(route, `
<article class="detail tpl-atlas">
  <header class="detail-hero wrap">
    <div class="hero-text">${crumbs(route)}<h1>Technology atlas</h1><p class="lede">Every technology, system, hardware concept, research area and application on this site, in one navigable directory. Filter by type, search by name, and select an entry to see its status and a direct link.</p><p class="small">Relationships shown are intended links, not tested interoperability.</p></div>
    <figure class="art-fig"><div class="art">${clusterSvg}</div><figcaption><span class="tag"><span class="tag-line" aria-hidden="true"></span>Five domain clusters · schematic</span></figcaption></figure>
  </header>
  <div class="wrap atlas" id="catalogue" data-atlas>
    <div class="atlas-controls">
      <div class="field"><label for="atlas-q">Search</label><input id="atlas-q" type="search" data-atlas-q autocomplete="off" placeholder="Search titles and descriptions"></div>
      <fieldset class="chips"><legend>Type</legend>${[['all', 'All'], ...TYPES].map(([k, l], i) => `<label class="chip"><input type="radio" name="atlas-type" value="${k}"${i === 0 ? ' checked' : ''} data-atlas-type> <span>${esc(l)}</span></label>`).join('')}</fieldset>
      <div class="field"><label for="atlas-domain">Domain</label><select id="atlas-domain" data-atlas-domain><option value="all">All domains</option>${DOMAINS.map(([d, l]) => `<option value="${d}">${esc(l)}</option>`).join('')}</select></div>
      <div class="field"><label for="atlas-status">Status</label><select id="atlas-status" data-atlas-status><option value="all">All statuses</option>${STATUS_ORDER.filter((st) => items.some((i) => i.status === st)).map((st) => `<option value="${esc(st)}">${esc(st)}</option>`).join('')}</select></div>
      <p class="atlas-count" data-atlas-count aria-live="polite">${items.length} entries</p>
      <button type="button" class="text-btn" data-atlas-reset>Reset</button>
    </div>
    <div class="atlas-grid">
      <ul class="atlas-list" data-atlas-list>${items.map((r) => `<li data-type="${typeOf(r.path) || 'research'}" data-domain="${domainOf(r.path)}" data-status="${esc(r.status)}" data-text="${esc((r.title + ' ' + r.description).toLowerCase())}"><a href="${esc(url(r.path))}" data-atlas-item data-title="${esc(r.title)}" data-status="${esc(r.status)}" data-desc="${esc(r.description)}"><span class="al-t">${esc(r.nav)}</span><span class="al-m mono">${esc(TYPES.find(([k]) => k === typeOf(r.path))?.[1] || 'Research')} · ${esc(DOMAINS.find(([d]) => d === domainOf(r.path))[1])}${r.programme ? ` · <span class="al-s">${esc(r.status)}</span>` : ''}</span></a></li>`).join('')}</ul>
      <p class="atlas-empty" data-atlas-empty hidden>No matching entries. <button type="button" class="text-btn" data-atlas-reset>Clear filters</button></p>
      <aside class="atlas-inspector" aria-live="polite" data-atlas-inspector><p class="mono-h">Selected</p><p class="ai-empty">Focus or hover an entry to preview it here. Activate it to open the page.</p><div class="ai-body" hidden><h2 class="ai-t"></h2><p class="ai-s status"></p><p class="ai-d"></p><p><a class="link-arrow ai-l" href="#">Open page${arrow()}</a></p></div></aside>
    </div>
  </div>
</article>`);
  }

  // ------------------------------------------------------------------ whitepapers
  function whitepapersPage(route) {
    const cats = [...new Set(whitepapers.map((w) => w.category).filter(Boolean))].sort();
    const row = (w) => `<li class="wp-row" data-title="${esc(w.title)}" data-date="${esc(w.date || '')}" data-cat="${esc(w.category || '')}" data-text="${esc([w.title, (w.authors || []).join(' '), w.category, w.abstract].filter(Boolean).join(' ').toLowerCase())}">
  <div class="wp-main"><h2 class="wp-t">${esc(w.title)}</h2>
  <p class="wp-meta mono">${[w.paperNumber ? 'Whitepaper ' + esc(w.paperNumber) : null, w.date ? `<time datetime="${esc(w.date)}">${esc(fmtDate(w.date))}</time>` : null, w.category ? esc(w.category) : null, w.pages ? `${w.pages} pages` : null, esc(fmtSize(w.sizeBytes)) + ' PDF', w.version ? 'v' + esc(w.version) : null].filter(Boolean).join(' · ')}${w.titleSource === 'filename' ? ' · <span class="dim">title from filename — awaiting metadata review</span>' : ''}</p>
  ${w.authors?.length || w.publisher ? `<p class="wp-credit">${w.authors?.length ? esc(w.authors.join(', ')) : ''}${w.authors?.length && w.publisher ? ' · ' : ''}${w.publisher ? `Published by ${esc(w.publisher)}` : ''}</p>` : ''}
  ${w.abstract ? `<p class="wp-abs">${esc(w.abstract)}</p>` : ''}</div>
  <p class="wp-actions"><a href="${esc(url(w.href))}" target="_blank" rel="noopener noreferrer">Read PDF${arrow('ext')}<span class="sr-only"> — ${esc(w.title)} (opens in a new tab)</span></a> <a href="${esc(url(w.href))}" download>Download PDF${arrow('down')}<span class="sr-only"> — ${esc(w.title)}</span></a></p>
</li>`;
    return page(route, `
<article class="detail tpl-whitepapers">
  <header class="wrap wp-head">
    ${crumbs(route)}
    <h1>Whitepapers</h1>
    <p class="lede">Research and engineering publications in the QIRIS library.</p>
    ${whitepapers.some((w) => w.publisher && w.publisher !== 'QIRIS') ? `<p class="wp-credit-note">Papers marked “Published by Aion-IA” were written and published by Aion-IA, the research origin of QIRIS, and are shown here with their original credit and dates. They are research publications: they do not describe released QIRIS products, independent peer review or demonstrated implementations.</p>` : ''}
    <p class="wp-count mono" data-wp-total="${whitepapers.length}">${whitepapers.length === 1 ? '1 publication' : `${whitepapers.length} publications`}</p>
  </header>
  <div class="wrap" data-wp>
    ${whitepapers.length ? `<div class="wp-controls">
      <div class="field"><label for="wp-q">Search</label><input id="wp-q" type="search" data-wp-q autocomplete="off"></div>
      ${cats.length ? `<div class="field"><label for="wp-cat">Category</label><select id="wp-cat" data-wp-cat><option value="">All categories</option>${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>` : ''}
      <div class="field"><label for="wp-sort">Sort</label><select id="wp-sort" data-wp-sort><option value="date">Newest first</option><option value="title">Title A–Z</option></select></div>
      <p class="wp-shown" data-wp-shown aria-live="polite"></p>
    </div>
    <ol class="wp-list" data-wp-list>${whitepapers.map(row).join('')}</ol>
    <p class="wp-none" data-wp-none hidden>No matching whitepapers. <button type="button" class="text-btn" data-wp-clear>Clear filters</button></p>`
      : `<p class="wp-empty">No whitepapers have been published here yet. In the meantime, explore our ${link('/research/', 'research areas')}.</p>`}
    <p class="small wp-note">PDFs open in your browser’s own viewer. Author-supplied PDFs may not be fully accessible; email <a href="mailto:${esc(site.email)}?subject=Accessible%20copy%20of%20a%20whitepaper">${esc(site.email)}</a> for an accessible copy.</p>
  </div>
</article>`);
  }
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const fmtDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
  const fmtSize = (b) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');

  // ------------------------------------------------------------------ contact
  function contact(route) {
    const eq = site.enquiry;
    const ready = !!eq.endpoint;
    const opt = (arr) => arr.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
    return page(route, `
<article class="detail tpl-contact">
  <div class="wrap contact-grid">
    <div class="contact-intro">
      ${crumbs(route)}
      <h1>Let’s engineer what comes next.</h1>
      <p class="lede">Tell us about your organisation and the problem you are working on.</p>
      <dl class="facts"><div><dt class="mono-h">Email</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd></div><div><dt class="mono-h">Headquarters</dt><dd>${esc(site.headquarters)}</dd></div><div><dt class="mono-h">Company</dt><dd>${esc(site.legalName)}</dd></div></dl>
      <p class="small">Please do not share passwords, keys, confidential designs, classified information, sensitive operational data or personal records in an initial enquiry. We can arrange a secure channel later if required.</p>
    </div>
    <div class="contact-form-wrap">
      ${ready
        ? `<p class="mode-note mono" data-mode="hosted">Your enquiry is submitted securely to ${esc(site.legalName)} through ${esc(eq.provider)}, our form-delivery provider. You stay on this page.</p>`
        : `<div class="mode-note unavailable" data-mode="unavailable" role="note"><p><strong>Online submission is not available yet.</strong> QIRIS is completing the setup of its form-delivery service. Until then, please email <a href="mailto:${esc(site.email)}">${esc(site.email)}</a> — you can still fill in the form below and copy the text.</p></div>`}
      <p class="context-chip mono" data-topic-chip hidden></p>
      <div class="err-summary" data-err-summary tabindex="-1" hidden><h2>Please check the following</h2><ul></ul></div>
      <form class="enquiry" data-enquiry novalidate ${ready ? `method="post" action="${esc(eq.endpoint)}"` : ''} data-endpoint="${ready ? esc(eq.endpoint) : ''}" data-timeout="${Number(eq.requestTimeoutMs) || 15000}" data-notice-version="${esc(eq.noticeVersion)}" data-subject-mode="${esc(eq.subjectMode || 'dynamic')}" data-email="${esc(site.email)}">
        <p class="req-note small">Fields marked <span aria-hidden="true">*</span><span class="sr-only">with an asterisk</span> are required.</p>
        <div class="grid2">
          ${fld('name', 'Full name', 'text', { required: true, min: 2, max: 100, ac: 'name' })}
          ${fld('email', 'Work or contact email', 'email', { required: true, max: 254, ac: 'email', hint: 'Personal email is fine for independent researchers. Replies go to this address.' })}
          ${fld('organisation', 'Organisation', 'text', { required: true, min: 2, max: 150, ac: 'organization', hint: 'Independent applicants can enter “Independent researcher”.' })}
          ${fld('role', 'Role or designation', 'text', { max: 100, ac: 'organization-title' })}
          ${fld('country', 'Country or region', 'text', { max: 80, ac: 'country-name' })}
          ${fld('phone', 'Phone', 'tel', { max: 30, ac: 'tel', hint: 'Optional — only if you would like a call.' })}
          <div class="field"><label for="f-area">Project or technology area <span class="req" aria-hidden="true">*</span></label><select id="f-area" name="area" required><option value="">Select…</option>${opt(PROJECT_AREAS)}</select><p class="f-err" id="f-area-err" hidden></p></div>
          <div class="field"><label for="f-type">Type of engagement <span class="req" aria-hidden="true">*</span></label><select id="f-type" name="engagement" required><option value="">Select…</option>${opt(ENGAGEMENT_TYPES)}</select><p class="f-err" id="f-type-err" hidden></p></div>
          <div class="field"><label for="f-timeline">Approximate timeline</label><select id="f-timeline" name="timeline"><option value="">Not specified</option>${opt(['Exploratory', 'Near-term', 'Later', 'Not decided'])}</select><p class="hint">Not a binding quote or commitment.</p></div>
        </div>
        <div class="field"><label for="f-summary">Project description <span class="req" aria-hidden="true">*</span></label><textarea id="f-summary" name="summary" rows="8" required minlength="20" maxlength="3000" aria-describedby="f-summary-hint f-summary-count"></textarea><p class="hint" id="f-summary-hint">20–3000 characters, plain text. Paragraphs are fine. No attachments.</p><p class="hint mono" id="f-summary-count" data-count aria-live="polite">3000 characters remaining</p><p class="f-err" id="f-summary-err" hidden></p></div>
        <div class="hp" aria-hidden="true"><label for="f-gotcha">Leave this field empty</label><input id="f-gotcha" name="_gotcha" type="text" tabindex="-1" autocomplete="off"></div>
        <div class="notice"><p>${esc(site.legalName)} will use the information you provide to review your enquiry, contact you about it and manage the resulting communication. Required fields are marked. Read the ${link('/privacy/', 'Privacy Policy')} for details, including how to withdraw consent, request access, correction or erasure, or raise a grievance (${esc(site.email)}).</p>
        <p class="small">${ready ? `Processor: ${esc(eq.provider)} receives the form and forwards it to ${esc(site.email)}.` : `When online submission opens, ${esc(eq.provider)} will process the form for QIRIS; this page and the Privacy Policy will say so before any data is sent.`} Notice version ${esc(eq.noticeVersion)}${legal.enquiryNotice.approved ? '' : ' (draft pending legal review)'}. ${link('/data-rights/', 'Data rights')} · ${link('/terms/', 'Terms')}</p></div>
        <div class="field check"><input id="f-consent" name="consent" type="checkbox" required value="yes"><label for="f-consent">I have read the privacy notice and agree to ${esc(site.legalName)} processing these details to respond to this project enquiry. <span class="req" aria-hidden="true">*</span></label><p class="f-err" id="f-consent-err" hidden></p></div>
        <div class="form-actions"><button type="submit" class="btn" data-submit${ready ? '' : ' disabled aria-describedby="submit-unavailable"'}><span class="tx" aria-hidden="true"></span><span class="btn-label">Submit enquiry</span></button> <button type="button" class="text-btn" data-copy>Copy enquiry text</button> <button type="button" class="text-btn" data-clear>Clear form</button></div>
        ${ready ? '' : `<p class="small" id="submit-unavailable">Submission is disabled until the form-delivery service is configured. Email ${esc(site.email)} instead.</p>`}
        <div class="form-status" data-status role="status" aria-live="polite" tabindex="-1"></div>
        <p class="retry small" data-retry hidden>If you are unsure whether it arrived, email <a href="mailto:${esc(site.email)}">${esc(site.email)}</a> rather than resubmitting repeatedly.</p>
        <textarea class="copy-fallback" data-copy-fallback readonly hidden aria-label="Enquiry text to copy"></textarea>
      </form>
    </div>
  </div>
</article>`);
  }
  function fld(name, labelTxt, type, o = {}) {
    const id = `f-${name}`;
    return `<div class="field"><label for="${id}">${esc(labelTxt)}${o.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</label><input id="${id}" name="${name}" type="${type}"${o.required ? ' required' : ''}${o.min ? ` minlength="${o.min}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''}${o.ac ? ` autocomplete="${o.ac}"` : ''}${o.hint ? ` aria-describedby="${id}-hint"` : ''}>${o.hint ? `<p class="hint" id="${id}-hint">${esc(o.hint)}</p>` : ''}<p class="f-err" id="${id}-err" hidden></p></div>`;
  }

  // ------------------------------------------------------------------ legal
  function legalPage(route) {
    const kind = route.extra.kind;
    const secs = kind === 'privacy' ? privacySections(site, legal) : kind === 'terms' ? termsSections(site, legal) : accessibilitySections(site);
    const approved = kind === 'privacy' ? legal.privacyPolicy.approved : kind === 'terms' ? legal.terms.approved : legal.accessibilityStatement.approved;
    return page(route, `
<article class="legal wrap">
  <header class="legal-head">${crumbs(route)}<h1>${esc(route.title)}</h1>
  ${approved ? '' : `<p class="draft-banner" role="note"><strong>Draft — pending QIRIS legal and privacy review.</strong> This text describes how the website is built today. It is not yet an approved legal document, and dates, the legal entity and provider details remain to be confirmed.</p>`}</header>
  <div class="legal-grid">
    <nav class="toc" aria-label="On this page"><p class="mono-h">On this page</p><ol>${secs.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>
    <div class="legal-body">${secs.map(([id, t, body]) => `<section id="${id}"><h2>${esc(t)}</h2>${tokens(body)}</section>`).join('')}
    ${kind !== 'accessibility' ? `<p class="small">Related: ${link('/data-rights/', 'Data rights')} · ${link(kind === 'privacy' ? '/terms/' : '/privacy/', kind === 'privacy' ? 'Terms' : 'Privacy Policy')} · ${link('/contact/', 'Contact')}</p>` : ''}</div>
  </div>
</article>`);
  }

  function dataRights(route) {
    return page(route, `
<article class="legal wrap">
  <header class="legal-head">${crumbs(route)}<h1>Data rights and grievances</h1>
  ${legal.dataRights.approved ? '' : `<p class="draft-banner" role="note"><strong>Draft — pending QIRIS legal and privacy review.</strong> The process below works today by email; response times will be stated once confirmed.</p>`}</header>
  <div class="legal-grid">
    <div class="legal-body">
      <section><h2>What you can ask</h2><p>You can ask QIRIS about the personal data we hold about you and who we have shared it with, ask us to correct, complete, update or erase it, withdraw consent you gave us, nominate someone to act for you if you die or become unable to act, or raise a grievance. Some rights depend on the law that applies and when its provisions come into force; where a limit applies, we will explain it rather than simply refuse.</p></section>
      <section><h2>How to make a request</h2><p>Email <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>, or use the helper below to prepare an email. Include only the email address you used with us and a short description of your request. Do not send Aadhaar, passwords, identity documents or other proof by email. If we need to confirm your identity, we will contact you and agree a proportionate, secure way to do it. There is no fee.</p>
      <form class="rights-form" data-rights novalidate data-email="${esc(site.email)}">
        <div class="field"><label for="r-subject">Request type</label><select id="r-subject" name="subject" data-rights-subject>${DATA_RIGHTS_SUBJECTS.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></div>
        <p class="small">Your email application will open with the subject filled in. Write your short request there and press Send yourself. Nothing is sent by this website, and nothing you type here is stored.</p>
        <p><button class="btn" type="submit">Prepare email${arrow()}</button></p>
        <p class="form-status" data-rights-status role="status" aria-live="polite"></p>
      </form></section>
      <section><h2>What happens next</h2><p>We record your request, check it, involve any service provider that holds the data, decide and act, and reply to you. ${legal.dataRights.grievanceResponsePeriod ? `We respond within ${esc(legal.dataRights.grievanceResponsePeriod)}.` : 'Our response time will be stated here once confirmed by QIRIS; it will not exceed the period set by applicable rules.'}</p></section>
      <section><h2>If you are not satisfied</h2><p>Once you have used our grievance process, you may be able to approach the Data Protection Board of India through its official channel, subject to the commencement of the relevant provisions. We will provide the verified official link here when available.</p></section>
      <p class="small">Related: ${link('/privacy/', 'Privacy Policy')} · ${link('/terms/', 'Terms')}</p>
    </div>
  </div>
</article>`);
  }

  function notFound(route) {
    return page(route, `<article class="detail wrap nf"><h1>This page does not exist.</h1><p class="lede">The address may be mistyped, or the page may have moved. These pages may help:</p><ul class="route-list">${['/', '/technology-atlas/', '/technologies/', '/systems/', '/research/', '/whitepapers/', '/contact/'].map((p) => `<li><a href="${esc(url(p))}"><span class="rl-t">${esc(p === '/' ? 'Home' : byPath.get(p).nav)}</span>${arrow()}</a></li>`).join('')}</ul></article>`);
  }

  return {
    url, abs,
    render(route) {
      switch (route.template) {
        case 'home': return home(route);
        case 'atlas': return atlas(route);
        case 'whitepapers': return whitepapersPage(route);
        case 'contact': return contact(route);
        case 'legal': return legalPage(route);
        case 'datarights': return dataRights(route);
        case 'notfound': return notFound(route);
        case 'index': return index(route);
        case 'editorial': return editorial(route);
        default: return detail(route);
      }
    }
  };
}
