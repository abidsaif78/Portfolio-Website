// SEO values shared by the site, the build step and the admin. No Vite or DOM globals.

export const SITE_URL = 'https://abidsaif78.github.io/Portfolio-Website/';
export const SEO_DEFAULTS = { title: '', description: '', titleAr: '', descriptionAr: '', keywords: [], image: '', siteUrl: SITE_URL, hideFromSearch: false };
export const LIMITS = { title: [30, 60], description: [70, 160] };

/** Turns "asset:x", a build path or a relative name into a full public address. */
export function absoluteUrl(src, siteUrl, base = '/Portfolio-Website/') {
  if (!src || src.startsWith('data:')) return '';
  if (/^https?:\/\//.test(src)) return src;
  const path = src.replace(/^asset:/, '').replace(base, '').replace(/^\//, '');
  return `${siteUrl.replace(/\/?$/, '/')}${path}`;
}

export function resolveSeo(state, lang = 'en') {
  const seo = { ...SEO_DEFAULTS, ...state.seo };
  const content = state[lang];
  const ar = lang === 'ar';
  const title = (ar ? seo.titleAr : seo.title) || `${content.nav.name} | ${content.nav.subtitle}`;
  const description = (ar ? seo.descriptionAr : seo.description) || content.hero.bio || '';
  const siteUrl = /^https:\/\/\S+$/.test(seo.siteUrl) ? seo.siteUrl : SITE_URL;
  const media = content.hero.media || {};
  const fallback = media.type !== 'video' && media.src ? media.src : 'asset:hero.jpg';
  const image = absoluteUrl(seo.image || fallback, siteUrl) || absoluteUrl('asset:hero.jpg', siteUrl);
  const sameAs = ['behance', 'linkedin', 'facebook', 'youtube'].map(k => content.contact?.[k]).filter(u => /^https:\/\//.test(u || ''));
  const [locality, country] = String(content.contact?.location || '').split(',').map(s => s.trim());
  const knowsAbout = [...new Set([...(content.hero.roles || []), ...(seo.keywords || [])])].filter(Boolean);
  const person = {
    '@type': 'Person', '@id': `${siteUrl}#person`, name: content.nav.name, jobTitle: content.nav.subtitle,
    description, url: siteUrl, image,
    ...(locality ? { homeLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: locality, ...(country ? { addressCountry: country } : {}) } } } : {}),
    ...(knowsAbout.length ? { knowsAbout } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
  // A profile page about one person, so search engines can show the name, role and photo together.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${siteUrl}#site`, url: siteUrl, name: title },
      { '@type': 'ProfilePage', url: siteUrl, name: title, description, mainEntity: { '@id': `${siteUrl}#person` }, isPartOf: { '@id': `${siteUrl}#site` } },
      person,
    ],
  };
  return { title, description, keywords: seo.keywords || [], image, siteUrl, robots: seo.hideFromSearch ? 'noindex, nofollow' : 'index, follow', jsonLd };
}

const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Static tags for the built page, which link previews read without running scripts. */
export function headTags(state) {
  const s = resolveSeo(state);
  const meta = (attr, key, value) => `<meta ${attr}="${key}" content="${escape(value)}" data-seo />`;
  return [
    meta('name', 'description', s.description),
    meta('name', 'robots', s.robots),
    s.keywords.length ? meta('name', 'keywords', s.keywords.join(', ')) : '',
    `<link rel="canonical" href="${escape(s.siteUrl)}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:title', s.title),
    meta('property', 'og:description', s.description),
    meta('property', 'og:url', s.siteUrl),
    meta('property', 'og:image', s.image),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', s.title),
    meta('name', 'twitter:description', s.description),
    meta('name', 'twitter:image', s.image),
    // "<" is escaped so no value can close the script element early.
    `<script type="application/ld+json">${JSON.stringify(s.jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n    ');
}

export const injectHead = (html, state) => html
  .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escape(resolveSeo(state).title)}</title>`)
  .replace('</head>', () => `  ${headTags(state)}\n  </head>`);

/** Checks with a plain explanation each; `suggest` offers a value for an empty or poor field. */
export function seoChecks(state) {
  const en = resolveSeo(state, 'en');
  const seo = { ...SEO_DEFAULTS, ...state.seo };
  const within = (text, [min, max]) => text.length >= min && text.length <= max;
  const everything = `${en.title} ${en.description}`.toLowerCase();
  const missing = en.keywords.filter(k => !everything.includes(k.toLowerCase()));
  const trimmed = (text, max) => (text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`);
  const first = state.en.hero.roles?.[0] || state.en.nav.subtitle;
  return [
    { label: `Title length ${en.title.length} (aim ${LIMITS.title.join('–')})`, ok: within(en.title, LIMITS.title), points: 20,
      suggest: { key: 'title', value: trimmed(`${state.en.nav.name} | ${first} in ${state.en.contact.location}`, 60) } },
    { label: `Description length ${en.description.length} (aim ${LIMITS.description.join('–')})`, ok: within(en.description, LIMITS.description), points: 20,
      suggest: { key: 'description', value: trimmed(state.en.hero.bio, 160) } },
    { label: 'Your name is in the title', ok: en.title.toLowerCase().includes(state.en.nav.name.toLowerCase()), points: 10 },
    { label: 'At least 3 keywords', ok: en.keywords.length >= 3, points: 10,
      suggest: { key: 'keywords', value: [...new Set([...(state.en.hero.roles || []), state.en.contact.location])].slice(0, 6) } },
    { label: missing.length ? `Keywords not in title or description: ${missing.join(', ')}` : 'Keywords appear in title or description', ok: en.keywords.length > 0 && !missing.length, points: 10 },
    { label: 'Arabic title and description written', ok: !!(seo.titleAr && seo.descriptionAr), points: 10 },
    { label: 'Share image chosen for link previews', ok: !!seo.image, points: 10 },
    { label: 'Visible to search engines', ok: !seo.hideFromSearch, points: 10 },
  ];
}

export const seoScore = checks => checks.reduce((sum, c) => sum + (c.ok ? c.points : 0), 0);
